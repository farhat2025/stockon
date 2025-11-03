import { Link } from 'react-router-dom';
import { CheckCircle, ArrowLeft, DollarSign, TrendingUp } from 'lucide-react';
import Layout from '../components/shared/Layout';

const WhiteLabelPage = () => {
  const scrollToSection = (sectionId: string) => {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <Layout>
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-purple-50 via-white to-pink-50 py-20 md:py-32 overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-purple-100 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-pulse"></div>
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-pink-100 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-pulse" style={{ animationDelay: '1s' }}></div>
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          {/* Breadcrumb */}
          <div className="mb-8">
            <Link to="/" className="text-sm text-gray-600 hover:text-purple-600 flex items-center">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to all solutions
            </Link>
          </div>
          
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <div className="inline-flex items-center bg-purple-100 text-purple-800 px-4 py-2 rounded-full text-sm font-semibold mb-6">
                <span className="mr-2">🔧</span>
                For Agencies, Consultants & Entrepreneurs
              </div>
              
              <h1 className="text-4xl md:text-6xl font-bold text-gray-900 mb-6 leading-tight">
                Launch Your Own <span className="bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">AI Product in 48 Hours</span><br />
                <span className="text-3xl md:text-4xl">(Without Writing Code)</span>
              </h1>
              
              <p className="text-xl text-gray-600 mb-8">
                Turn STOCKON's 23 AI tools into a white-labeled product you can sell to clients—while earning 30% recurring commissions on every referral.
              </p>
              
              <div className="flex flex-col sm:flex-row gap-4 mb-8">
                <button className="bg-gradient-to-r from-purple-600 to-pink-600 text-white px-8 py-4 rounded-lg font-bold text-lg hover:shadow-xl transition">
                  Start Building Free
                </button>
                <button 
                  onClick={() => scrollToSection('white-label')}
                  className="border-2 border-purple-600 text-purple-600 px-8 py-4 rounded-lg font-bold text-lg hover:bg-purple-50 transition"
                >
                  See White-Label Demo →
                </button>
              </div>
              
              {/* Trust indicators */}
              <div className="flex flex-wrap gap-6 text-sm text-gray-600">
                <div className="flex items-center">
                  <CheckCircle className="w-5 h-5 text-purple-500 mr-2" />
                  1,200+ Partners Earning
                </div>
                <div className="flex items-center">
                  <CheckCircle className="w-5 h-5 text-purple-500 mr-2" />
                  48-Hour Setup
                </div>
                <div className="flex items-center">
                  <CheckCircle className="w-5 h-5 text-purple-500 mr-2" />
                  30% Recurring Commissions
                </div>
              </div>
            </div>
            
            {/* Hero Visual */}
            <div className="relative">
              <div className="bg-white rounded-2xl shadow-2xl p-6 border-4 border-purple-500">
                <div className="text-center mb-4">
                  <h3 className="text-lg font-bold text-gray-900">Partner Dashboard</h3>
                  <p className="text-sm text-gray-600">Track earnings in real-time</p>
                </div>
                
                <div className="space-y-4">
                  <div className="bg-gradient-to-r from-purple-100 to-pink-100 p-4 rounded-lg">
                    <div className="flex justify-between items-center">
                      <div>
                        <div className="text-sm font-medium text-purple-800">Monthly Earnings</div>
                        <div className="text-2xl font-bold text-purple-900">$4,280</div>
                      </div>
                      <TrendingUp className="w-8 h-8 text-purple-600" />
                    </div>
                    <div className="text-xs text-purple-700 mt-1">+23% vs last month</div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-3">
                    <div className="bg-green-100 p-3 rounded-lg border-l-4 border-green-500">
                      <div className="text-xs text-green-700 mb-1">White-Label</div>
                      <div className="font-bold text-green-800">$2,100</div>
                      <div className="text-xs text-green-600">15 clients</div>
                    </div>
                    <div className="bg-blue-100 p-3 rounded-lg border-l-4 border-blue-500">
                      <div className="text-xs text-blue-700 mb-1">Affiliates</div>
                      <div className="font-bold text-blue-800">$2,180</div>
                      <div className="text-xs text-blue-600">28 referrals</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Two Revenue Paths */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Two Ways to Make Money with STOCKON
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Choose your path or use both for maximum earnings potential.
            </p>
          </div>
          
          <div className="grid lg:grid-cols-2 gap-8">
            {/* Path 1: White-Label */}
            <div className="bg-gradient-to-br from-purple-50 to-white rounded-2xl p-8 border-2 border-purple-200">
              <div className="text-center mb-6">
                <div className="text-6xl mb-4">🏷️</div>
                <h3 className="text-2xl font-bold text-gray-900 mb-2">PATH 1: WHITE-LABEL PRODUCTS</h3>
                <p className="text-gray-600 font-medium">Build your own AI product with your branding</p>
              </div>
              
              <div className="space-y-4 mb-6">
                <div className="flex items-start">
                  <div className="flex-shrink-0 w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center text-purple-700 font-bold mr-3">1</div>
                  <div>
                    <div className="font-semibold text-gray-900">Choose Your Tools</div>
                    <div className="text-sm text-gray-600">Select from our 23 AI tools to package</div>
                  </div>
                </div>
                
                <div className="flex items-start">
                  <div className="flex-shrink-0 w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center text-purple-700 font-bold mr-3">2</div>
                  <div>
                    <div className="font-semibold text-gray-900">Customize Branding</div>
                    <div className="text-sm text-gray-600">Add your logo, colors, and domain</div>
                  </div>
                </div>
                
                <div className="flex items-start">
                  <div className="flex-shrink-0 w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center text-purple-700 font-bold mr-3">3</div>
                  <div>
                    <div className="font-semibold text-gray-900">Set Your Pricing</div>
                    <div className="text-sm text-gray-600">Charge clients whatever you want</div>
                  </div>
                </div>
                
                <div className="flex items-start">
                  <div className="flex-shrink-0 w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center text-purple-700 font-bold mr-3">4</div>
                  <div>
                    <div className="font-semibold text-gray-900">Launch & Earn</div>
                    <div className="text-sm text-gray-600">We handle hosting, support, updates</div>
                  </div>
                </div>
              </div>
              
              <div className="bg-white rounded-lg p-4 mb-6">
                <div className="font-semibold text-gray-900 mb-2">Revenue Example:</div>
                <div className="text-sm space-y-1 text-gray-700">
                  <div>You create a "PricingAI" product and sell it to 20 clients</div>
                  <div className="flex justify-between mt-2">
                    <span>Your price per client:</span>
                    <span className="font-mono">$200/month</span>
                  </div>
                  <div className="flex justify-between border-t border-gray-200 pt-2 mt-2">
                    <span className="font-bold">Monthly income:</span>
                    <span className="font-bold text-purple-600 text-xl">$4,000/month</span>
                  </div>
                  <div className="text-center mt-2 pt-2 border-t border-gray-200">
                    <div>That's <strong className="text-purple-700">$48,000/year</strong> recurring revenue</div>
                    <div className="text-xs text-gray-600 mt-1">Cost to you: Just $29/month per product</div>
                  </div>
                </div>
              </div>
              
              <button className="w-full bg-gradient-to-r from-purple-600 to-pink-600 text-white py-4 rounded-lg font-bold text-lg">
                Start White-Label Program →
              </button>
            </div>
            
            {/* Path 2: Partner Program */}
            <div className="bg-gradient-to-br from-yellow-50 to-white rounded-2xl p-8 border-2 border-yellow-200">
              <div className="text-center mb-6">
                <div className="text-6xl mb-4">💰</div>
                <h3 className="text-2xl font-bold text-gray-900 mb-2">PATH 2: PARTNER PROGRAM (FREE)</h3>
                <p className="text-gray-600 font-medium">Get 30% recurring commissions for every referral</p>
              </div>
              
              <div className="space-y-4 mb-6">
                <div className="flex items-start">
                  <div className="flex-shrink-0 w-8 h-8 bg-yellow-100 rounded-full flex items-center justify-center text-yellow-700 font-bold mr-3">1</div>
                  <div>
                    <div className="font-semibold text-gray-900">Sign Up</div>
                    <div className="text-sm text-gray-600">Get your unique link in 60 seconds</div>
                  </div>
                </div>
                
                <div className="flex items-start">
                  <div className="flex-shrink-0 w-8 h-8 bg-yellow-100 rounded-full flex items-center justify-center text-yellow-700 font-bold mr-3">2</div>
                  <div>
                    <div className="font-semibold text-gray-900">Share</div>
                    <div className="text-sm text-gray-600">Use our pre-made emails, social posts, ads</div>
                  </div>
                </div>
                
                <div className="flex items-start">
                  <div className="flex-shrink-0 w-8 h-8 bg-yellow-100 rounded-full flex items-center justify-center text-yellow-700 font-bold mr-3">3</div>
                  <div>
                    <div className="font-semibold text-gray-900">Earn</div>
                    <div className="text-sm text-gray-600">Get 30% every time your referrals pay</div>
                  </div>
                </div>
                
                <div className="flex items-start">
                  <div className="flex-shrink-0 w-8 h-8 bg-yellow-100 rounded-full flex items-center justify-center text-yellow-700 font-bold mr-3">4</div>
                  <div>
                    <div className="font-semibold text-gray-900">Scale</div>
                    <div className="text-sm text-gray-600">No limit on commissions. Lifetime attribution.</div>
                  </div>
                </div>
              </div>
              
              <div className="bg-yellow-50 rounded-lg p-4 mb-6">
                <div className="font-semibold text-gray-900 mb-2">Commission Example:</div>
                <div className="text-sm space-y-1 text-gray-700">
                  <div>You refer 50 customers to STOCKON Professional ($197/mo)</div>
                  <div className="flex justify-between mt-2">
                    <span>Your commission:</span>
                    <span className="font-mono">50 × $197 × 30%</span>
                  </div>
                  <div className="flex justify-between border-t border-yellow-200 pt-2 mt-2">
                    <span className="font-bold">Monthly income:</span>
                    <span className="font-bold text-green-600 text-xl">$2,955/month</span>
                  </div>
                  <div className="text-center mt-2 pt-2 border-t border-yellow-200">
                    <div>That's <strong className="text-yellow-700">$35,460/year</strong> in passive income</div>
                    <div className="text-xs text-gray-600 mt-1">And it compounds as you refer more people</div>
                  </div>
                </div>
              </div>
              
              <button className="w-full bg-gradient-to-r from-yellow-500 to-orange-500 text-white py-4 rounded-lg font-bold text-lg">
                Become a Partner (Free) →
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Hybrid Model */}
      <section id="white-label" className="py-20 bg-gradient-to-br from-purple-600 to-pink-600">
        <div className="max-w-4xl mx-auto text-center px-4 sm:px-6 lg:px-8">
          <div className="inline-flex items-center bg-yellow-400 text-gray-900 px-4 py-2 rounded-full text-sm font-bold mb-6">
            ⭐ RECOMMENDED: HYBRID MODEL
          </div>
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">
            Do Both. Make More.
          </h2>
          <p className="text-xl text-purple-100 mb-8">
            White-label for premium clients, use partner link for everyone else
          </p>
          
          <div className="grid md:grid-cols-2 gap-8">
            <div className="bg-white/10 backdrop-blur rounded-lg p-6">
              <h4 className="font-bold mb-3 text-xl text-white">Strategy:</h4>
              <ul className="space-y-2 text-sm text-purple-100">
                <li className="flex items-start">
                  <span className="mr-2">•</span>
                  <span><strong className="text-white">White-label</strong> for your top 10-20 clients who want your branding</span>
                </li>
                <li className="flex items-start">
                  <span className="mr-2">•</span>
                  <span><strong className="text-white">Partner referrals</strong> for everyone else (blog readers, newsletter subscribers, social followers)</span>
                </li>
              </ul>
            </div>
            
            <div className="bg-white/10 backdrop-blur rounded-lg p-6">
              <h4 className="font-bold mb-3 text-xl text-white">Example Revenue:</h4>
              <div className="space-y-2 text-sm font-mono text-purple-100">
                <div className="flex justify-between">
                  <span>15 white-label clients × $200:</span>
                  <span className="text-yellow-400">$3,000/mo</span>
                </div>
                <div className="flex justify-between">
                  <span>50 affiliate referrals × $59 × 30%:</span>
                  <span className="text-yellow-400">$885/mo</span>
                </div>
                <div className="border-t border-white/20 pt-2 mt-2">
                  <div className="flex justify-between text-lg font-bold">
                    <span className="text-white">Total Monthly Income:</span>
                    <span className="text-yellow-400">$3,885/mo</span>
                  </div>
                  <div className="text-center mt-2 text-purple-100">
                    That's <strong className="text-yellow-400">$46,620/year</strong> recurring
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="partner-program" className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Why 1,200+ Partners Choose STOCKON
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Everything you need to build a successful AI product business.
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            <div className="bg-white p-8 rounded-xl hover:shadow-lg hover:-translate-y-1 transition-all duration-300 border border-gray-200">
              <div className="text-4xl mb-4">🚀</div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">48-Hour Setup</h3>
              <p className="text-gray-600 mb-4">From sign-up to selling your first product in less than 2 days</p>
              <div className="text-sm text-purple-600 font-medium">No technical skills required</div>
            </div>

            <div className="bg-white p-8 rounded-xl hover:shadow-lg hover:-translate-y-1 transition-all duration-300 border border-gray-200">
              <div className="text-4xl mb-4">🎨</div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">Full Customization</h3>
              <p className="text-gray-600 mb-4">Your logo, your colors, your domain, your pricing</p>
              <div className="text-sm text-purple-600 font-medium">Complete white-label control</div>
            </div>

            <div className="bg-white p-8 rounded-xl hover:shadow-lg hover:-translate-y-1 transition-all duration-300 border border-gray-200">
              <div className="text-4xl mb-4">📞</div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">We Handle Support</h3>
              <p className="text-gray-600 mb-4">Your clients contact you, you contact us—we handle everything</p>
              <div className="text-sm text-purple-600 font-medium">Focus on sales, not support</div>
            </div>

            <div className="bg-white p-8 rounded-xl hover:shadow-lg hover:-translate-y-1 transition-all duration-300 border border-gray-200">
              <div className="text-4xl mb-4">🔄</div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">Lifetime Attribution</h3>
              <p className="text-gray-600 mb-4">Earn commissions forever—no cookie expiration or disputes</p>
              <div className="text-sm text-purple-600 font-medium">True passive income</div>
            </div>

            <div className="bg-white p-8 rounded-xl hover:shadow-lg hover:-translate-y-1 transition-all duration-300 border border-gray-200">
              <div className="text-4xl mb-4">📊</div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">Real-Time Dashboard</h3>
              <p className="text-gray-600 mb-4">Track earnings, referrals, and performance in real-time</p>
              <div className="text-sm text-purple-600 font-medium">Complete transparency</div>
            </div>

            <div className="bg-white p-8 rounded-xl hover:shadow-lg hover:-translate-y-1 transition-all duration-300 border border-gray-200">
              <div className="text-4xl mb-4">🎯</div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">Marketing Materials</h3>
              <p className="text-gray-600 mb-4">Pre-made emails, social posts, ads, and landing pages</p>
              <div className="text-sm text-purple-600 font-medium">Everything you need to promote</div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-purple-600 to-pink-600">
        <div className="max-w-4xl mx-auto text-center px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">
            Ready to Build Your AI Product Empire?
          </h2>
          <p className="text-xl text-purple-100 mb-8">
            Join 1,200+ partners already earning with STOCKON's white-label and affiliate programs.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button className="bg-white text-purple-600 px-8 py-4 rounded-lg font-semibold text-lg hover:bg-gray-100 transition">
              Start Building Free
            </button>
            <Link 
              to="/investment"
              className="border-2 border-white text-white px-8 py-4 rounded-lg font-semibold text-lg hover:bg-purple-600 transition"
            >
              Explore All Solutions →
            </Link>
          </div>
        </div>
      </section>
    </Layout>
  );
};

export default WhiteLabelPage;