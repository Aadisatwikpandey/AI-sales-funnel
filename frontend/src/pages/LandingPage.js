import { useNavigate } from "react-router-dom";
import { Bot, Zap, Target, TrendingUp, Phone, Mail } from "lucide-react";

const LandingPage = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900">
      {/* Hero Section */}
      <div className="container mx-auto px-4 py-20">
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-blue-500/20 rounded-full mb-6 backdrop-blur-sm">
            <Bot className="w-5 h-5 text-blue-400" />
            <span className="text-blue-300 text-sm font-medium">AI-Powered Sales Automation</span>
          </div>
          <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold text-white mb-6 leading-tight">
            Automate Your Entire
            <br />
            <span className="bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
              Sales Funnel
            </span>
          </h1>
          <p className="text-xl text-gray-300 mb-10 max-w-2xl mx-auto">
            AI-powered lead qualification, personalized outreach, and intelligent calling—all automated
          </p>
          <button
            data-testid="get-started-btn"
            onClick={() => navigate("/dashboard")}
            className="btn-primary px-8 py-4 text-lg"
          >
            Launch Demo Dashboard
          </button>
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-20">
          <div className="glass-card">
            <div className="w-12 h-12 bg-blue-500/20 rounded-lg flex items-center justify-center mb-4">
              <Target className="w-6 h-6 text-blue-400" />
            </div>
            <h3 className="text-xl font-semibold text-white mb-2">Smart Lead Scoring</h3>
            <p className="text-gray-400">
              AI analyzes and scores every lead automatically based on conversion potential
            </p>
          </div>

          <div className="glass-card">
            <div className="w-12 h-12 bg-purple-500/20 rounded-lg flex items-center justify-center mb-4">
              <Mail className="w-6 h-6 text-purple-400" />
            </div>
            <h3 className="text-xl font-semibold text-white mb-2">Personalized Content</h3>
            <p className="text-gray-400">
              Generate custom emails, call scripts, and proposals for each prospect
            </p>
          </div>

          <div className="glass-card">
            <div className="w-12 h-12 bg-green-500/20 rounded-lg flex items-center justify-center mb-4">
              <Phone className="w-6 h-6 text-green-400" />
            </div>
            <h3 className="text-xl font-semibold text-white mb-2">AI Calling System</h3>
            <p className="text-gray-400">
              Intelligent call scripts and automated follow-ups that convert
            </p>
          </div>

          <div className="glass-card">
            <div className="w-12 h-12 bg-yellow-500/20 rounded-lg flex items-center justify-center mb-4">
              <Zap className="w-6 h-6 text-yellow-400" />
            </div>
            <h3 className="text-xl font-semibold text-white mb-2">Multi-Touch Campaigns</h3>
            <p className="text-gray-400">
              Orchestrate email, SMS, and call sequences automatically
            </p>
          </div>

          <div className="glass-card">
            <div className="w-12 h-12 bg-red-500/20 rounded-lg flex items-center justify-center mb-4">
              <TrendingUp className="w-6 h-6 text-red-400" />
            </div>
            <h3 className="text-xl font-semibold text-white mb-2">Real-Time Analytics</h3>
            <p className="text-gray-400">
              Track performance metrics and optimize campaigns continuously
            </p>
          </div>

          <div className="glass-card">
            <div className="w-12 h-12 bg-indigo-500/20 rounded-lg flex items-center justify-center mb-4">
              <Bot className="w-6 h-6 text-indigo-400" />
            </div>
            <h3 className="text-xl font-semibold text-white mb-2">24/7 Automation</h3>
            <p className="text-gray-400">
              Your digital sales team never sleeps, always optimizing and learning
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LandingPage;