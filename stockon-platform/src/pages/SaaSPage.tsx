import { Link } from 'react-router-dom';
import { CheckCircle, ArrowLeft } from 'lucide-react';
import Layout from '../components/shared/Layout';

const SaaSPage = () => {
  const scrollToSection = (sectionId: string) => {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <Layout>
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-green-50 via-white to-emerald-50 py-20 md:py-32 overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-green-100 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-pulse"></div>
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          {/* Breadcrumb */}
          <div className="mb-8">
            <Link to="/" className="text-sm text-gray-600 hover:text-green-600 flex items-center">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to all solutions
            </Link>
          </div>
          
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <div className="inline-flex items-center bg-green-100 text-green-800 px-4 py-2 rounded-full text-sm font-semibold mb-6">
                <span className="mr-2">💰</span>
                For SaaS Founders & Revenue Teams
              </div>
              
              <h1 className="text-4xl md:text-6xl font-bold text-gray-900 mb-6 leading-tight">
                Stop Leaving <span className="bg-gradient-to-r from-green-500 to-emerald-600 bg-clip-text text-transparent">$47,000+</span> on the Table with Flat Pricing
              </h1>
              
              <p className="text-xl text-gray-600 mb-8">
                STOCKON's AI-powered pricing engine helps SaaS companies increase MRR by an average of 23% without changing their product—just by optimizing what they charge.
              </p>
              
              <div className="flex flex-col sm:flex-row gap-4 mb-8">
                <button className="bg-gradient-to-r from-green-500 to-emerald-600 text-white px-8 py-4 rounded-lg font-bold text-lg hover:shadow-xl transition">
                  Start Free 14-Day Trial
                </button>
                <button 
                  onClick={() => scrollToSection('tools')}
                  className="border-2 border-green-500 text-green-600 px-8 py-4 rounded-lg font-bold text-lg hover:bg-green-50 transition"
                >
                  Calculate My Pricing Gap →
                </button>
              </div>
              
              {/* Trust indicators */}
              <div className="flex flex-wrap gap-6 text-sm text-gray-600">
                <div className="flex items-center">
                  <CheckCircle className="w-5 h-5 text-green-500 mr-2" />
                  2,400+ SaaS Companies
                </div>
                <div className="flex items-center">
                  <CheckCircle className="w-5 h-5 text-green-500 mr-2" />
                  23% Avg MRR Increase
                </div>
                <div className="flex items-center">
                  <CheckCircle className="w-5 h-5 text-green-500 mr-2" />
                  No Credit Card Required
                </div>
              </div>
            </div>
            
            {/* Hero Visual */}
            <div className="relative">
              <div className="bg-white rounded-2xl shadow-2xl p-6 border-4 border-green-500">
                <div className="text-center mb-4">
                  <h3 className="text-lg font-bold text-gray-900">Live Pricing Dashboard</h3>
                  <p className="text-sm text-gray-600">Real-time optimization in action</p>
                </div>
                
                <div className="space-y-4">
                  <div className="bg-gradient-to-r from-green-100 to-emerald-100 p-4 rounded-lg">
                    <div className="flex justify-between items-center">
                      <div>
                        <div className="text-sm font-medium text-green-800">Current MRR</div>
                        <div className="text-2xl font-bold text-green-900">$127,400</div>
                      </div>
                      <div className="text-green-600">
                        <svg className="w-8 h-8" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M3.293 9.707a1 1 0 010-1.414l6-6a1 1 0 011.414 0l6 6a1 1 0 01-1.414 1.414L11 5.414V17a1 1 0 11-2 0V5.414L4.707 9.707a1 1 0 01-1.414 0z" clipRule="evenodd"></path>
                        </svg>
                      </div>
                    </div>
                    <div className="text-xs text-green-700 mt-1">+23% projected increase</div>
                  </div>
                  
                  <div className="bg-blue-100 border-l-4 border-blue-500 p-4 rounded">
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="text-xs text-blue-700">Segment A (Startups)</div>
                        <div className="text-2xl font-bold text-blue-900">$99/mo</div>
                      </div>
                      <div className="text-gray-400">→</div>
                      <div>
                        <div className="text-xs text-blue-700">Segment B (Enterprise)</div>
                        <div className="text-2xl font-bold text-blue-900">$299/mo</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Tools Section */}
      <section id="tools" className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              8 AI-Powered Pricing Tools for SaaS Growth
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Every tool is designed specifically for SaaS business models and revenue optimization.
            </p>
          </div>
          
          <div className="space-y-16">
            {/* Tool 1: Revenue Optimization Engine */}
            <div className="bg-gradient-to-r from-green-50 to-white rounded-2xl p-8 card-hover border-2 border-green-100">
              <div className="grid md:grid-cols-2 gap-8 items-center">
                <div>
                  <div className="flex items-center mb-4">
                    <div className="text-4xl mr-4">🎯</div>
                    <h3 className="text-2xl font-bold text-gray-900">Revenue Optimization Engine</h3>
                  </div>
                  <p className="text-gray-700 mb-4">
                    AI analyzes your customer data, market positioning, and competitor pricing to identify exactly where you're leaving money on the table.
                  </p>
                  
                  <div className="bg-white rounded-lg p-4 mb-4">
                    <div className="font-semibold text-sm text-gray-900 mb-2">Pro Tip:</div>
                    <p className="text-sm text-gray-600">
                      The biggest revenue leaks usually come from: 1) Underpricing enterprise customers 2) Missing annual prepay incentives 3) No usage-based tiers
                    </p>
                  </div>
                  
                  <div className="grid grid-cols-3 gap-4">
                    <div className="bg-gray-100 rounded-lg p-3 text-center">
                      <div className="text-xs text-gray-600 mb-1">Revenue Gap</div>
                      <div className="text-2xl font-bold text-gray-900">$47K</div>
                      <div className="text-xs text-gray-600">per month</div>
                    </div>
                    <div className="bg-green-100 rounded-lg p-3 text-center border-2 border-green-500">
                      <div className="text-xs text-green-700 mb-1">Potential Gain</div>
                      <div className="text-2xl font-bold text-green-800">23%</div>
                      <div className="text-xs text-green-700">MRR increase</div>
                    </div>
                    <div className="bg-blue-100 rounded-lg p-3 text-center">
                      <div className="text-xs text-blue-700 mb-1">Payback Time</div>
                      <div className="text-2xl font-bold text-blue-800">14</div>
                      <div className="text-xs text-blue-700">days</div>
                    </div>
                  </div>
                </div>
                
                <div className="bg-white rounded-xl p-6 shadow-lg">
                  <div className="text-center mb-4">
                    <h4 className="text-lg font-bold text-gray-900">Revenue Recovery Plan</h4>
                  </div>
                  
                  <div className="space-y-3">
                    <div className="flex items-center justify-between p-3 bg-red-50 rounded-lg border-l-4 border-red-500">
                      <span className="text-sm text-red-700">Enterprise underpricing</span>
                      <span className="text-sm font-bold text-red-800">-$18,400/mo</span>
                    </div>
                    <div className="flex items-center justify-between p-3 bg-yellow-50 rounded-lg border-l-4 border-yellow-500">
                      <span className="text-sm text-yellow-700">Missing annual discounts</span>
                      <span className="text-sm font-bold text-yellow-800">-$12,200/mo</span>
                    </div>
                    <div className="flex items-center justify-between p-3 bg-orange-50 rounded-lg border-l-4 border-orange-500">
                      <span className="text-sm text-orange-700">No usage tiers</span>
                      <span className="text-sm font-bold text-orange-800">-$16,800/mo</span>
                    </div>
                    <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg border-l-4 border-green-500">
                      <span className="text-sm text-green-700">Implementation cost</span>
                      <span className="text-sm font-bold text-green-800">-$3,200/mo</span>
                    </div>
                  </div>
                  
                  <div className="mt-4 pt-4 border-t border-gray-200">
                    <div className="flex justify-between items-center">
                      <span className="font-bold text-gray-900">Net Monthly Gain:</span>
                      <span className="text-2xl font-bold text-green-600">+$43,200</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Tool 2: Dynamic Pricing Engine */}
            <div className="bg-gradient-to-r from-blue-50 to-white rounded-2xl p-8 card-hover border-2 border-blue-100">
              <div className="grid md:grid-cols-2 gap-8 items-center">
                <div className="order-2 md:order-1">
                  <div className="bg-white rounded-xl p-6 shadow-lg">
                    <div className="text-xs text-gray-500 mb-3">Live Pricing Rules:</div>
                    <div className="space-y-2 text-sm">
                      <div className="flex items-center justify-between p-2 bg-green-50 rounded">
                        <span>✓ Annual discount: 20% off</span>
                        <span className="text-xs bg-green-200 px-2 py-1 rounded">Active</span>
                      </div>
                      <div className="flex items-center justify-between p-2 bg-green-50 rounded">
                        <span>✓ Enterprise tier: Custom pricing</span>
                        <span className="text-xs bg-green-200 px-2 py-1 rounded">Active</span>
                      </div>
                      <div className="flex items-center justify-between p-2 bg-green-50 rounded">
                        <span>✓ Startup discount: -30%</span>
                        <span className="text-xs bg-green-200 px-2 py-1 rounded">Active</span>
                      </div>
                    </div>
                  </div>
                </div>
                
                <div className="order-1 md:order-2">
                  <div className="flex items-center mb-4">
                    <div className="text-4xl mr-4">⚡</div>
                    <h3 className="text-2xl font-bold text-gray-900">Dynamic Pricing Engine</h3>
                  </div>
                  <p className="text-gray-700 mb-4">
                    Automatically adjusts prices based on customer segment, usage patterns, and market conditions. No manual updates needed.
                  </p>
                  
                  <div className="bg-white rounded-lg p-4 mb-4">
                    <div className="font-semibold text-sm text-gray-900 mb-2">Pro Tip:</div>
                    <p className="text-sm text-gray-600">
                      Dynamic pricing works best when you have 3+ customer segments. Start simple and add complexity as you learn.
                    </p>
                  </div>
                  
                  <div className="bg-blue-100 border-l-4 border-blue-500 p-4 rounded">
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="text-xs text-blue-700">Segment A (Startups)</div>
                        <div className="text-2xl font-bold text-blue-900">$99/mo</div>
                      </div>
                      <div className="text-gray-400">→</div>
                      <div>
                        <div className="text-xs text-blue-700">Segment B (Enterprise)</div>
                        <div className="text-2xl font-bold text-blue-900">$299/mo</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Tool 3: A/B Testing Engine */}
            <div className="bg-gradient-to-r from-purple-50 to-white rounded-2xl p-8 card-hover border-2 border-purple-100">
              <div className="grid md:grid-cols-2 gap-8 items-center">
                <div>
                  <div className="flex items-center mb-4">
                    <div className="text-4xl mr-4">🧪</div>
                    <h3 className="text-2xl font-bold text-gray-900">A/B Testing Engine</h3>
                  </div>
                  <p className="text-gray-700 mb-4">
                    Runs statistically significant pricing experiments so you know exactly which price point converts best.
                  </p>
                  
                  <div className="bg-white rounded-lg p-4 mb-4">
                    <div className="font-semibold text-sm text-gray-900 mb-2">Pro Tip:</div>
                    <p className="text-sm text-gray-600">
                      Most pricing pages need 200-500 visitors per variant. Our engine tells you exactly when you have enough data to make a decision.
                    </p>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-gray-100 rounded-lg p-3 text-center">
                      <div className="text-xs text-gray-600 mb-1">Variant A: $79</div>
                      <div className="text-2xl font-bold text-gray-900">12.3%</div>
                      <div className="text-xs text-gray-600">Conversion</div>
                    </div>
                    <div className="bg-green-100 rounded-lg p-3 text-center border-2 border-green-500">
                      <div className="text-xs text-green-700 mb-1">Variant B: $99 ✓</div>
                      <div className="text-2xl font-bold text-green-800">14.7%</div>
                      <div className="text-xs text-green-700">Conversion</div>
                    </div>
                  </div>
                </div>
                
                <div className="bg-white rounded-xl p-6 shadow-lg">
                  <div className="mb-4">
                    <div className="flex justify-between mb-2">
                      <span className="text-sm font-medium">Test Progress:</span>
                      <span className="text-sm font-bold text-green-600">87% complete</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-3">
                      <div className="bg-gradient-to-r from-green-500 to-green-600 h-3 rounded-full" style={{ width: '87%' }}></div>
                    </div>
                  </div>
                  
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Visitors tested:</span>
                      <span className="font-semibold">876 / 1,000</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Statistical significance:</span>
                      <span className="font-semibold text-green-600">96%</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Winner:</span>
                      <span className="font-semibold text-green-600">$99 variant (+19% conv.)</span>
                    </div>
                  </div>
                  
                  <button className="mt-4 w-full bg-green-600 text-white py-2 rounded-lg font-semibold hover:bg-green-700 transition">
                    Declare Winner
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-green-500 to-emerald-600">
        <div className="max-w-4xl mx-auto text-center px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">
            Ready to Increase Your SaaS MRR by 23%?
          </h2>
          <p className="text-xl text-green-100 mb-8">
            Join 2,400+ SaaS companies already using STOCKON to optimize their pricing and maximize revenue.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button className="bg-white text-green-600 px-8 py-4 rounded-lg font-semibold text-lg hover:bg-gray-100 transition">
              Start Free 14-Day Trial
            </button>
            <Link 
              to="/investment"
              className="border-2 border-white text-white px-8 py-4 rounded-lg font-semibold text-lg hover:bg-green-600 transition"
            >
              Explore Investment Tools →
            </Link>
          </div>
        </div>
      </section>
    </Layout>
  );
};

export default SaaSPage;