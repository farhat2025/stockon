import React from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Check, ArrowRight, Shield, Zap, TrendingUp, Menu, X, 
  BarChart, Users, Target, Briefcase, Settings, 
  DollarSign, Eye, Megaphone, PieChart, Cog,
  Star, Clock, Globe, Award, Handshake 
} from 'lucide-react';

export function LandingPage() {
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);

  const problems = [
    { text: 'Manual agent deployment taking weeks', impact: 'Slow time-to-market, losing competitive edge' },
    { text: 'No unified revenue tracking across agents', impact: 'Lost optimization opportunities, revenue leaks' },
    { text: 'Complex portfolio management requiring constant oversight', impact: 'Poor resource allocation, agent conflicts' },
    { text: 'Limited market intelligence and competitor analysis', impact: 'Missed opportunities, blind decision-making' },
    { text: 'Agent performance varies unpredictably', impact: 'Inconsistent ROI, scaling challenges' },
    { text: 'No automated rebalancing when agents underperform', impact: 'Declining overall portfolio performance' },
    { text: 'Scattered analytics across different platforms', impact: 'No unified view of business health' },
    { text: 'High operational overhead managing multiple agents', impact: 'Reduced profitability, team burnout' },
  ];

  const solutions = [
    { text: 'One-click deployment of 23 battle-tested AI agents', metric: '+23% MRR increase' },
    { text: 'Unified revenue dashboard tracking all agent performance', metric: '-34% revenue churn' },
    { text: 'Smart portfolio rebalancing based on performance metrics', metric: '+41% conversion rate' },
    { text: 'Premium market intelligence from top data sources', metric: '10x faster insights' },
    { text: 'Predictive performance algorithms optimize agent mix', metric: '+156% ROI consistency' },
    { text: 'Automated agent swapping when performance drops', metric: '-67% manual intervention' },
    { text: 'Single analytics dashboard for complete visibility', metric: '+89% decision speed' },
    { text: 'Automated operations reduce management overhead', metric: '-78% operational costs' },
  ];

  const aiToolsCategories = [
    {
      category: 'Revenue & Pricing',
      icon: <DollarSign className="w-6 h-6" />,
      tools: [
        'Dynamic Pricing Agent',
        'Revenue Optimization Bot',
        'Subscription Churn Predictor',
        'Upsell Opportunity Finder',
        'Price Elasticity Analyzer'
      ]
    },
    {
      category: 'Analytics & Retention',
      icon: <BarChart className="w-6 h-6" />,
      tools: [
        'Customer Lifetime Value Calculator',
        'Retention Pattern Analyzer',
        'Behavioral Segmentation Engine',
        'Engagement Score Tracker',
        'Cohort Analysis Automator'
      ]
    },
    {
      category: 'Marketing & Growth',
      icon: <Megaphone className="w-6 h-6" />,
      tools: [
        'Content Performance Optimizer',
        'Social Media Sentiment Tracker',
        'Lead Scoring Algorithm',
        'Campaign ROI Calculator',
        'Growth Hacking Assistant',
        'Viral Coefficient Analyzer'
      ]
    },
    {
      category: 'Portfolio & Investment',
      icon: <PieChart className="w-6 h-6" />,
      tools: [
        'Portfolio Rebalancing Engine',
        'Risk Assessment Calculator',
        'Market Opportunity Scanner',
        'Investment Performance Tracker',
        'Asset Allocation Optimizer'
      ]
    },
    {
      category: 'Operations & Strategy',
      icon: <Cog className="w-6 h-6" />,
      tools: [
        'Operational Efficiency Monitor',
        'Strategic Planning Assistant',
        'Competitive Intelligence Bot',
        'Resource Allocation Optimizer'
      ]
    }
  ];

  const pricingTiers = [
    {
      name: 'Starter',
      price: 97,
      period: 'month',
      description: 'Perfect for testing AI agent strategies',
      features: [
        '5 AI agents from core categories',
        'Basic performance analytics',
        'Email support response in 24h',
        'Community access and resources',
        'Monthly performance reports',
        'Standard market intelligence',
        'Basic portfolio dashboard'
      ],
      cta: 'Start 14-Day Free Trial',
      highlighted: false,
    },
    {
      name: 'Professional',
      price: 197,
      period: 'month',
      description: 'Most popular for scaling venture builders',
      features: [
        'All 23 AI agents included',
        'Advanced analytics with predictive insights',
        'Priority support response in 4h',
        'Premium market intelligence feeds',
        'Automated portfolio rebalancing',
        'Real-time performance tracking',
        'Custom integrations via API',
        'Weekly strategy recommendations',
        'Advanced risk management tools'
      ],
      cta: 'Start 14-Day Free Trial',
      highlighted: true,
      badge: 'Most Popular',
    },
    {
      name: 'Enterprise',
      price: 997,
      period: 'month',
      description: 'For serious venture builders at scale',
      features: [
        'Unlimited AI agents and custom builds',
        'Premium analytics with ML predictions',
        'Dedicated account manager',
        'Enterprise market intelligence',
        'Advanced automated rebalancing',
        'Custom agent builder platform',
        'White-label options available',
        'Full API access and webhooks',
        'Custom integrations and training',
        'Private Slack channel support',
        'Quarterly strategy sessions'
      ],
      cta: 'Contact Sales',
      highlighted: false,
    },
  ];

  const partnerBenefits = [
    {
      icon: <Handshake className="w-8 h-8 text-blue-600" />,
      title: 'Revenue Sharing Program',
      description: 'Earn 30% recurring commission on all referred customers for 12 months'
    },
    {
      icon: <Award className="w-8 h-8 text-purple-600" />,
      title: 'Exclusive Partner Resources',
      description: 'Access to beta features, priority support, and co-marketing opportunities'
    },
    {
      icon: <Users className="w-8 h-8 text-green-600" />,
      title: 'Dedicated Partner Success',
      description: 'Personal success manager to help you maximize partner program benefits'
    }
  ];

  const trustMetrics = [
    { value: '2,847', label: 'Active Users' },
    { value: '$12.4M', label: 'Revenue Managed' },
    { value: '156%', label: 'Avg ROI Increase' },
    { value: '99.9%', label: 'Uptime Guarantee' }
  ];

  return (
    <div className="min-h-screen bg-white">
      {/* Header Navigation */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <h1 className="text-2xl font-bold text-blue-600">STOCKON</h1>
            </div>
            
            {/* Desktop Navigation */}
            <nav className="hidden md:flex items-center space-x-8">
              <a href="#features" className="text-gray-700 hover:text-blue-600 font-medium">AI Tools</a>
              <a href="#pricing" className="text-gray-700 hover:text-blue-600 font-medium">Pricing</a>
              <a href="#partners" className="text-gray-700 hover:text-blue-600 font-medium">Partners</a>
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

            {/* Mobile Menu Button */}
            <button
              className="md:hidden text-gray-700"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>

          {/* Mobile Navigation */}
          {mobileMenuOpen && (
            <div className="md:hidden py-4 space-y-4">
              <a href="#features" className="block text-gray-700 hover:text-blue-600 font-medium">AI Tools</a>
              <a href="#pricing" className="block text-gray-700 hover:text-blue-600 font-medium">Pricing</a>
              <a href="#partners" className="block text-gray-700 hover:text-blue-600 font-medium">Partners</a>
              <button
                onClick={() => navigate('/auth')}
                className="block w-full text-left text-gray-700 hover:text-blue-600 font-medium"
              >
                Sign In
              </button>
              <button
                onClick={() => navigate('/auth')}
                className="block w-full bg-blue-600 text-white px-6 py-2 rounded-lg font-semibold hover:bg-blue-700 transition-colors text-center"
              >
                Start Free Trial
              </button>
            </div>
          )}
        </div>
      </header>

      {/* Hero Section with Problem-Routing Funnel */}
      <div className="bg-gradient-to-br from-blue-600 via-purple-600 to-indigo-700 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="text-center">
            <h1 className="text-5xl md:text-6xl font-bold mb-6">
              Stop Losing Revenue.<br />
              Deploy AI Agents That Scale.
            </h1>
            <p className="text-xl md:text-2xl mb-8 text-blue-100 max-w-4xl mx-auto">
              Your AI agents are hemorrhaging money through manual management, poor optimization, 
              and missed opportunities. Choose your path to automated AI portfolio success:
            </p>
            
            {/* Trust Metrics */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-12 max-w-4xl mx-auto">
              {trustMetrics.map((metric, idx) => (
                <div key={idx} className="text-center">
                  <div className="text-2xl md:text-3xl font-bold text-white">{metric.value}</div>
                  <div className="text-sm text-blue-200">{metric.label}</div>
                </div>
              ))}
            </div>

            {/* Problem-Routing Funnel - 3 Main Buttons */}
            <div className="max-w-6xl mx-auto mb-8">
              <h3 className="text-2xl font-bold mb-6 text-blue-100">
                Choose Your Business Model:
              </h3>
              <div className="grid md:grid-cols-3 gap-6">
                
                {/* SaaS Route */}
                <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6 border border-white/20 hover:bg-white/20 transition-all">
                  <div className="text-4xl mb-4">🚀</div>
                  <h4 className="text-xl font-bold mb-3">SaaS Business</h4>
                  <p className="text-blue-100 text-sm mb-4">
                    Subscription revenue, recurring payments, churn optimization, MRR scaling
                  </p>
                  <div className="text-sm text-green-300 mb-4">
                    ✓ Target: $10K-$1M MRR<br/>
                    ✓ Focus: Revenue & Retention<br/>
                    ✓ Tools: 12 specialized agents
                  </div>
                  <button
                    onClick={() => navigate('/saas')}
                    className="w-full bg-gradient-to-r from-green-500 to-emerald-600 text-white px-6 py-3 rounded-lg font-semibold hover:from-green-600 hover:to-emerald-700 transition-all transform hover:scale-105"
                  >
                    Optimize My SaaS Revenue →
                  </button>
                </div>

                {/* Investment Route */}
                <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6 border border-white/20 hover:bg-white/20 transition-all">
                  <div className="text-4xl mb-4">📈</div>
                  <h4 className="text-xl font-bold mb-3">Investment Portfolio</h4>
                  <p className="text-blue-100 text-sm mb-4">
                    Asset allocation, risk management, market analysis, portfolio optimization
                  </p>
                  <div className="text-sm text-green-300 mb-4">
                    ✓ Target: Portfolio Growth<br/>
                    ✓ Focus: Risk & Returns<br/>
                    ✓ Tools: 8 investment agents
                  </div>
                  <button
                    onClick={() => navigate('/investment')}
                    className="w-full bg-gradient-to-r from-blue-500 to-cyan-600 text-white px-6 py-3 rounded-lg font-semibold hover:from-blue-600 hover:to-cyan-700 transition-all transform hover:scale-105"
                  >
                    Optimize My Portfolio →
                  </button>
                </div>

                {/* White-Label Route */}
                <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6 border border-white/20 hover:bg-white/20 transition-all">
                  <div className="text-4xl mb-4">🤝</div>
                  <h4 className="text-xl font-bold mb-3">White-Label Agency</h4>
                  <p className="text-blue-100 text-sm mb-4">
                    Client services, recurring revenue, operational efficiency, partner program
                  </p>
                  <div className="text-sm text-green-300 mb-4">
                    ✓ Target: Agency Growth<br/>
                    ✓ Focus: Operations & Scale<br/>
                    ✓ Tools: 10 operational agents
                  </div>
                  <button
                    onClick={() => navigate('/whitelabel')}
                    className="w-full bg-gradient-to-r from-purple-500 to-pink-600 text-white px-6 py-3 rounded-lg font-semibold hover:from-purple-600 hover:to-pink-700 transition-all transform hover:scale-105"
                  >
                    Scale My Agency →
                  </button>
                </div>

              </div>
            </div>

            {/* Alternative CTA for visitors who want general solution */}
            <div className="mt-8 p-4 bg-white/5 rounded-lg border border-white/10">
              <p className="text-blue-100 mb-3">Not sure which path fits your business? Get a custom recommendation:</p>
              <button
                onClick={() => navigate('/auth')}
                className="inline-flex items-center gap-2 bg-white text-blue-600 px-6 py-3 rounded-lg font-semibold hover:bg-blue-50 transition-all"
              >
                Take Business Assessment Quiz
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            <p className="mt-4 text-sm text-blue-100">
              ✓ 14-day free trial ✓ Cancel anytime ✓ Custom setup included
            </p>
          </div>
        </div>
      </div>

      {/* Problem/Solution Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <h2 className="text-4xl font-bold text-center mb-4">
          Stop Losing Money on Manual AI Agent Management
        </h2>
        <p className="text-xl text-gray-600 text-center mb-12 max-w-3xl mx-auto">
          Most venture builders waste 67% of their time on operational overhead. 
          STOCKON automates everything so you can focus on what matters: growing your empire.
        </p>
        
        <div className="grid md:grid-cols-2 gap-8">
          {/* Without STOCKON */}
          <div className="bg-red-50 rounded-xl p-8 border-2 border-red-200">
            <h3 className="text-2xl font-bold text-red-800 mb-6 flex items-center gap-2">
              <X className="w-6 h-6" />
              Without STOCKON (Current Reality)
            </h3>
            <div className="space-y-4">
              {problems.map((problem, idx) => (
                <div key={idx} className="flex gap-3">
                  <div className="w-6 h-6 rounded-full bg-red-200 flex items-center justify-center flex-shrink-0 mt-1">
                    <span className="text-red-600 text-lg">✗</span>
                  </div>
                  <div>
                    <p className="font-semibold text-gray-800">{problem.text}</p>
                    <p className="text-sm text-red-600">{problem.impact}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* With STOCKON */}
          <div className="bg-green-50 rounded-xl p-8 border-2 border-green-200 relative">
            <div className="absolute -top-4 left-1/2 transform -translate-x-1/2 bg-green-600 text-white px-4 py-1 rounded-full text-sm font-bold">
              ✨ The STOCKON Advantage
            </div>
            <h3 className="text-2xl font-bold text-green-800 mb-6 flex items-center gap-2">
              <Check className="w-6 h-6" />
              With STOCKON (Your New Reality)
            </h3>
            <div className="space-y-4">
              {solutions.map((solution, idx) => (
                <div key={idx} className="flex gap-3">
                  <div className="w-6 h-6 rounded-full bg-green-200 flex items-center justify-center flex-shrink-0 mt-1">
                    <Check className="w-4 h-4 text-green-600" />
                  </div>
                  <div>
                    <p className="font-semibold text-gray-800">{solution.text}</p>
                    <p className="text-sm text-green-600 font-bold">{solution.metric}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="text-center mt-12">
          <button
            onClick={() => navigate('/auth')}
            className="inline-flex items-center gap-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white px-8 py-4 rounded-lg font-bold text-lg hover:from-blue-700 hover:to-purple-700 transition-all shadow-lg"
          >
            Get STOCKON Now - Free Trial
            <ArrowRight className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* AI Tools Categories */}
      <div id="features" className="bg-gray-50 py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-4xl font-bold text-center mb-4">
            23 Battle-Tested AI Agents, 5 Strategic Categories
          </h2>
          <p className="text-xl text-gray-600 text-center mb-12 max-w-3xl mx-auto">
            Each agent is pre-configured and optimized based on data from successful ventures. 
            Deploy instantly or customize for your specific needs.
          </p>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {aiToolsCategories.map((category, idx) => (
              <div key={idx} className="bg-white p-6 rounded-xl shadow-lg hover:shadow-xl transition-shadow">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                    {category.icon}
                  </div>
                  <h3 className="text-xl font-bold text-gray-900">{category.category}</h3>
                </div>
                <ul className="space-y-2">
                  {category.tools.map((tool, toolIdx) => (
                    <li key={toolIdx} className="flex items-start gap-2">
                      <Check className="w-4 h-4 text-green-600 mt-1 flex-shrink-0" />
                      <span className="text-gray-700">{tool}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div className="text-center mt-12">
            <p className="text-lg text-gray-600 mb-6">
              Ready to deploy your AI agent empire? Start with any plan and scale as you grow.
            </p>
            <button
              onClick={() => navigate('/auth')}
              className="inline-flex items-center gap-2 bg-blue-600 text-white px-8 py-4 rounded-lg font-bold text-lg hover:bg-blue-700 transition-all"
            >
              Access All 23 AI Agents - Free Trial
              <ArrowRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>

      {/* Pricing Section */}
      <div id="pricing" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <h2 className="text-4xl font-bold text-center mb-4">
          Choose Your Growth Plan
        </h2>
        <p className="text-xl text-gray-600 text-center mb-12">
          All plans include a 14-day free trial. No credit card required to start.
        </p>
        <div className="grid md:grid-cols-3 gap-8">
          {pricingTiers.map((tier, idx) => (
            <div
              key={idx}
              className={`rounded-xl p-8 relative ${
                tier.highlighted
                  ? 'bg-gradient-to-br from-blue-600 to-purple-600 text-white shadow-2xl transform scale-105'
                  : 'bg-white border-2 border-gray-200'
              }`}
            >
              {tier.badge && (
                <div className="absolute -top-4 left-1/2 transform -translate-x-1/2 bg-yellow-400 text-gray-900 px-4 py-1 rounded-full text-sm font-bold">
                  {tier.badge}
                </div>
              )}
              <h3 className={`text-2xl font-bold mb-2 ${tier.highlighted ? 'text-white' : 'text-gray-900'}`}>
                {tier.name}
              </h3>
              <p className={`text-sm mb-4 ${tier.highlighted ? 'text-blue-100' : 'text-gray-600'}`}>
                {tier.description}
              </p>
              <div className="mb-6">
                <span className="text-5xl font-bold">${tier.price}</span>
                <span className={`text-lg ${tier.highlighted ? 'text-blue-100' : 'text-gray-600'}`}>
                  /{tier.period}
                </span>
              </div>
              <button
                onClick={() => navigate('/auth')}
                className={`w-full py-3 rounded-lg font-bold mb-6 transition-all ${
                  tier.highlighted
                    ? 'bg-white text-blue-600 hover:bg-blue-50'
                    : 'bg-blue-600 text-white hover:bg-blue-700'
                }`}
              >
                {tier.cta}
              </button>
              <ul className="space-y-3">
                {tier.features.map((feature, featureIdx) => (
                  <li key={featureIdx} className="flex items-start gap-2">
                    <Check className={`w-5 h-5 flex-shrink-0 mt-0.5 ${tier.highlighted ? 'text-blue-200' : 'text-green-600'}`} />
                    <span className={tier.highlighted ? 'text-blue-50' : 'text-gray-700'}>
                      {feature}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      {/* Partner Hub Section */}
      <div id="partners" className="bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 text-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold mb-4">Partner Hub</h2>
            <p className="text-xl text-blue-100 max-w-3xl mx-auto">
              Join our exclusive partner network and earn recurring revenue while helping 
              venture builders scale their AI agent portfolios.
            </p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8 mb-12">
            {partnerBenefits.map((benefit, idx) => (
              <div key={idx} className="bg-white bg-opacity-10 backdrop-blur-sm rounded-xl p-6 text-center">
                <div className="flex justify-center mb-4">
                  {benefit.icon}
                </div>
                <h3 className="text-xl font-bold mb-3">{benefit.title}</h3>
                <p className="text-blue-100">{benefit.description}</p>
              </div>
            ))}
          </div>

          <div className="text-center">
            <button
              onClick={() => navigate('/auth')}
              className="inline-flex items-center gap-2 bg-white text-purple-600 px-8 py-4 rounded-lg font-bold text-lg hover:bg-blue-50 transition-all"
            >
              Apply for Partner Program
              <ArrowRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>

      {/* Money-Back Guarantee */}
      <div className="bg-gradient-to-r from-green-50 to-blue-50 py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="w-16 h-16 bg-green-600 rounded-full flex items-center justify-center mx-auto mb-4">
            <Shield className="w-8 h-8 text-white" />
          </div>
          <h2 className="text-3xl font-bold mb-4">30-Day Money-Back Guarantee</h2>
          <p className="text-xl text-gray-700 mb-8">
            Try STOCKON completely risk-free. If you don't see measurable improvements in your 
            AI agent performance within 30 days, we'll refund every penny—no questions asked.
          </p>
          <button
            onClick={() => navigate('/auth')}
            className="inline-flex items-center gap-2 bg-blue-600 text-white px-8 py-4 rounded-lg font-bold text-lg hover:bg-blue-700 transition-all"
          >
            Start Your Risk-Free Trial
            <ArrowRight className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Final CTA Section */}
      <div className="bg-gradient-to-br from-blue-600 via-purple-600 to-indigo-700 text-white py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-4xl font-bold mb-4">
            Ready to 10x Your AI Agent Portfolio?
          </h2>
          <p className="text-xl text-blue-100 mb-8">
            Join 2,847+ successful venture builders who've deployed over $12.4M in AI agent revenue using STOCKON.
          </p>
          <button
            onClick={() => navigate('/auth')}
            className="inline-flex items-center gap-2 bg-white text-blue-600 px-8 py-4 rounded-lg font-bold text-lg hover:bg-blue-50 transition-all transform hover:scale-105 shadow-xl"
          >
            Start Free Trial Now
            <ArrowRight className="w-5 h-5" />
          </button>
          <p className="mt-4 text-sm text-blue-100">
            ✓ 14-day free trial ✓ No credit card required ✓ Cancel anytime ✓ 30-day money-back guarantee
          </p>
        </div>
      </div>

      {/* Footer with Legal Disclaimers */}
      <footer className="bg-gray-900 text-gray-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid md:grid-cols-4 gap-8 mb-8">
            <div>
              <h3 className="text-white text-xl font-bold mb-4">STOCKON</h3>
              <p className="text-sm text-gray-400 mb-4">
                The complete platform for deploying and managing AI agent portfolios at venture scale.
              </p>
              <div className="flex space-x-4">
                <Star className="w-5 h-5 text-yellow-400" />
                <Star className="w-5 h-5 text-yellow-400" />
                <Star className="w-5 h-5 text-yellow-400" />
                <Star className="w-5 h-5 text-yellow-400" />
                <Star className="w-5 h-5 text-yellow-400" />
                <span className="text-sm ml-2">4.9/5 (247 reviews)</span>
              </div>
            </div>
            <div>
              <h4 className="text-white font-semibold mb-4">Product</h4>
              <ul className="space-y-2 text-sm">
                <li><a href="#features" className="hover:text-white transition-colors">AI Tools</a></li>
                <li><a href="#pricing" className="hover:text-white transition-colors">Pricing</a></li>
                <li><button onClick={() => navigate('/auth')} className="hover:text-white transition-colors">Free Trial</button></li>
                <li><a href="#" className="hover:text-white transition-colors">Case Studies</a></li>
              </ul>
            </div>
            <div>
              <h4 className="text-white font-semibold mb-4">Company</h4>
              <ul className="space-y-2 text-sm">
                <li><a href="#" className="hover:text-white transition-colors">About</a></li>
                <li><a href="#partners" className="hover:text-white transition-colors">Partners</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Careers</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Contact</a></li>
              </ul>
            </div>
            <div>
              <h4 className="text-white font-semibold mb-4">Legal</h4>
              <ul className="space-y-2 text-sm">
                <li><a href="#" className="hover:text-white transition-colors">Privacy Policy</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Terms of Service</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Cookie Policy</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Disclaimers</a></li>
              </ul>
            </div>
          </div>
          
          {/* Performance Disclaimers */}
          <div className="border-t border-gray-800 pt-8">
            <div className="bg-gray-800 rounded-lg p-6 mb-6">
              <h4 className="text-white font-semibold mb-3">⚠️ Important Performance Disclaimers</h4>
              <div className="text-xs text-gray-400 space-y-2">
                <p>
                  <strong>Results Not Guaranteed:</strong> The performance metrics and case studies shown (including "+23% MRR," "-34% churn," "+156% ROI") 
                  represent specific customer results under particular market conditions. Individual results will vary based on market factors, 
                  implementation quality, business model, and external economic conditions.
                </p>
                <p>
                  <strong>AI Agent Performance:</strong> AI agent effectiveness depends on data quality, market conditions, proper configuration, 
                  and ongoing optimization. Past performance does not guarantee future results. All AI systems require human oversight and may 
                  experience periods of reduced effectiveness.
                </p>
                <p>
                  <strong>Financial Risk:</strong> Venture building and AI agent deployment involve inherent financial risks. Users may experience 
                  losses, reduced performance, or technical difficulties. STOCKON is a tool to assist decision-making, not a guarantee of business success.
                </p>
                <p>
                  <strong>Market Dependencies:</strong> All performance metrics are subject to market conditions, competitive factors, 
                  regulatory changes, and technological developments beyond STOCKON's control.
                </p>
              </div>
            </div>
            
            <div className="text-center text-sm text-gray-400">
              <p>&copy; 2025 STOCKON Platform. All rights reserved. 
                STOCKON is a portfolio management tool and does not provide investment advice. 
                Consult qualified professionals before making business decisions.
              </p>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}