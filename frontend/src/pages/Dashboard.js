import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { API } from "../App";
import { Users, Phone, TrendingUp, Award } from "lucide-react";
import Navigation from "../components/Navigation";

const Dashboard = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    total_leads: 0,
    qualified_leads: 0,
    total_calls: 0,
    conversion_rate: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const response = await axios.get(`${API}/dashboard/stats`);
      setStats(response.data);
    } catch (error) {
      console.error("Error fetching stats:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900">
      <Navigation />
      
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-white mb-2">Dashboard</h1>
          <p className="text-gray-400">AI-powered sales automation overview</p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="metric-card" data-testid="total-leads-card">
            <div className="flex items-center justify-between mb-2">
              <Users className="w-8 h-8 text-blue-400" />
              <span className="text-3xl font-bold text-white">{stats.total_leads}</span>
            </div>
            <p className="text-gray-400 text-sm">Total Leads</p>
          </div>

          <div className="metric-card" data-testid="qualified-leads-card">
            <div className="flex items-center justify-between mb-2">
              <Award className="w-8 h-8 text-green-400" />
              <span className="text-3xl font-bold text-white">{stats.qualified_leads}</span>
            </div>
            <p className="text-gray-400 text-sm">Qualified Leads</p>
          </div>

          <div className="metric-card" data-testid="total-calls-card">
            <div className="flex items-center justify-between mb-2">
              <Phone className="w-8 h-8 text-purple-400" />
              <span className="text-3xl font-bold text-white">{stats.total_calls}</span>
            </div>
            <p className="text-gray-400 text-sm">Total Calls</p>
          </div>

          <div className="metric-card" data-testid="conversion-rate-card">
            <div className="flex items-center justify-between mb-2">
              <TrendingUp className="w-8 h-8 text-yellow-400" />
              <span className="text-3xl font-bold text-white">{stats.conversion_rate}%</span>
            </div>
            <p className="text-gray-400 text-sm">Conversion Rate</p>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="glass-card">
          <h2 className="text-2xl font-semibold text-white mb-4">Quick Actions</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <button
              data-testid="add-lead-btn"
              onClick={() => navigate("/leads")}
              className="btn-primary w-full"
            >
              Add New Lead
            </button>
            <button
              data-testid="generate-content-btn"
              onClick={() => navigate("/content")}
              className="btn-secondary w-full"
            >
              Generate Content
            </button>
            <button
              data-testid="view-calls-btn"
              onClick={() => navigate("/calls")}
              className="btn-secondary w-full"
            >
              View Call Center
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;