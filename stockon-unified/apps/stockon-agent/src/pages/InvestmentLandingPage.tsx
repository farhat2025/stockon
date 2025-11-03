import React from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Check, X as XIcon, ArrowRight, Menu, X,
  TrendingUp, BarChart, Clock, Shield, Search, DollarSign,
  Zap, Users, Target, Award, Star
} from 'lucide-react';

export function InvestmentLandingPage() {
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);

  const painPoints = [
    {
      icon: <Search className="w-8 h-8 text-red-500" />,
      title: "Information Overload",
      description: "Monitoring 50+ sources manually results in noise, not unified intelligence."
    },
    {
      icon: <Clock className="w-8 h-8 text-red-500" />,
      title: "Too Slow to Act",
      description: "Manual analysis means your competitors with better tools are 3 steps ahead of you."
    },
    {
      icon: <DollarSign className="w-8 h-8 text-red-500" />,
      title: "Gut Feel > Data",
      description: "Million-dollar decisions based on intuition, leading to emotional, costly mistakes."
    },
    {
      icon: <Shield className="w-8 h-8 text-red-500" />,
      title: "Enterprise Tools Are Unaffordable",
      description: "Bloomberg is $24,000/year. Built for giants, not agile investors."
    }
  ];

  const aiTools = [
    {
      title: "ML Success Predictor",
      description: "Predicts asset performance with 89% backtested accuracy using 15 years of data.",
      icon: <Zap className="w-8 h-8 text-blue-600" />,
      accuracy: "89%",
      feature: "Prediction Accuracy"
    },
    {
      title: "Portfolio Optimizer", 
      description: "Recommends optimal asset allocation to increase returns and lower risk (Sharpe ratio).",
      icon: <TrendingUp className="w-8 h-8 text-blue-600" />,
      accuracy: "+23%",
      feature: "Return Improvement"
    },
    {
      title: "Risk Assessment Engine",
      description: "Quantifies Value at Risk (VaR) and identifies hidden correlations in your portfolio.",
      icon: <Shield className="w-8 h-8 text-blue-600" />,
      accuracy: "50%",
      feature: "Risk Reduction"
    }
  ];

  const caseStudy = {
    title: "Atlas Funds Beat S&P 500 by 11.3%",
    description: "Atlas Funds, managing $340M AUM, was underperforming. Using STOCKON's AI recommendations, they reduced max drawdown by 50% and generated $36.7M in additional returns in 12 months.",
    aum: "$340M",
    outperformance: "+11.3%",
    additionalReturns: "$36.7M",
    riskReduction: "50%"
  };

  const trustMetrics = [
    { value: "18,214+", label: "Active Users" },
    { value: "$500M+", label: "Assets Under Management" },
    { value: "89%", label: "Prediction Accuracy" },
    { value: "11.3%", label: "Average Outperformance" }
  ];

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

      {/* Hero Section - Investment Focus */}
      <section className="py-20 md:py-32 bg-gradient-to-br from-blue-900 via-indigo-900 to-purple-900 text-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          
          <h1 className="text-4xl md:text-6xl font-extrabold mb-6 leading-tight">
            Outperform the Market with <span className="text-blue-400">89% Prediction Accuracy</span>
          </h1>
          
          <p className="text-xl md:text-2xl mb-8 text-blue-100 max-w-4xl mx-auto">
            Professional-grade AI investment tools used by firms managing $500M+ in assets—for <strong className="text-yellow-400">93% less than Bloomberg Terminal</strong>.
          </p>
          
          {/* Trust & Comparison */}
          <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6 mb-10 border border-blue-500/50 shadow-2xl max-w-3xl mx-auto">
            <p className="text-lg font-semibold mb-4">Cost Comparison (Per Year)</p>
            <div className="flex justify-around items-center">
                <p className="text-xl md:text-2xl text-red-400 font-bold">Bloomberg: $24,000 ❌</p>
                <p className="text-2xl md:text-4xl text-green-400 font-extrabold">STOCKON: $2,364 ✅</p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row justify-center gap-4 mb-8">
            <button
              onClick={() => navigate('/auth')}
              className="px-8 py-3 bg-blue-500 text-white text-lg font-bold rounded-lg shadow-lg hover:bg-blue-600 transition-all"
            >
              Start Free 14-Day Trial
            </button>
            <button className="px-8 py-3 bg-white text-gray-900 text-lg font-bold rounded-lg hover:bg-gray-200 transition-all">
              See Live Predictions →
            </button>
          </div>

          <div className="flex flex-col sm:flex-row justify-center gap-x-8 gap-y-2 text-sm text-blue-200">
            <span className="flex items-center gap-1"><Check className="w-4 h-4 text-blue-400" /> Used by $500M+ in AUM</span>
            <span className="flex items-center gap-1"><Check className="w-4 h-4 text-blue-400" /> 30+ Institutional Clients</span>
          </div>

        </div>
      </section>

      {/* Trust Metrics Section */}
      <section className="py-16 bg-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {trustMetrics.map((metric, idx) => (
              <div key={idx} className="text-center p-4">
                <p className="text-2xl md:text-3xl font-bold text-blue-600">{metric.value}</p>
                <p className="text-sm text-gray-600">{metric.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Problem Section - Investment Pain */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl md:text-4xl font-bold text-center mb-16">Stop Making Investment Decisions Based on Incomplete Information</h2>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {painPoints.map((pain, idx) => (
              <div key={idx} className="bg-gray-50 p-6 rounded-xl shadow-md border-t-4 border-red-500">
                <div className="mb-4">{pain.icon}</div>
                <h3 className="font-bold text-lg mb-3">{pain.title}</h3>
                <p className="text-sm text-gray-600">{pain.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Solution Section - Tools & Case Study */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl md:text-4xl font-bold text-center mb-16">7 AI Tools Built for Investment Professionals</h2>
          
          <div className="grid md:grid-cols-3 gap-8 mb-16">
            {aiTools.map((tool, idx) => (
              <div key={idx} className="bg-white p-8 rounded-xl shadow-lg border border-gray-200 hover:shadow-xl transition-all">
                <div className="mb-4">{tool.icon}</div>
                <h3 className="font-bold text-xl mb-3">{tool.title}</h3>
                <p className="text-sm text-gray-600 mb-4">{tool.description}</p>
                <div className="text-sm font-semibold text-blue-600 border-t pt-3">
                  <span className="text-2xl font-bold">{tool.accuracy}</span> {tool.feature}
                </div>
              </div>
            ))}
          </div>

          {/* Case Study */}
          <div className="bg-blue-50 p-8 rounded-xl border-2 border-blue-200 max-w-5xl mx-auto">
            <h3 className="text-2xl font-bold text-blue-800 mb-4">{caseStudy.title}</h3>
            <p className="text-blue-700 text-lg mb-6">{caseStudy.description}</p>
            <div className="grid md:grid-cols-3 gap-6">
              <div className="text-center">
                <p className="text-3xl font-bold text-blue-600">{caseStudy.aum}</p>
                <p className="text-sm text-blue-700">Assets Under Management</p>
              </div>
              <div className="text-center">
                <p className="text-3xl font-bold text-green-600">{caseStudy.outperformance}</p>
                <p className="text-sm text-blue-700">vs S&P 500</p>
              </div>
              <div className="text-center">
                <p className="text-3xl font-bold text-purple-600">{caseStudy.additionalReturns}</p>
                <p className="text-sm text-blue-700">Additional Returns</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Social Proof - Investment Testimonial */}
      <section className="py-20 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="bg-gray-50 p-8 rounded-xl shadow-lg border border-blue-200">
            <div className="text-4xl mb-4">📈 Investment Win</div>
            <p className="text-gray-600 italic text-lg mb-6">"The ML Success Predictor identified a market opportunity our entire team missed. We generated 42% returns in Q4 alone. This platform paid for itself 200x over."</p>
            <p className="font-semibold text-gray-800">— James Okonkwo, Portfolio Manager, Atlas Funds</p>
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section className="py-20 bg-gray-100">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">Professional Investment Intelligence for $197/Month</h2>
          <div className="bg-gray-900 text-white p-8 rounded-xl shadow-2xl border-4 border-blue-500/70">
            <p className="text-lg font-semibold text-blue-400 mb-3">PROFESSIONAL ⭐ Recommended for Investment Pros</p>
            <p className="text-5xl font-extrabold mb-2">$197<span className="text-xl font-normal">/month</span></p>
            <p className="text-sm text-gray-400 mb-6">or $1,970/year (save $394)</p>

            <p className="text-sm font-semibold mb-4">Everything you need for professional-grade investment analysis:</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-left text-sm mb-8">
              <div className="flex items-center gap-2"><Check className="w-4 h-4 text-blue-400" /> ML Success Predictor</div>
              <div className="flex items-center gap-2"><Check className="w-4 h-4 text-blue-400" /> Portfolio Optimizer</div>
              <div className="flex items-center gap-2"><Check className="w-4 h-4 text-blue-400" /> Risk Assessment Engine</div>
              <div className="flex items-center gap-2"><Check className="w-4 h-4 text-blue-400" /> Real-time Market Data</div>
            </div>

            <button
              onClick={() => navigate('/auth')}
              className="w-full py-3 bg-blue-500 text-white text-lg font-bold rounded-lg hover:bg-blue-600 transition-all"
            >
              Start Free 14-Day Trial
            </button>

            <div className="mt-6 bg-white p-4 rounded-lg text-gray-900">
              <p className="font-bold mb-1">ROI Calculator:</p>
              <p className="text-sm">Expected outperformance vs S&P 500: +11.3% (based on client results)</p>
              <p className="text-md font-extrabold text-blue-600">ROI: 5,738% annually</p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 py-12 text-center text-sm text-gray-500">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-lg font-bold text-white mb-4">Ready to Outperform the Market?</p>
          <button
            onClick={() => navigate('/auth')}
            className="inline-block px-8 py-3 bg-blue-500 text-white text-lg font-bold rounded-lg hover:bg-blue-600 transition-all mb-4"
          >
            Start Free 14-Day Trial
          </button>
          <p className="text-xs text-gray-600 mt-4">*Disclaimer: All predictions are based on historical data. Past performance is not indicative of future results.</p>
        </div>
      </footer>
    </div>
  );
}