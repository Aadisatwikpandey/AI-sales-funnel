from fastapi import FastAPI, APIRouter, HTTPException, Depends
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional
import uuid
from datetime import datetime, timezone
from emergentintegrations.llm.chat import LlmChat, UserMessage
import random

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app
app = FastAPI()
api_router = APIRouter(prefix="/api")

# Models
class Lead(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    email: str
    company: str
    phone: Optional[str] = None
    industry: Optional[str] = None
    status: str = "new"  # new, qualified, contacted, converted
    score: int = 0
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class LeadCreate(BaseModel):
    name: str
    email: str
    company: str
    phone: Optional[str] = None
    industry: Optional[str] = None

class AIContentRequest(BaseModel):
    lead_id: str
    content_type: str  # email, call_script, proposal

class AIContentResponse(BaseModel):
    content: str
    lead_id: str
    content_type: str

class CallLog(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    lead_id: str
    call_script: str
    outcome: str  # scheduled, interested, not_interested, callback
    notes: str = ""
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class CallLogCreate(BaseModel):
    lead_id: str
    call_script: str
    outcome: str
    notes: str = ""

class DashboardStats(BaseModel):
    total_leads: int
    qualified_leads: int
    total_calls: int
    conversion_rate: float

# Helper function to get LLM chat instance
def get_llm_chat():
    return LlmChat(
        api_key=os.environ['EMERGENT_LLM_KEY'],
        session_id=str(uuid.uuid4()),
        system_message="You are an AI sales assistant helping to create personalized content and analyze leads."
    ).with_model("openai", "gpt-4o-mini")

# Routes
@api_router.get("/")
async def root():
    return {"message": "AI Sales Funnel API"}

@api_router.post("/leads", response_model=Lead)
async def create_lead(lead_input: LeadCreate):
    # Create lead with AI scoring
    lead_dict = lead_input.model_dump()
    
    # AI-powered lead scoring
    try:
        chat = get_llm_chat()
        scoring_prompt = f"""
Analyze this lead and provide a score from 0-100 based on conversion potential.
Consider company name, industry, and contact details quality.

Lead Details:
- Name: {lead_dict['name']}
- Email: {lead_dict['email']}
- Company: {lead_dict['company']}
- Industry: {lead_dict.get('industry', 'Not specified')}

Respond with ONLY a number between 0-100.
"""
        message = UserMessage(text=scoring_prompt)
        response = await chat.send_message(message)
        
        try:
            score = int(response.strip())
            score = max(0, min(100, score))  # Clamp between 0-100
        except:
            score = random.randint(50, 85)  # Fallback score
    except Exception as e:
        logger.error(f"AI scoring error: {e}")
        score = random.randint(50, 85)
    
    lead_obj = Lead(**lead_dict, score=score)
    
    # Auto-qualify if score > 70
    if score > 70:
        lead_obj.status = "qualified"
    
    doc = lead_obj.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    
    await db.leads.insert_one(doc)
    return lead_obj

@api_router.get("/leads", response_model=List[Lead])
async def get_leads():
    leads = await db.leads.find({}, {"_id": 0}).to_list(1000)
    
    for lead in leads:
        if isinstance(lead['created_at'], str):
            lead['created_at'] = datetime.fromisoformat(lead['created_at'])
    
    return leads

@api_router.get("/leads/{lead_id}", response_model=Lead)
async def get_lead(lead_id: str):
    lead = await db.leads.find_one({"id": lead_id}, {"_id": 0})
    if not lead:
        raise HTTPException(status_code=404, detail="Lead not found")
    
    if isinstance(lead['created_at'], str):
        lead['created_at'] = datetime.fromisoformat(lead['created_at'])
    
    return lead

@api_router.post("/ai/generate-content", response_model=AIContentResponse)
async def generate_content(request: AIContentRequest):
    # Get lead details
    lead = await db.leads.find_one({"id": request.lead_id}, {"_id": 0})
    if not lead:
        raise HTTPException(status_code=404, detail="Lead not found")
    
    chat = get_llm_chat()
    
    if request.content_type == "email":
        prompt = f"""
Write a personalized cold outreach email for this lead:

Name: {lead['name']}
Company: {lead['company']}
Industry: {lead.get('industry', 'General')}

The email should:
- Be professional but friendly
- Mention their industry and company
- Highlight how our AI sales automation can help them
- Include a clear call-to-action
- Keep it under 150 words
"""
    elif request.content_type == "call_script":
        prompt = f"""
Create a phone call script for reaching out to this lead:

Name: {lead['name']}
Company: {lead['company']}
Industry: {lead.get('industry', 'General')}
Lead Score: {lead.get('score', 0)}/100

The script should include:
- Professional introduction
- Value proposition for AI sales automation
- 2-3 qualifying questions
- Common objection handling
- Clear next steps

Keep it conversational and under 300 words.
"""
    else:
        prompt = f"""
Create a brief proposal outline for this lead:

Name: {lead['name']}
Company: {lead['company']}
Industry: {lead.get('industry', 'General')}

Include:
- Executive summary
- Key benefits of AI sales automation
- Pricing tiers (Basic, Pro, Enterprise)
- Implementation timeline

Keep it concise (under 200 words).
"""
    
    try:
        message = UserMessage(text=prompt)
        content = await chat.send_message(message)
        
        return AIContentResponse(
            content=content,
            lead_id=request.lead_id,
            content_type=request.content_type
        )
    except Exception as e:
        logger.error(f"Content generation error: {e}")
        raise HTTPException(status_code=500, detail="Failed to generate content")

@api_router.post("/calls", response_model=CallLog)
async def create_call_log(call_input: CallLogCreate):
    call_obj = CallLog(**call_input.model_dump())
    
    doc = call_obj.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    
    await db.calls.insert_one(doc)
    
    # Update lead status
    if call_input.outcome == "scheduled":
        await db.leads.update_one(
            {"id": call_input.lead_id},
            {"$set": {"status": "contacted"}}
        )
    
    return call_obj

@api_router.get("/calls", response_model=List[CallLog])
async def get_calls():
    calls = await db.calls.find({}, {"_id": 0}).to_list(1000)
    
    for call in calls:
        if isinstance(call['created_at'], str):
            call['created_at'] = datetime.fromisoformat(call['created_at'])
    
    return calls

@api_router.get("/dashboard/stats", response_model=DashboardStats)
async def get_dashboard_stats():
    total_leads = await db.leads.count_documents({})
    qualified_leads = await db.leads.count_documents({"status": "qualified"})
    total_calls = await db.calls.count_documents({})
    converted = await db.leads.count_documents({"status": "converted"})
    
    conversion_rate = (converted / total_leads * 100) if total_leads > 0 else 0
    
    return DashboardStats(
        total_leads=total_leads,
        qualified_leads=qualified_leads,
        total_calls=total_calls,
        conversion_rate=round(conversion_rate, 2)
    )

# Include router
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()