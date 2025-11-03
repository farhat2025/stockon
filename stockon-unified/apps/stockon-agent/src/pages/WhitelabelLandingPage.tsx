import React from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Check, X as XIcon, ArrowRight, Menu, X,
  Handshake, Users, Target, Settings, DollarSign, TrendingUp,
  Shield, Clock, Zap, Award, Star, Cog
} from 'lucide-react';

export function WhitelabelLandingPage() {
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);

  const painPoints = [
    {
      icon: <Clock className="w-8 h-8 text-red-500" />,
      title: "Building AI Tools Takes Too Long",
      description: "Spending 3-6 months building custom AI solutions while competitors ship faster.",
      cost: "Lost revenue: $15,000-$50,000/month"
    },
    {
      icon: <Users className="w-8 h-8 text-red-500" />,
      title: "High Development Costs",
      description: "Need AI engineers, data scientists, and ML specialists to build internal solutions.",
      cost: "Development costs: $100,000-$500,000"
    },
    {
      icon: <Target className="w-8 h-8 text-red-500" />,
      title: "No Recurring Revenue Model",
      description: "One-off projects don't create sustainable income. You start from zero each month.",
      cost: "Missing recurring revenue: $8,000-$25,000/month"
    },
    {
      icon: <Shield className="w-8 h-8 text-red-500" />,
      title: "Scaling Challenges",
      description: "Can't handle more clients because each project requires custom development from scratch.",
      cost: "Scaling ceiling: 5-10 active clients maximum"
    }
  ];

  const aiTools = [
    {
      title: "Operational Efficiency Monitor",
      description: "Automates client reporting, data analysis, and performance tracking across multiple accounts.",
      result: "Reduced client reporting time by 73%, increased client satisfaction by 89%.",
      icon: <Cog className="w-6 h-6" />,
      color: "bg-purple-500"
    },
    {
      title: "Strategic Planning Assistant", 
      description: "Generates AI-powered strategic recommendations based on client data and industry benchmarks.",
      result: "Increased client retention by 45% with better strategic recommendations.",
      icon: <Target className="w-6 h-6" />,
      color: "bg-blue-500"
    },
    {
      title: "Competitive Intelligence Bot",
      description: "Continuously monitors client competitors and market trends for actionable insights.",
      result: "Generated $127,000 in additional billable hours through new opportunities.",
      icon: <Shield className="w-6 h-6" />,
      color: "bg-green-500"
    },
    {
      title: "Resource Allocation Optimizer",
      description: "Optimizes your team's time allocation across clients for maximum profitability.",
      result: "Improved team utilization from 62% to 91%, increasing revenue by $43,000/month.",
      icon: <TrendingUp className="w-6 h-6" />,
      color: "bg-orange-500"
    }
  ];

  const partnerProgram = [
    {
      icon: <DollarSign className="w-8 h-8 text-green-600" />,
      title: "Revenue Sharing Program",
      description: "Earn 30% recurring commission on all referred customers for 12 months"
    },
    {
      icon: <Award className="w-8 h-8 text-purple-600" />,
      title: "Exclusive Partner Resources", 
      description: "Access to beta features, priority support, and co-marketing opportunities"
    },
    {
      icon: <Users className="w-8 h-8 text-blue-600" />,
      title: "Dedicated Partner Success",
      description: "Personal success manager to help you maximize partner program benefits"
    }
  ];

  const testimonial = {
    quote: "I turned STOCKON into a white-label product for my clients. Now I'm earning $8,400/month in recurring revenue plus 30% partner commissions. Total game-changer.",
    author: "Michael Rodriguez, Founder",
    company: "GrowthLab Agency",
    revenue: "$8,400/month",
    growth: "+340%"
  };

  return (
    <div className="min-h-screen bg-gray-50 text-gray-800">
      
      {/* Header Navigation */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <button
                onClick={() => navigate('/')}
                className="text-2xl font-bold text-blue-600 hover:text-blue-700"
              >
                STOCKON
              </button>
            </div>
            
            <nav className="hidden md:flex items-center space-x-8">
              <button
                onClick={() => navigate('/auth')}
                className="text-gray-700 hover:text-blue-600 font-medium"
              >
                Sign In
              </button>
              <button
                onClick={() => navigate('/auth')}
                className="bg-blue-600 text-white px-6 py-2 rounded-lg font-semibold hover:bg-blue-700 transition-colors"
              >
                Start Free Trial
              </button>
            </nav>

            <button
              className="md:hidden text-gray-700"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? <XIcon className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section - White-Label Focus */}
      <section className="py-20 md:py-32 bg-gradient-to-br from-purple-900 via-pink-900 to-indigo-900 text-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          
          <h1 className="text-4xl md:text-6xl font-extrabold mb-6 leading-tight">
            Launch Custom AI Products for Clients in <span className="text-yellow-400">48 Hours</span>
          </h1>
          
          <p className="text-xl md:text-2xl mb-8 text-purple-100 max-w-4xl mx-auto">
            No coding required. Build white-label AI solutions for your clients and earn <strong className="text-yellow-400">$8,400+/month in recurring revenue</strong> while your competitors are still stuck in development.
          </p>
          
          {/* Revenue Visual */}
          <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6 mb-10 border border-purple-500/50 shadow-2xl max-w-3xl mx-auto">
            <p className="text-lg font-semibold mb-4">Your Monthly Revenue Potential</p>
            <div className="grid md:grid-cols-3 gap-4">
              <div className="text-center">
                <p className="text-2xl font-bold text-green-400">$8,400</p>
                <p className="text-sm text-gray-300">Recurring Revenue</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold text-purple-400">$2,520</p>
                <p className="text-sm text-gray-300">Partner Commissions</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold text-yellow-400">$10,920</p>
                <p className="text-sm text-gray-300">Total Monthly</p>
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row justify-center gap-4 mb-8">
            <button
              onClick={() => navigate('/auth')}
              className="px-8 py-3 bg-purple-500 text-white text-lg font-bold rounded-lg shadow-lg hover:bg-purple-600 transition-all"
            >
              Start Free Trial
            </button>
            <button className="px-8 py-3 bg-white text-gray-900 text-lg font-bold rounded-lg hover:bg-gray-200 transition-all">
              View Partner Program →
            </button>
          </div>

          <div className="flex flex-col sm:flex-row justify-center gap-x-8 gap-y-2 text-sm text-purple-200">
            <span className="flex items-center gap-1"><Check className="w-4 h-4 text-purple-400" /> 500+ Partner Agencies</span>
            <span className="flex items-center gap-1"><Check className="w-4 h-4 text-purple-400" /> 30% Recurring Commissions</span>
          </div>

        </div>
      </section>

      {/* Problem Section - Agency Pain */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl md:text-4xl font-bold text-center mb-16">Stop Losing Clients to Faster Competitors</h2>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {painPoints.map((pain, idx) => (
              <div key={idx} className="bg-gray-50 p-6 rounded-xl shadow-md border-t-4 border-red-500">
                <div className="mb-4">{pain.icon}</div>
                <h3 className="font-bold text-lg mb-3">{pain.title}</h3>
                <p className="text-sm text-gray-600 mb-3">{pain.description}</p>
                <p className="text-xs text-red-600 font-mono bg-red-50 p-2 rounded">{pain.cost}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Solution Section - White-Label Tools */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl md:text-4xl font-bold text-center mb-16">10 AI Tools Purpose-Built for Agencies</h2>
          
          <div className="grid md:grid-cols-2 gap-6 max-w-6xl mx-auto">
            {aiTools.map((tool, idx) => (
              <div key={idx} className="bg-white p-6 rounded-xl shadow-lg border border-gray-100 hover:shadow-xl transition-all">
                <div className="flex items-center gap-4 mb-4">
                  <div className={`p-3 rounded-lg ${tool.color} text-white`}>
                    {tool.icon}
                  </div>
                  <h3 className="text-xl font-bold text-gray-800">{tool.title}</h3>
                </div>
                <p className="text-gray-600 mb-3 text-sm">{tool.description}</p>
                <div className="text-sm font-semibold text-purple-600 border-t pt-3 mt-3">
                  Real Result: {tool.result}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Partner Program Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl md:text-4xl font-bold text-center mb-16">Exclusive Partner Program Benefits</h2>
          
          <div className="grid md:grid-cols-3 gap-8 mb-16">
            {partnerProgram.map((benefit, idx) => (
              <div key={idx} className="bg-gray-50 p-8 rounded-xl shadow-lg text-center">
                <div className="mb-4 flex justify-center">{benefit.icon}</div>
                <h3 className="font-bold text-xl mb-3">{benefit.title}</h3>
                <p className="text-gray-600">{benefit.description}</p>
              </div>
            ))}
          </div>

          <div className="max-w-4xl mx-auto bg-purple-50 p-8 rounded-xl border-2 border-purple-200 text-center">
            <h3 className="text-2xl font-bold text-purple-800 mb-4">Revenue Calculator</h3>
            <div className="grid md:grid-cols-2 gap-6 mb-6">
              <div>
                <p className="text-lg font-semibold text-gray-800">If you onboard 10 clients:</p>
                <p className="text-3xl font-bold text-purple-600">$2,970/month</p>
                <p className="text-sm text-gray-600">+$890 partner commission</p>
              </div>
              <div>
                <p className="text-lg font-semibold text-gray-800">If you onboard 25 clients:</p>
                <p className="text-3xl font-bold text-purple-600">$8,400/month</p>
                <p className="text-sm text-gray-600">+$2,520 partner commission</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Social Proof - Agency Testimonial */}
      <section className="py-20 bg-gray-100">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="bg-white p-8 rounded-xl shadow-lg border border-purple-200">
            <div className="text-4xl mb-4">🔧 Agency Scale</div>
            <p className="text-gray-600 italic text-lg mb-6">"{testimonial.quote}"</p>
            <div className="flex justify-between items-center">
              <div className="text-left">
                <p className="font-semibold text-gray-800">— {testimonial.author}</p>
                <p className="text-sm text-gray-600">{testimonial.company}</p>
              </div>
              <div className="text-right">
                <p className="text-2xl font-bold text-purple-600">{testimonial.revenue}</p>
                <p className="text-sm text-gray-600">Recurring Revenue</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl md:text-4xl font-bold text-center mb-16">How to Launch Your White-Label AI Service in 48 Hours</h2>
          
          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="text-5xl font-bold text-purple-500 mb-4">Day 1</div>
              <h3 className="text-xl font-bold mb-3">Setup & Customization</h3>
              <p className="text-gray-600 text-sm">Brand the platform with your logo, customize dashboards, and set your pricing.</p>
            </div>
            <div className="text-center">
              <div className="text-5xl font-bold text-purple-500 mb-4">Day 2</div>
              <h3 className="text-xl font-bold mb-3">Client Onboarding</h3>
              <p className="text-gray-600 text-sm">Create client accounts, import data, and demonstrate AI-powered insights.</p>
            </div>
            <div className="text-center">
              <div className="text-5xl font-bold text-purple-500 mb-4">Week 1</div>
              <h3 className="text-xl font-bold mb-3">Start Earning</h3>
              <p className="text-gray-600 text-sm">Clients see immediate value. Begin generating recurring revenue streams.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section className="py-20 bg-gray-100">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">White-Label Program That Pays for Itself</h2>
          <div className="bg-gray-900 text-white p-8 rounded-xl shadow-2xl border-4 border-purple-500/70">
            <p className="text-lg font-semibold text-purple-400 mb-3">WHITE-LABEL PRO ⭐ Perfect for Agencies</p>
            <p className="text-5xl font-extrabold mb-2">$297<span className="text-xl font-normal">/month</span></p>
            <p className="text-sm text-gray-400 mb-6">or $2,970/year (save $594)</p>

            <p className="text-sm font-semibold mb-4">Everything you need to launch white-label AI services:</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-left text-sm mb-8">
              <div className="flex items-center gap-2"><Check className="w-4 h-4 text-purple-400" /> Complete White-Label Rights</div>
              <div className="flex items-center gap-2"><Check className="w-4 h-4 text-purple-400" /> Client Management Dashboard</div>
              <div className="flex items-center gap-2"><Check className="w-4 h-4 text-purple-400" /> Custom Branding Tools</div>
              <div className="flex items-center gap-2"><Check className="w-4 h-4 text-purple-400" /> 30% Partner Commission Program</div>
              <div className="flex items-center gap-2"><Check className="w-4 h-4 text-purple-400" /> Priority Support & Training</div>
              <div className="flex items-center gap-2"><Check className="w-4 h-4 text-purple-400" /> Unlimited Client Seats</div>
            </div>

            <button
              onClick={() => navigate('/auth')}
              className="w-full py-3 bg-purple-500 text-white text-lg font-bold rounded-lg hover:bg-purple-600 transition-all"
            >
              Start Free Trial
            </button>

            <div className="mt-6 bg-white p-4 rounded-lg text-gray-900">
              <p className="font-bold mb-1">ROI Calculator:</p>
              <p className="text-sm">With 10 clients at $297/month: $2,970/month recurring</p>
              <p className="text-md font-extrabold text-purple-600">ROI: 900% annually</p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 py-12 text-center text-sm text-gray-500">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-lg font-bold text-white mb-4">Ready to Launch Your AI Agency?</p>
          <button
            onClick={() => navigate('/auth')}
            className="inline-block px-8 py-3 bg-purple-500 text-white text-lg font-bold rounded-lg hover:bg-purple-600 transition-all mb-4"
          >
            Start Free Trial
          </button>
          <p className="text-xs text-gray-600 mt-4">*Average results based on 500+ partner agencies. Individual results may vary.</p>
        </div>
      </footer>
    </div>
  );
}