import React from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Check, X, ArrowRight, Menu, X as XIcon,
  DollarSign, TrendingUp, BarChart, Users, Zap, Target,
  Clock, Shield, BookOpen, Award, Star, Zap as ZapIcon
} from 'lucide-react';

export function SaasLandingPage() {
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);

  const painPoints = [
    {
      icon: <X className="w-8 h-8 text-red-500" />,
      title: "Flat Pricing = Flat Growth",
      description: "You charge the same $99/month for everyone. Your largest customers would happily pay 5x more.",
      cost: "$3,000-$8,000/month in lost MRR"
    },
    {
      icon: <BarChart className="w-8 h-8 text-red-500" />,
      title: "Guesswork, Not Data",
      description: "Pricing based on 'what feels right.' You haven't tested if $79 converts better than $99.",
      cost: "15-25% lower conversion rates"
    },
    {
      icon: <Clock className="w-8 h-8 text-red-500" />,
      title: "No Price Increase in 2+ Years",
      description: "Your product has 3x more features, but you're terrified to raise prices and risk churn.",
      cost: "Shrinking margins, investor pressure"
    },
    {
      icon: <Shield className="w-8 h-8 text-red-500" />,
      title: "No Clear Upsell Path",
      description: "Customers start basic and stay there forever. No data to identify expansion opportunities.",
      cost: "$2,000-$5,000/month in expansion revenue"
    }
  ];

  const aiTools = [
    {
      title: "Revenue Optimization Engine",
      subtitle: "Analyzes pricing tiers against customer value and willingness-to-pay to find optimal price points.",
      result: "28% MRR increase with zero churn increase.",
      icon: <DollarSign className="w-6 h-6" />,
      color: "bg-green-500"
    },
    {
      title: "A/B Testing Engine",
      subtitle: "Runs statistically significant pricing experiments (e.g., $79 vs $99) so you know which price converts best.",
      result: "Identified best-converting price point in 7 days.",
      icon: <Zap className="w-6 h-6" />,
      color: "bg-purple-500"
    },
    {
      title: "Churn Prediction & Prevention",
      subtitle: "Identifies customers at risk of churning due to pricing and recommends retention offers.",
      result: "Reduced churn from 6.2% to 4.2%, saving $6,300/month.",
      icon: <TrendingUp className="w-6 h-6" />,
      color: "bg-red-500"
    },
    {
      title: "Upsell/Cross-Sell Recommender",
      subtitle: "Identifies 'hot lead' customers ready to upgrade based on their usage patterns and engagement.",
      result: "Generated $10,850 in new MRR from one afternoon of work.",
      icon: <Target className="w-6 h-6" />,
      color: "bg-blue-500"
    }
  ];

  const testimonial = {
    quote: "We were leaving money on the table with flat pricing. STOCKON's Revenue Optimizer helped us implement dynamic pricing—our MRR jumped 34% in one quarter.",
    author: "Sarah Chen, CEO, CloudMetrics",
    company: "SaaS Company",
    result: "$56,280 (+34%)"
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

      {/* Hero Section - SaaS Focus */}
      <section className="py-20 md:py-32 bg-gradient-to-br from-green-600 via-emerald-700 to-teal-800 text-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          
          <h1 className="text-4xl md:text-6xl font-extrabold mb-6 leading-tight">
            Stop Leaving <span className="text-yellow-400">$47,000+</span> on the Table with Flat Pricing
          </h1>
          
          <p className="text-xl md:text-2xl mb-8 text-green-100 max-w-4xl mx-auto">
            STOCKON's AI-powered pricing engine helps SaaS companies increase MRR by an average of <strong className="text-yellow-400">23%</strong> without changing their product—just by optimizing what you charge.
          </p>
          
          {/* Dashboard Visual Mock */}
          <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6 mb-10 border border-green-500/50 shadow-2xl max-w-2xl mx-auto">
            <p className="text-xl text-gray-200 font-mono">Your Current MRR: <span className="text-red-400">$24,500</span></p>
            <p className="text-3xl font-extrabold text-green-400 mt-2">Optimized Potential: $32,135 (+ $7,635/month)</p>
          </div>

          <div className="flex flex-col sm:flex-row justify-center gap-4 mb-8">
            <button
              onClick={() => navigate('/auth')}
              className="px-8 py-3 bg-green-500 text-white text-lg font-bold rounded-lg shadow-lg hover:bg-green-600 transition-all"
            >
              Start Free 14-Day Trial
            </button>
            <button className="px-8 py-3 bg-white text-gray-900 text-lg font-bold rounded-lg hover:bg-gray-200 transition-all">
              Calculate My Pricing Gap →
            </button>
          </div>

          <div className="flex flex-col sm:flex-row justify-center gap-x-8 gap-y-2 text-sm text-green-200">
            <span className="flex items-center gap-1"><Check className="w-4 h-4 text-green-400" /> Used by 2,400+ SaaS Companies</span>
            <span className="flex items-center gap-1"><Check className="w-4 h-4 text-green-400" /> No Credit Card Required</span>
          </div>

        </div>
      </section>

      {/* Problem Section */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl md:text-4xl font-bold text-center mb-16">You're Probably Making These Expensive Pricing Mistakes</h2>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {painPoints.map((pain, idx) => (
              <div key={idx} className="bg-white p-6 rounded-xl shadow-md border-t-4 border-red-500">
                <div className="mb-4">{pain.icon}</div>
                <h3 className="font-bold text-lg mb-3">{pain.title}</h3>
                <p className="text-sm text-gray-600 mb-3">{pain.description}</p>
                <p className="text-xs text-red-600 font-mono bg-red-50 p-2 rounded">Cost: {pain.cost}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Solution Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl md:text-4xl font-bold text-center mb-4">AI-Powered Pricing That Maximizes Every Dollar</h2>
          <p className="text-xl text-gray-600 text-center mb-12 max-w-3xl mx-auto">
            STOCKON analyzes customer data, competitive landscape, and value metrics to recommend pricing that actually reflects what customers will pay.
          </p>

          <div className="grid md:grid-cols-3 gap-8 mb-16">
            <div className="text-center">
              <div className="text-3xl font-bold text-green-500 mb-3">1️⃣ Connect Your Data</div>
              <p className="text-gray-600 text-sm">Stripe/payment data, customer segments, usage metrics, and churn data.</p>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-purple-500 mb-3">2️⃣ AI Analysis & Tests</div>
              <p className="text-gray-600 text-sm">Value-based pricing, elasticity modeling, and competitive analysis.</p>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-blue-500 mb-3">3️⃣ Implement & Earn</div>
              <p className="text-gray-600 text-sm">A/B test pricing, monitor results, and auto-optimize for maximum MRR.</p>
            </div>
          </div>

          <div className="max-w-5xl mx-auto">
            <h3 className="text-2xl font-bold mb-8 border-b pb-3">🛠️ 8 AI Tools Purpose-Built for SaaS Pricing</h3>
            
            <div className="grid md:grid-cols-2 gap-6">
              {aiTools.map((tool, idx) => (
                <div key={idx} className="bg-white p-6 rounded-xl shadow-lg border border-gray-100 hover:shadow-xl transition-all">
                  <div className="flex items-center gap-4 mb-4">
                    <div className={`p-3 rounded-lg ${tool.color} text-white`}>
                      {tool.icon}
                    </div>
                    <h3 className="text-xl font-bold text-gray-800">{tool.title}</h3>
                  </div>
                  <p className="text-gray-600 mb-3 text-sm">{tool.subtitle}</p>
                  <div className="text-sm font-semibold text-green-600 border-t pt-3 mt-3">
                    Real Result: {tool.result}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Social Proof - SaaS Testimonial */}
      <section className="py-20 bg-gray-100">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="bg-white p-8 rounded-xl shadow-lg border border-green-200">
            <div className="text-4xl mb-4">💰 SaaS Success</div>
            <p className="text-gray-600 italic text-lg mb-6">"{testimonial.quote}"</p>
            <div className="flex justify-between items-center">
              <div className="text-left">
                <p className="font-semibold text-gray-800">— {testimonial.author}</p>
                <p className="text-sm text-gray-600">{testimonial.company}</p>
              </div>
              <div className="text-right">
                <p className="text-2xl font-bold text-green-600">{testimonial.result}</p>
                <p className="text-sm text-gray-600">Monthly Revenue Increase</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section className="py-20 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">Pricing That Pays for Itself in Week 1</h2>
          <div className="bg-gray-900 text-white p-8 rounded-xl shadow-2xl border-4 border-green-500/70">
            <p className="text-lg font-semibold text-green-400 mb-3">PROFESSIONAL ⭐ Recommended for SaaS</p>
            <p className="text-5xl font-extrabold mb-2">$197<span className="text-xl font-normal">/month</span></p>
            <p className="text-sm text-gray-400 mb-6">or $1,970/year (save $394)</p>

            <p className="text-sm font-semibold mb-4">Everything you need to optimize SaaS pricing:</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-left text-sm mb-8">
              <div className="flex items-center gap-2"><Check className="w-4 h-4 text-green-400" /> Revenue Optimization Engine</div>
              <div className="flex items-center gap-2"><Check className="w-4 h-4 text-green-400" /> Churn Prediction & Prevention</div>
              <div className="flex items-center gap-2"><Check className="w-4 h-4 text-green-400" /> A/B Testing Engine</div>
              <div className="flex items-center gap-2"><Check className="w-4 h-4 text-green-400" /> Stripe, Paddle, Chargebee Integrations</div>
            </div>

            <button
              onClick={() => navigate('/auth')}
              className="w-full py-3 bg-green-500 text-white text-lg font-bold rounded-lg hover:bg-green-600 transition-all"
            >
              Start Free 14-Day Trial
            </button>

            <div className="mt-6 bg-white p-4 rounded-lg text-gray-900">
              <p className="font-bold mb-1">ROI Calculator:</p>
              <p className="text-sm">If you're doing $50K MRR: Expected MRR increase: $11,500/month (23% avg)</p>
              <p className="text-md font-extrabold text-red-600">ROI: 5,738% annually</p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 py-12 text-center text-sm text-gray-500">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-lg font-bold text-white mb-4">Ready to Optimize Your SaaS Pricing?</p>
          <button
            onClick={() => navigate('/auth')}
            className="inline-block px-8 py-3 bg-green-500 text-white text-lg font-bold rounded-lg hover:bg-green-600 transition-all mb-4"
          >
            Start Free 14-Day Trial
          </button>
          <p className="text-xs text-gray-600 mt-4">*Disclaimer: Average results from 2,400+ SaaS companies. Individual results may vary.</p>
        </div>
      </footer>
    </div>
  );
}