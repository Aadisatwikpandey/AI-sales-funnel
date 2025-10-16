import { useState, useEffect } from "react";
import axios from "axios";
import { API } from "../App";
import Navigation from "../components/Navigation";
import { FileText, Mail, Phone, FileCheck, Sparkles } from "lucide-react";
import { toast } from "sonner";

const ContentStudio = () => {
  const [leads, setLeads] = useState([]);
  const [selectedLead, setSelectedLead] = useState("");
  const [contentType, setContentType] = useState("email");
  const [generatedContent, setGeneratedContent] = useState("");
  const [loading, setLoading] = useState(false);
  const [showCallLogForm, setShowCallLogForm] = useState(false);
  const [callOutcome, setCallOutcome] = useState("interested");
  const [callNotes, setCallNotes] = useState("");

  useEffect(() => {
    fetchLeads();
  }, []);

  const fetchLeads = async () => {
    try {
      const response = await axios.get(`${API}/leads`);
      setLeads(response.data);
    } catch (error) {
      console.error("Error fetching leads:", error);
    }
  };

  const generateContent = async () => {
    if (!selectedLead) {
      toast.error("Please select a lead first");
      return;
    }

    setLoading(true);
    setGeneratedContent("");

    try {
      const response = await axios.post(`${API}/ai/generate-content`, {
        lead_id: selectedLead,
        content_type: contentType
      });
      setGeneratedContent(response.data.content);
      toast.success("Content generated successfully!");
      
      if (contentType === "call_script") {
        setShowCallLogForm(true);
      }
    } catch (error) {
      console.error("Error generating content:", error);
      toast.error("Failed to generate content");
    } finally {
      setLoading(false);
    }
  };

  const logCall = async () => {
    try {
      await axios.post(`${API}/calls`, {
        lead_id: selectedLead,
        call_script: generatedContent,
        outcome: callOutcome,
        notes: callNotes
      });
      toast.success("Call logged successfully!");
      setShowCallLogForm(false);
      setCallNotes("");
      setGeneratedContent("");
    } catch (error) {
      console.error("Error logging call:", error);
      toast.error("Failed to log call");
    }
  };

  const getContentIcon = () => {
    switch(contentType) {
      case "email": return <Mail className="w-5 h-5" />;
      case "call_script": return <Phone className="w-5 h-5" />;
      case "proposal": return <FileCheck className="w-5 h-5" />;
      default: return <FileText className="w-5 h-5" />;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900">
      <Navigation />
      
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-white mb-2">Content Studio</h1>
          <p className="text-gray-400">AI-powered personalized content generation</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Left Panel - Controls */}
          <div className="glass-card">
            <div className="flex items-center gap-2 mb-6">
              <Sparkles className="w-6 h-6 text-purple-400" />
              <h2 className="text-2xl font-semibold text-white">Generate Content</h2>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Select Lead
                </label>
                <select
                  data-testid="lead-select"
                  value={selectedLead}
                  onChange={(e) => setSelectedLead(e.target.value)}
                  className="w-full bg-white/10 border border-white/20 rounded-lg px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                >
                  <option value="">Choose a lead...</option>
                  {leads.map((lead) => (
                    <option key={lead.id} value={lead.id} className="bg-slate-800">
                      {lead.name} - {lead.company} (Score: {lead.score})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Content Type
                </label>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    data-testid="content-type-email"
                    onClick={() => setContentType("email")}
                    className={`flex flex-col items-center justify-center gap-2 p-4 rounded-lg border transition-all ${
                      contentType === "email"
                        ? "bg-blue-500/20 border-blue-500 text-blue-400"
                        : "bg-white/5 border-white/10 text-gray-400 hover:bg-white/10"
                    }`}
                  >
                    <Mail className="w-6 h-6" />
                    <span className="text-xs font-medium">Email</span>
                  </button>
                  <button
                    data-testid="content-type-call-script"
                    onClick={() => setContentType("call_script")}
                    className={`flex flex-col items-center justify-center gap-2 p-4 rounded-lg border transition-all ${
                      contentType === "call_script"
                        ? "bg-green-500/20 border-green-500 text-green-400"
                        : "bg-white/5 border-white/10 text-gray-400 hover:bg-white/10"
                    }`}
                  >
                    <Phone className="w-6 h-6" />
                    <span className="text-xs font-medium">Call Script</span>
                  </button>
                  <button
                    data-testid="content-type-proposal"
                    onClick={() => setContentType("proposal")}
                    className={`flex flex-col items-center justify-center gap-2 p-4 rounded-lg border transition-all ${
                      contentType === "proposal"
                        ? "bg-purple-500/20 border-purple-500 text-purple-400"
                        : "bg-white/5 border-white/10 text-gray-400 hover:bg-white/10"
                    }`}
                  >
                    <FileCheck className="w-6 h-6" />
                    <span className="text-xs font-medium">Proposal</span>
                  </button>
                </div>
              </div>

              <button
                data-testid="generate-content-button"
                onClick={generateContent}
                disabled={loading || !selectedLead}
                className="btn-primary w-full flex items-center justify-center gap-2"
              >
                {getContentIcon()}
                {loading ? "Generating..." : "Generate AI Content"}
              </button>
            </div>
          </div>

          {/* Right Panel - Generated Content */}
          <div className="glass-card">
            <h2 className="text-2xl font-semibold text-white mb-4">Generated Content</h2>
            
            {generatedContent ? (
              <div>
                <div className="bg-black/30 rounded-lg p-6 mb-4 min-h-[300px]">
                  <pre className="text-gray-300 whitespace-pre-wrap font-sans text-sm leading-relaxed">
                    {generatedContent}
                  </pre>
                </div>

                {contentType === "call_script" && showCallLogForm && (
                  <div className="space-y-4 mt-4 p-4 bg-white/5 rounded-lg">
                    <h3 className="text-lg font-semibold text-white">Log This Call</h3>
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">
                        Call Outcome
                      </label>
                      <select
                        data-testid="call-outcome-select"
                        value={callOutcome}
                        onChange={(e) => setCallOutcome(e.target.value)}
                        className="w-full bg-white/10 border border-white/20 rounded-lg px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-green-500"
                      >
                        <option value="interested" className="bg-slate-800">Interested</option>
                        <option value="scheduled" className="bg-slate-800">Meeting Scheduled</option>
                        <option value="callback" className="bg-slate-800">Callback Requested</option>
                        <option value="not_interested" className="bg-slate-800">Not Interested</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">
                        Notes
                      </label>
                      <textarea
                        data-testid="call-notes-input"
                        value={callNotes}
                        onChange={(e) => setCallNotes(e.target.value)}
                        placeholder="Add notes about the call..."
                        rows={3}
                        className="w-full bg-white/10 border border-white/20 rounded-lg px-4 py-2 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-green-500"
                      />
                    </div>
                    <button
                      data-testid="log-call-button"
                      onClick={logCall}
                      className="btn-primary w-full"
                    >
                      Log Call
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-16 text-center">
                <FileText className="w-16 h-16 text-gray-600 mb-4" />
                <p className="text-gray-400">
                  Select a lead and content type, then click generate to create AI-powered content
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ContentStudio;