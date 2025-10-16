import { useState, useEffect } from "react";
import axios from "axios";
import { API } from "../App";
import Navigation from "../components/Navigation";
import { Phone, Clock } from "lucide-react";
import { toast } from "sonner";

const CallCenter = () => {
  const [calls, setCalls] = useState([]);
  const [leads, setLeads] = useState([]);

  useEffect(() => {
    fetchCalls();
    fetchLeads();
  }, []);

  const fetchCalls = async () => {
    try {
      const response = await axios.get(`${API}/calls`);
      setCalls(response.data);
    } catch (error) {
      console.error("Error fetching calls:", error);
    }
  };

  const fetchLeads = async () => {
    try {
      const response = await axios.get(`${API}/leads`);
      setLeads(response.data);
    } catch (error) {
      console.error("Error fetching leads:", error);
    }
  };

  const getLeadName = (leadId) => {
    const lead = leads.find(l => l.id === leadId);
    return lead ? lead.name : "Unknown Lead";
  };

  const getOutcomeColor = (outcome) => {
    switch(outcome) {
      case "scheduled": return "text-green-400";
      case "interested": return "text-blue-400";
      case "callback": return "text-yellow-400";
      case "not_interested": return "text-red-400";
      default: return "text-gray-400";
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900">
      <Navigation />
      
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-white mb-2">AI Call Center</h1>
          <p className="text-gray-400">View call logs and conversation outcomes</p>
        </div>

        <div className="glass-card">
          <div className="flex items-center gap-2 mb-6">
            <Phone className="w-6 h-6 text-blue-400" />
            <h2 className="text-2xl font-semibold text-white">Call History</h2>
          </div>

          {calls.length === 0 ? (
            <p className="text-gray-400 text-center py-8">
              No calls logged yet. Generate call scripts from the Content Studio!
            </p>
          ) : (
            <div className="space-y-4">
              {calls.map((call) => (
                <div
                  key={call.id}
                  data-testid={`call-log-${call.id}`}
                  className="bg-white/5 border border-white/10 rounded-lg p-6"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h3 className="text-lg font-semibold text-white mb-1">
                        {getLeadName(call.lead_id)}
                      </h3>
                      <div className="flex items-center gap-2 text-sm text-gray-500">
                        <Clock className="w-4 h-4" />
                        {new Date(call.created_at).toLocaleString()}
                      </div>
                    </div>
                    <span className={`font-semibold ${getOutcomeColor(call.outcome)}`}>
                      {call.outcome.replace('_', ' ').toUpperCase()}
                    </span>
                  </div>
                  
                  <div className="bg-black/20 rounded-lg p-4 mb-3">
                    <p className="text-sm text-gray-300 whitespace-pre-wrap">{call.call_script}</p>
                  </div>
                  
                  {call.notes && (
                    <div className="text-sm text-gray-400">
                      <strong>Notes:</strong> {call.notes}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CallCenter;