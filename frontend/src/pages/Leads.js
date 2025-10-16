import { useState, useEffect } from "react";
import axios from "axios";
import { API } from "../App";
import Navigation from "../components/Navigation";
import { Plus, Mail, Phone } from "lucide-react";
import { toast } from "sonner";

const Leads = () => {
  const [leads, setLeads] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    company: "",
    phone: "",
    industry: ""
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchLeads();
  }, []);

  const fetchLeads = async () => {
    try {
      const response = await axios.get(`${API}/leads`);
      setLeads(response.data);
    } catch (error) {
      console.error("Error fetching leads:", error);
      toast.error("Failed to fetch leads");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      await axios.post(`${API}/leads`, formData);
      toast.success("Lead added successfully! AI is scoring...");
      setShowForm(false);
      setFormData({
        name: "",
        email: "",
        company: "",
        phone: "",
        industry: ""
      });
      fetchLeads();
    } catch (error) {
      console.error("Error creating lead:", error);
      toast.error("Failed to add lead");
    } finally {
      setLoading(false);
    }
  };

  const getScoreClass = (score) => {
    if (score >= 70) return "score-high";
    if (score >= 40) return "score-medium";
    return "score-low";
  };

  const getStatusClass = (status) => {
    return `status-badge status-${status}`;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900">
      <Navigation />
      
      <div className="container mx-auto px-4 py-8">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-4xl font-bold text-white mb-2">Leads Management</h1>
            <p className="text-gray-400">AI-powered lead qualification and scoring</p>
          </div>
          <button
            data-testid="add-lead-button"
            onClick={() => setShowForm(!showForm)}
            className="btn-primary flex items-center gap-2"
          >
            <Plus className="w-5 h-5" />
            Add Lead
          </button>
        </div>

        {/* Add Lead Form */}
        {showForm && (
          <div className="glass-card mb-8" data-testid="add-lead-form">
            <h2 className="text-2xl font-semibold text-white mb-4">Add New Lead</h2>
            <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <input
                data-testid="lead-name-input"
                type="text"
                placeholder="Full Name"
                value={formData.name}
                onChange={(e) => setFormData({...formData, name: e.target.value})}
                required
                className="bg-white/10 border border-white/20 rounded-lg px-4 py-3 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <input
                data-testid="lead-email-input"
                type="email"
                placeholder="Email"
                value={formData.email}
                onChange={(e) => setFormData({...formData, email: e.target.value})}
                required
                className="bg-white/10 border border-white/20 rounded-lg px-4 py-3 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <input
                data-testid="lead-company-input"
                type="text"
                placeholder="Company"
                value={formData.company}
                onChange={(e) => setFormData({...formData, company: e.target.value})}
                required
                className="bg-white/10 border border-white/20 rounded-lg px-4 py-3 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <input
                data-testid="lead-phone-input"
                type="tel"
                placeholder="Phone (optional)"
                value={formData.phone}
                onChange={(e) => setFormData({...formData, phone: e.target.value})}
                className="bg-white/10 border border-white/20 rounded-lg px-4 py-3 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <input
                data-testid="lead-industry-input"
                type="text"
                placeholder="Industry (optional)"
                value={formData.industry}
                onChange={(e) => setFormData({...formData, industry: e.target.value})}
                className="bg-white/10 border border-white/20 rounded-lg px-4 py-3 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <button
                data-testid="submit-lead-button"
                type="submit"
                disabled={loading}
                className="btn-primary md:col-span-2"
              >
                {loading ? "Adding Lead..." : "Add Lead with AI Scoring"}
              </button>
            </form>
          </div>
        )}

        {/* Leads List */}
        <div className="glass-card">
          <h2 className="text-2xl font-semibold text-white mb-4">All Leads</h2>
          {leads.length === 0 ? (
            <p className="text-gray-400 text-center py-8">No leads yet. Add your first lead to get started!</p>
          ) : (
            <div className="space-y-4">
              {leads.map((lead) => (
                <div
                  key={lead.id}
                  data-testid={`lead-card-${lead.id}`}
                  className="bg-white/5 border border-white/10 rounded-lg p-6 hover:bg-white/10 transition-all"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="text-xl font-semibold text-white">{lead.name}</h3>
                        <span className={getStatusClass(lead.status)}>
                          {lead.status}
                        </span>
                      </div>
                      <p className="text-gray-400 mb-1">{lead.company}</p>
                      <div className="flex items-center gap-4 text-sm text-gray-500">
                        <span className="flex items-center gap-1">
                          <Mail className="w-4 h-4" />
                          {lead.email}
                        </span>
                        {lead.phone && (
                          <span className="flex items-center gap-1">
                            <Phone className="w-4 h-4" />
                            {lead.phone}
                          </span>
                        )}
                      </div>
                      {lead.industry && (
                        <p className="text-sm text-gray-500 mt-1">Industry: {lead.industry}</p>
                      )}
                    </div>
                    <div className="flex flex-col items-end gap-2">
                      <div className={`score-circle ${getScoreClass(lead.score)}`}>
                        {lead.score}
                      </div>
                      <span className="text-xs text-gray-500">AI Score</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Leads;