import React, { useState } from 'react';
import { Search, Star, TrendingUp, Users, Eye, Heart, MessageCircle, Share2, DollarSign, Target, Calendar, CheckCircle } from 'lucide-react';

interface Influencer {
  id: string;
  name: string;
  handle: string;
  platform: 'Instagram' | 'TikTok' | 'YouTube' | 'Twitter' | 'LinkedIn';
  followers: number;
  engagement: number;
  reach: number;
  category: string;
  rate: number;
  performance: {
    views: number;
    likes: number;
    comments: number;
    shares: number;
    conversions: number;
  };
  location: string;
  verified: boolean;
  avatar: string;
}

interface Campaign {
  id: string;
  name: string;
  status: 'active' | 'pending' | 'completed' | 'draft';
  budget: number;
  spent: number;
  startDate: string;
  endDate: string;
  influencers: number;
  reach: number;
  impressions: number;
  engagement: number;
  conversions: number;
  roi: number;
}

const InfluencerNetwork: React.FC = () => {
  const [activeTab, setActiveTab] = useState('directory');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedPlatform, setSelectedPlatform] = useState('all');
  const [selectedInfluencer, setSelectedInfluencer] = useState<Influencer | null>(null);

  const [influencers] = useState<Influencer[]>([
    {
      id: '1',
      name: 'Alex Chen',
      handle: '@alexchen_ai',
      platform: 'Twitter',
      followers: 245000,
      engagement: 8.5,
      reach: 1800000,
      category: 'AI & Tech',
      rate: 2500,
      performance: {
        views: 45000,
        likes: 3200,
        comments: 450,
        shares: 280,
        conversions: 180
      },
      location: 'San Francisco, CA',
      verified: true,
      avatar: '🧑‍💻'
    },
    {
      id: '2',
      name: 'Sarah Marketing',
      handle: '@sarahmarketing',
      platform: 'LinkedIn',
      followers: 180000,
      engagement: 12.3,
      reach: 950000,
      category: 'Marketing',
      rate: 1800,
      performance: {
        views: 32000,
        likes: 2800,
        comments: 320,
        shares: 150,
        conversions: 120
      },
      location: 'New York, NY',
      verified: true,
      avatar: '👩‍💼'
    },
    {
      id: '3',
      name: 'TechMike',
      handle: '@techmike',
      platform: 'YouTube',
      followers: 420000,
      engagement: 15.7,
      reach: 3200000,
      category: 'Technology',
      rate: 3500,
      performance: {
        views: 89000,
        likes: 8500,
        comments: 920,
        shares: 1200,
        conversions: 450
      },
      location: 'Austin, TX',
      verified: true,
      avatar: '👨‍💻'
    },
    {
      id: '4',
      name: 'DataViz Emma',
      handle: '@datavizemma',
      platform: 'Instagram',
      followers: 156000,
      engagement: 9.8,
      reach: 680000,
      category: 'Data Science',
      rate: 1500,
      performance: {
        views: 28000,
        likes: 2400,
        comments: 280,
        shares: 190,
        conversions: 95
      },
      location: 'Seattle, WA',
      verified: true,
      avatar: '👩‍🔬'
    },
    {
      id: '5',
      name: 'StartupSam',
      handle: '@startupsam',
      platform: 'TikTok',
      followers: 890000,
      engagement: 18.2,
      reach: 4500000,
      category: 'Entrepreneurship',
      rate: 4200,
      performance: {
        views: 125000,
        likes: 15000,
        comments: 1800,
        shares: 2800,
        conversions: 680
      },
      location: 'Miami, FL',
      verified: true,
      avatar: '🚀'
    },
    {
      id: '6',
      name: 'CryptoCathy',
      handle: '@cryptocathy',
      platform: 'Twitter',
      followers: 320000,
      engagement: 11.4,
      reach: 2100000,
      category: 'Finance',
      rate: 2800,
      performance: {
        views: 67000,
        likes: 5200,
        comments: 680,
        shares: 450,
        conversions: 320
      },
      location: 'Los Angeles, CA',
      verified: true,
      avatar: '💎'
    }
  ]);

  const [campaigns] = useState<Campaign[]>([
    {
      id: '1',
      name: 'AI Agent Launch Campaign',
      status: 'active',
      budget: 15000,
      spent: 8750,
      startDate: '2025-10-15',
      endDate: '2025-11-15',
      influencers: 8,
      reach: 2200000,
      impressions: 8900000,
      engagement: 6.8,
      conversions: 145,
      roi: 187
    },
    {
      id: '2',
      name: 'Venture Builder Promotion',
      status: 'completed',
      budget: 25000,
      spent: 24300,
      startDate: '2025-09-01',
      endDate: '2025-10-01',
      influencers: 12,
      reach: 5400000,
      impressions: 15600000,
      engagement: 8.2,
      conversions: 380,
      roi: 245
    },
    {
      id: '3',
      name: 'Team Collaboration Feature',
      status: 'pending',
      budget: 12000,
      spent: 0,
      startDate: '2025-11-01',
      endDate: '2025-12-01',
      influencers: 6,
      reach: 1800000,
      impressions: 6500000,
      engagement: 0,
      conversions: 0,
      roi: 0
    }
  ]);

  const filteredInfluencers = influencers.filter(influencer => {
    const matchesSearch = influencer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         influencer.handle.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         influencer.category.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesPlatform = selectedPlatform === 'all' || influencer.platform === selectedPlatform;
    return matchesSearch && matchesPlatform;
  });

  const handlePartnerWithInfluencer = (influencer: Influencer) => {
    alert(`Partnership request sent to ${influencer.name}! We'll notify you when they respond.`);
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Influencer Network</h1>
          <p className="text-gray-600 mt-2">Connect with top influencers to promote your AI agents and platform</p>
        </div>
        <div className="flex items-center space-x-4">
          <div className="flex items-center px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm font-medium">
            <Users className="w-4 h-4 mr-1" />
            1,250+ Influencers
          </div>
          <div className="flex items-center px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-medium">
            <TrendingUp className="w-4 h-4 mr-1" />
            $2.8M ROI Generated
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-lg">
        <div className="border-b border-gray-200">
          <nav className="flex -mb-px">
            {[
              { id: 'directory', label: 'Influencer Directory', icon: Users },
              { id: 'campaigns', label: 'Campaign Management', icon: Target },
              { id: 'analytics', label: 'Performance Analytics', icon: TrendingUp },
              { id: 'partnerships', label: 'Partnership Opportunities', icon: Star }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-6 py-4 text-sm font-medium border-b-2 transition-colors ${
                  activeTab === tab.id
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </nav>
        </div>

        <div className="p-6">
          {/* Influencer Directory */}
          {activeTab === 'directory' && (
            <div className="space-y-6">
              <div className="flex items-center space-x-4">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <input
                    type="text"
                    placeholder="Search influencers by name, handle, or category..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10 w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <select
                  value={selectedPlatform}
                  onChange={(e) => setSelectedPlatform(e.target.value)}
                  className="px-3 py-2 border border-gray-300 rounded-md"
                >
                  <option value="all">All Platforms</option>
                  <option value="Instagram">Instagram</option>
                  <option value="TikTok">TikTok</option>
                  <option value="YouTube">YouTube</option>
                  <option value="Twitter">Twitter</option>
                  <option value="LinkedIn">LinkedIn</option>
                </select>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredInfluencers.map((influencer) => (
                  <div key={influencer.id} className="bg-white border border-gray-200 rounded-lg p-6 hover:shadow-lg transition-shadow cursor-pointer">
                    <div className="flex items-center space-x-3 mb-4">
                      <div className="text-2xl">{influencer.avatar}</div>
                      <div className="flex-1">
                        <div className="flex items-center space-x-2">
                          <h3 className="font-semibold">{influencer.name}</h3>
                          {influencer.verified && (
                            <div className="px-2 py-1 bg-blue-100 text-blue-700 text-xs rounded-full">
                              ✓ Verified
                            </div>
                          )}
                        </div>
                        <p className="text-sm text-gray-500">{influencer.handle}</p>
                        <div className="flex items-center space-x-2 mt-1">
                          <span className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded-full">
                            {influencer.platform}
                          </span>
                          <span className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded-full">
                            {influencer.category}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4 text-sm mb-4">
                      <div>
                        <div className="flex items-center text-gray-500 mb-1">
                          <Users className="w-4 h-4 mr-1" />
                          Followers
                        </div>
                        <div className="font-semibold">{influencer.followers.toLocaleString()}</div>
                      </div>
                      <div>
                        <div className="flex items-center text-gray-500 mb-1">
                          <TrendingUp className="w-4 h-4 mr-1" />
                          Engagement
                        </div>
                        <div className="font-semibold">{influencer.engagement}%</div>
                      </div>
                      <div>
                        <div className="flex items-center text-gray-500 mb-1">
                          <Eye className="w-4 h-4 mr-1" />
                          Reach
                        </div>
                        <div className="font-semibold">{(influencer.reach / 1000000).toFixed(1)}M</div>
                      </div>
                      <div>
                        <div className="flex items-center text-gray-500 mb-1">
                          <DollarSign className="w-4 h-4 mr-1" />
                          Rate
                        </div>
                        <div className="font-semibold">${influencer.rate.toLocaleString()}</div>
                      </div>
                    </div>

                    <div className="flex space-x-2">
                      <button
                        onClick={() => handlePartnerWithInfluencer(influencer)}
                        className="flex-1 bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors"
                      >
                        Partner Now
                      </button>
                      <button 
                        onClick={() => setSelectedInfluencer(influencer)}
                        className="px-4 py-2 border border-gray-300 rounded-md hover:bg-gray-50 transition-colors"
                      >
                        View Details
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Campaign Management */}
          {activeTab === 'campaigns' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-semibold">Active Campaigns</h2>
                <button className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors flex items-center">
                  <Calendar className="w-4 h-4 mr-2" />
                  Create Campaign
                </button>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {campaigns.map((campaign) => (
                  <div key={campaign.id} className="bg-white border border-gray-200 rounded-lg p-6">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-lg font-semibold">{campaign.name}</h3>
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                        campaign.status === 'active' ? 'bg-green-100 text-green-800' :
                        campaign.status === 'completed' ? 'bg-blue-100 text-blue-800' :
                        campaign.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-gray-100 text-gray-800'
                      }`}>
                        {campaign.status}
                      </span>
                    </div>

                    <div className="space-y-3 mb-4">
                      <div>
                        <div className="flex justify-between text-sm mb-1">
                          <span>Budget Spent</span>
                          <span>${campaign.spent.toLocaleString()} / ${campaign.budget.toLocaleString()}</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div 
                            className="bg-blue-600 h-2 rounded-full transition-all"
                            style={{ width: `${(campaign.spent / campaign.budget) * 100}%` }}
                          ></div>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div>
                          <div className="text-gray-500">Reach</div>
                          <div className="font-semibold">{(campaign.reach / 1000000).toFixed(1)}M</div>
                        </div>
                        <div>
                          <div className="text-gray-500">Conversions</div>
                          <div className="font-semibold">{campaign.conversions}</div>
                        </div>
                        <div>
                          <div className="text-gray-500">Engagement</div>
                          <div className="font-semibold">{campaign.engagement}%</div>
                        </div>
                        <div>
                          <div className="text-gray-500">ROI</div>
                          <div className="font-semibold text-green-600">{campaign.roi}%</div>
                        </div>
                      </div>

                      <div className="text-xs text-gray-500">
                        {campaign.startDate} - {campaign.endDate}
                      </div>
                    </div>

                    <button className="w-full bg-gray-100 text-gray-700 px-4 py-2 rounded-md hover:bg-gray-200 transition-colors flex items-center justify-center">
                      <Target className="w-4 h-4 mr-2" />
                      View Campaign Details
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Performance Analytics */}
          {activeTab === 'analytics' && (
            <div className="space-y-6">
              <h2 className="text-2xl font-semibold">Performance Analytics</h2>
              
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <div className="bg-white border border-gray-200 rounded-lg p-6">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="text-sm font-medium text-gray-500">Total Reach</h3>
                  </div>
                  <div className="text-2xl font-bold">12.5M</div>
                  <p className="text-xs text-green-600">+23% from last month</p>
                </div>
                
                <div className="bg-white border border-gray-200 rounded-lg p-6">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="text-sm font-medium text-gray-500">Total Engagement</h3>
                  </div>
                  <div className="text-2xl font-bold">8.7%</div>
                  <p className="text-xs text-green-600">+15% from last month</p>
                </div>
                
                <div className="bg-white border border-gray-200 rounded-lg p-6">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="text-sm font-medium text-gray-500">Conversions</h3>
                  </div>
                  <div className="text-2xl font-bold">2,847</div>
                  <p className="text-xs text-green-600">+31% from last month</p>
                </div>
                
                <div className="bg-white border border-gray-200 rounded-lg p-6">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="text-sm font-medium text-gray-500">Average ROI</h3>
                  </div>
                  <div className="text-2xl font-bold">218%</div>
                  <p className="text-xs text-green-600">+12% from last month</p>
                </div>
              </div>

              <div className="bg-white border border-gray-200 rounded-lg p-6">
                <h3 className="text-lg font-semibold mb-4">Top Performing Influencers</h3>
                <div className="space-y-4">
                  {influencers.slice(0, 3).map((influencer, index) => (
                    <div key={influencer.id} className="flex items-center justify-between p-3 border rounded-lg">
                      <div className="flex items-center space-x-3">
                        <div className="text-lg font-bold text-gray-400">#{index + 1}</div>
                        <div className="text-2xl">{influencer.avatar}</div>
                        <div>
                          <div className="font-semibold">{influencer.name}</div>
                          <div className="text-sm text-gray-500">{influencer.handle}</div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="font-semibold">{influencer.engagement}%</div>
                        <div className="text-sm text-gray-500">engagement</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Partnership Opportunities */}
          {activeTab === 'partnerships' && (
            <div className="space-y-6">
              <h2 className="text-2xl font-semibold">Partnership Opportunities</h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-white border border-gray-200 rounded-lg p-6">
                  <h3 className="text-lg font-semibold mb-4 flex items-center">
                    <Star className="w-5 h-5 mr-2 text-yellow-500" />
                    Featured Partnerships
                  </h3>
                  <div className="space-y-4">
                    <div className="p-4 border rounded-lg">
                      <div className="flex items-center justify-between mb-2">
                        <h4 className="font-semibold">AI Tech Summit 2025</h4>
                        <span className="px-2 py-1 bg-purple-100 text-purple-700 text-xs rounded-full">
                          Exclusive
                        </span>
                      </div>
                      <p className="text-sm text-gray-600 mb-2">
                        Partner with 50+ AI influencers at the premier AI technology conference
                      </p>
                      <div className="flex justify-between text-sm">
                        <span>Expected Reach: 8.5M</span>
                        <span className="font-semibold text-green-600">$45,000</span>
                      </div>
                    </div>
                    
                    <div className="p-4 border rounded-lg">
                      <div className="flex items-center justify-between mb-2">
                        <h4 className="font-semibold">Startup Week Campaign</h4>
                        <span className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded-full">
                          Recommended
                        </span>
                      </div>
                      <p className="text-sm text-gray-600 mb-2">
                        Collaborate with top startup and entrepreneurship influencers
                      </p>
                      <div className="flex justify-between text-sm">
                        <span>Expected Reach: 5.2M</span>
                        <span className="font-semibold text-green-600">$28,000</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="bg-white border border-gray-200 rounded-lg p-6">
                  <h3 className="text-lg font-semibold mb-4 flex items-center">
                    <TrendingUp className="w-5 h-5 mr-2 text-green-500" />
                    Trending Categories
                  </h3>
                  <div className="space-y-4">
                    <div>
                      <div className="flex justify-between items-center mb-1">
                        <span className="font-medium">AI & Machine Learning</span>
                        <span className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded-full">+32% growth</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div className="bg-blue-600 h-2 rounded-full" style={{ width: '85%' }}></div>
                      </div>
                      <div className="text-sm text-gray-500">250+ influencers available</div>
                    </div>
                    
                    <div>
                      <div className="flex justify-between items-center mb-1">
                        <span className="font-medium">FinTech</span>
                        <span className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded-full">+28% growth</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div className="bg-green-600 h-2 rounded-full" style={{ width: '72%' }}></div>
                      </div>
                      <div className="text-sm text-gray-500">180+ influencers available</div>
                    </div>
                    
                    <div>
                      <div className="flex justify-between items-center mb-1">
                        <span className="font-medium">SaaS & Productivity</span>
                        <span className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded-full">+25% growth</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div className="bg-purple-600 h-2 rounded-full" style={{ width: '68%' }}></div>
                      </div>
                      <div className="text-sm text-gray-500">220+ influencers available</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Influencer Details Modal */}
      {selectedInfluencer && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-2xl font-bold">Influencer Details</h2>
              <button 
                onClick={() => setSelectedInfluencer(null)}
                className="px-3 py-1 border border-gray-300 rounded-md hover:bg-gray-50"
              >
                ✕
              </button>
            </div>
            
            <div className="space-y-6">
              <div className="flex items-center space-x-4">
                <div className="text-4xl">{selectedInfluencer.avatar}</div>
                <div>
                  <h3 className="text-xl font-semibold">{selectedInfluencer.name}</h3>
                  <p className="text-gray-500">{selectedInfluencer.handle}</p>
                  <div className="flex items-center space-x-2 mt-2">
                    <span className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded-full">
                      {selectedInfluencer.platform}
                    </span>
                    <span className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded-full">
                      {selectedInfluencer.category}
                    </span>
                    {selectedInfluencer.verified && (
                      <span className="px-2 py-1 bg-blue-100 text-blue-700 text-xs rounded-full">
                        ✓ Verified
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="text-center p-3 border rounded-lg">
                  <div className="text-lg font-semibold">{selectedInfluencer.followers.toLocaleString()}</div>
                  <div className="text-sm text-gray-500">Followers</div>
                </div>
                <div className="text-center p-3 border rounded-lg">
                  <div className="text-lg font-semibold">{selectedInfluencer.engagement}%</div>
                  <div className="text-sm text-gray-500">Engagement</div>
                </div>
                <div className="text-center p-3 border rounded-lg">
                  <div className="text-lg font-semibold">{(selectedInfluencer.reach / 1000000).toFixed(1)}M</div>
                  <div className="text-sm text-gray-500">Reach</div>
                </div>
                <div className="text-center p-3 border rounded-lg">
                  <div className="text-lg font-semibold">${selectedInfluencer.rate.toLocaleString()}</div>
                  <div className="text-sm text-gray-500">Rate</div>
                </div>
              </div>

              <div>
                <h4 className="font-semibold mb-2">Recent Performance</h4>
                <div className="grid grid-cols-2 md:grid-cols-5 gap-4 text-sm">
                  <div className="text-center">
                    <div className="font-semibold">{selectedInfluencer.performance.views.toLocaleString()}</div>
                    <div className="text-gray-500">Views</div>
                  </div>
                  <div className="text-center">
                    <div className="font-semibold">{selectedInfluencer.performance.likes.toLocaleString()}</div>
                    <div className="text-gray-500">Likes</div>
                  </div>
                  <div className="text-center">
                    <div className="font-semibold">{selectedInfluencer.performance.comments.toLocaleString()}</div>
                    <div className="text-gray-500">Comments</div>
                  </div>
                  <div className="text-center">
                    <div className="font-semibold">{selectedInfluencer.performance.shares.toLocaleString()}</div>
                    <div className="text-gray-500">Shares</div>
                  </div>
                  <div className="text-center">
                    <div className="font-semibold">{selectedInfluencer.performance.conversions}</div>
                    <div className="text-gray-500">Conversions</div>
                  </div>
                </div>
              </div>

              <div className="flex space-x-3">
                <button
                  onClick={() => handlePartnerWithInfluencer(selectedInfluencer)}
                  className="flex-1 bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors"
                >
                  Send Partnership Request
                </button>
                <button 
                  onClick={() => setSelectedInfluencer(null)}
                  className="px-4 py-2 border border-gray-300 rounded-md hover:bg-gray-50 transition-colors"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default InfluencerNetwork;