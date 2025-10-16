import requests
import sys
import json
from datetime import datetime
import time

class AISalesFunnelTester:
    def __init__(self, base_url="https://ai-sales-funnel-2.preview.emergentagent.com/api"):
        self.base_url = base_url
        self.tests_run = 0
        self.tests_passed = 0
        self.created_lead_id = None
        self.generated_content = None

    def run_test(self, name, method, endpoint, expected_status, data=None, timeout=30):
        """Run a single API test"""
        url = f"{self.base_url}/{endpoint}"
        headers = {'Content-Type': 'application/json'}

        self.tests_run += 1
        print(f"\n🔍 Testing {name}...")
        print(f"   URL: {url}")
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=headers, timeout=timeout)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=headers, timeout=timeout)

            success = response.status_code == expected_status
            if success:
                self.tests_passed += 1
                print(f"✅ Passed - Status: {response.status_code}")
                try:
                    response_data = response.json()
                    print(f"   Response: {json.dumps(response_data, indent=2)[:200]}...")
                    return True, response_data
                except:
                    return True, {}
            else:
                print(f"❌ Failed - Expected {expected_status}, got {response.status_code}")
                try:
                    error_data = response.json()
                    print(f"   Error: {error_data}")
                except:
                    print(f"   Error: {response.text}")
                return False, {}

        except requests.exceptions.Timeout:
            print(f"❌ Failed - Request timeout after {timeout}s")
            return False, {}
        except Exception as e:
            print(f"❌ Failed - Error: {str(e)}")
            return False, {}

    def test_root_endpoint(self):
        """Test root API endpoint"""
        return self.run_test("Root Endpoint", "GET", "", 200)

    def test_create_lead(self):
        """Test creating a lead with AI scoring"""
        test_lead = {
            "name": "John Doe",
            "email": "john.doe@testcompany.com",
            "company": "Test Company Inc",
            "phone": "+1-555-0123",
            "industry": "Technology"
        }
        
        success, response = self.run_test(
            "Create Lead with AI Scoring",
            "POST",
            "leads",
            200,
            data=test_lead,
            timeout=60  # AI scoring might take longer
        )
        
        if success and 'id' in response:
            self.created_lead_id = response['id']
            print(f"   Created lead ID: {self.created_lead_id}")
            print(f"   AI Score: {response.get('score', 'N/A')}")
            print(f"   Status: {response.get('status', 'N/A')}")
            return True
        return False

    def test_get_leads(self):
        """Test getting all leads"""
        success, response = self.run_test("Get All Leads", "GET", "leads", 200)
        if success and isinstance(response, list):
            print(f"   Found {len(response)} leads")
            return True
        return False

    def test_get_specific_lead(self):
        """Test getting a specific lead"""
        if not self.created_lead_id:
            print("❌ Skipping - No lead ID available")
            return False
            
        return self.run_test(
            "Get Specific Lead",
            "GET",
            f"leads/{self.created_lead_id}",
            200
        )[0]

    def test_generate_email_content(self):
        """Test AI email content generation"""
        if not self.created_lead_id:
            print("❌ Skipping - No lead ID available")
            return False
            
        success, response = self.run_test(
            "Generate AI Email Content",
            "POST",
            "ai/generate-content",
            200,
            data={
                "lead_id": self.created_lead_id,
                "content_type": "email"
            },
            timeout=60
        )
        
        if success and 'content' in response:
            self.generated_content = response['content']
            print(f"   Generated content length: {len(self.generated_content)} chars")
            return True
        return False

    def test_generate_call_script(self):
        """Test AI call script generation"""
        if not self.created_lead_id:
            print("❌ Skipping - No lead ID available")
            return False
            
        success, response = self.run_test(
            "Generate AI Call Script",
            "POST",
            "ai/generate-content",
            200,
            data={
                "lead_id": self.created_lead_id,
                "content_type": "call_script"
            },
            timeout=60
        )
        
        if success and 'content' in response:
            self.generated_content = response['content']
            print(f"   Generated script length: {len(self.generated_content)} chars")
            return True
        return False

    def test_generate_proposal(self):
        """Test AI proposal generation"""
        if not self.created_lead_id:
            print("❌ Skipping - No lead ID available")
            return False
            
        return self.run_test(
            "Generate AI Proposal",
            "POST",
            "ai/generate-content",
            200,
            data={
                "lead_id": self.created_lead_id,
                "content_type": "proposal"
            },
            timeout=60
        )[0]

    def test_create_call_log(self):
        """Test creating a call log"""
        if not self.created_lead_id or not self.generated_content:
            print("❌ Skipping - No lead ID or generated content available")
            return False
            
        call_data = {
            "lead_id": self.created_lead_id,
            "call_script": self.generated_content,
            "outcome": "interested",
            "notes": "Test call log from automated testing"
        }
        
        return self.run_test(
            "Create Call Log",
            "POST",
            "calls",
            200,
            data=call_data
        )[0]

    def test_get_calls(self):
        """Test getting all calls"""
        success, response = self.run_test("Get All Calls", "GET", "calls", 200)
        if success and isinstance(response, list):
            print(f"   Found {len(response)} calls")
            return True
        return False

    def test_dashboard_stats(self):
        """Test dashboard statistics"""
        success, response = self.run_test("Get Dashboard Stats", "GET", "dashboard/stats", 200)
        if success and all(key in response for key in ['total_leads', 'qualified_leads', 'total_calls', 'conversion_rate']):
            print(f"   Stats: {response}")
            return True
        return False

def main():
    print("🚀 Starting AI Sales Funnel Backend API Tests")
    print("=" * 60)
    
    tester = AISalesFunnelTester()
    
    # Test sequence
    tests = [
        tester.test_root_endpoint,
        tester.test_create_lead,
        tester.test_get_leads,
        tester.test_get_specific_lead,
        tester.test_generate_email_content,
        tester.test_generate_call_script,
        tester.test_generate_proposal,
        tester.test_create_call_log,
        tester.test_get_calls,
        tester.test_dashboard_stats
    ]
    
    for test in tests:
        try:
            test()
            time.sleep(1)  # Brief pause between tests
        except Exception as e:
            print(f"❌ Test {test.__name__} failed with exception: {e}")
    
    # Print results
    print("\n" + "=" * 60)
    print(f"📊 Test Results: {tester.tests_passed}/{tester.tests_run} tests passed")
    
    if tester.tests_passed == tester.tests_run:
        print("🎉 All tests passed!")
        return 0
    else:
        print("⚠️  Some tests failed")
        return 1

if __name__ == "__main__":
    sys.exit(main())