import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Download, Package, TrendingUp, FileText, Image, Video, Megaphone, Users } from 'lucide-react';
import { supabase } from '../lib/supabase';

interface MarketingAsset {
  id: string;
  name: string;
  type: string;
  category: string;
  file_url: string;
  downloads: number;
  created_at: string;
}

const MarketingAssets: React.FC = () => {
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState('overview');
  const [assets, setAssets] = useState<MarketingAsset[]>([]);
  const [loading, setLoading] = useState(false);
  const [stats, setStats] = useState({
    totalAssets: 0,
    totalDownloads: 0,
    brandGuidelines: 0,
    socialMediaAssets: 0,
    recruitmentMaterials: 0
  });

  useEffect(() => {
    fetchMarketingData();
  }, []);

  const fetchMarketingData = async () => {
    setLoading(true);
    try {
      // Fetch marketing assets from Supabase
      const { data: assetsData, error: assetsError } = await supabase
        .from('marketing_assets')
        .select('*')
        .order('downloads', { ascending: false });

      if (assetsError) {
        console.error('Error fetching marketing assets:', assetsError);
        throw assetsError;
      }

      const fetchedAssets: MarketingAsset[] = (assetsData || []).map(asset => ({
        id: asset.id,
        name: asset.name,
        type: asset.type,
        category: asset.category,
        file_url: asset.file_url || '',
        downloads: asset.downloads || 0,
        created_at: asset.created_at
      }));

      setAssets(fetchedAssets);

      // Calculate stats from real data
      const brandCount = fetchedAssets.filter(a => a.category === 'brand').length;
      const socialCount = fetchedAssets.filter(a => a.category === 'social').length;
      const recruitmentCount = fetchedAssets.filter(a => a.category === 'recruitment').length;
      const totalDownloads = fetchedAssets.reduce((sum, a) => sum + a.downloads, 0);

      setStats({
        totalAssets: fetchedAssets.length,
        totalDownloads: totalDownloads,
        brandGuidelines: brandCount,
        socialMediaAssets: socialCount,
        recruitmentMaterials: recruitmentCount
      });
    } catch (error) {
      console.error('Error fetching marketing data:', error);
      // Show empty state instead of mock data
      setAssets([]);
      setStats({
        totalAssets: 0,
        totalDownloads: 0,
        brandGuidelines: 0,
        socialMediaAssets: 0,
        recruitmentMaterials: 0
      });
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = async (asset: MarketingAsset) => {
    console.log('Downloading:', asset.name);
    // Implement actual download logic
  };

  const renderOverview = () => (
    <div className="space-y-6">
      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-lg shadow-md border-l-4 border-blue-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Assets</p>
              <p className="text-3xl font-bold text-gray-900">{stats.totalAssets}</p>
            </div>
            <Package className="h-12 w-12 text-blue-500" />
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-md border-l-4 border-green-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Downloads</p>
              <p className="text-3xl font-bold text-gray-900">{stats.totalDownloads.toLocaleString()}</p>
            </div>
            <Download className="h-12 w-12 text-green-500" />
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-md border-l-4 border-purple-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Social Media</p>
              <p className="text-3xl font-bold text-gray-900">{stats.socialMediaAssets}</p>
            </div>
            <Megaphone className="h-12 w-12 text-purple-500" />
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-md border-l-4 border-orange-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Recruitment</p>
              <p className="text-3xl font-bold text-gray-900">{stats.recruitmentMaterials}</p>
            </div>
            <Users className="h-12 w-12 text-orange-500" />
          </div>
        </div>
      </div>

      {/* Asset Categories */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-lg shadow-md hover:shadow-lg transition-shadow">
          <FileText className="h-10 w-10 text-blue-600 mb-4" />
          <h3 className="text-lg font-semibold mb-2">Brand Guidelines</h3>
          <p className="text-gray-600 mb-4">Complete brand identity, logo usage, color palettes, and typography guidelines</p>
          <button 
            onClick={() => setActiveTab('brand')}
            className="text-blue-600 hover:text-blue-800 font-medium"
          >
            View Assets →
          </button>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-md hover:shadow-lg transition-shadow">
          <Image className="h-10 w-10 text-purple-600 mb-4" />
          <h3 className="text-lg font-semibold mb-2">Social Media Pack</h3>
          <p className="text-gray-600 mb-4">Ready-to-use social media templates, banners, and promotional graphics</p>
          <button 
            onClick={() => setActiveTab('social')}
            className="text-purple-600 hover:text-purple-800 font-medium"
          >
            View Assets →
          </button>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-md hover:shadow-lg transition-shadow">
          <Users className="h-10 w-10 text-orange-600 mb-4" />
          <h3 className="text-lg font-semibold mb-2">Recruitment Materials</h3>
          <p className="text-gray-600 mb-4">Job posting templates, interview guides, and onboarding materials</p>
          <button 
            onClick={() => setActiveTab('recruitment')}
            className="text-orange-600 hover:text-orange-800 font-medium"
          >
            View Assets →
          </button>
        </div>
      </div>
    </div>
  );

  const renderAssetLibrary = (category: string) => {
    const filteredAssets = category === 'all' 
      ? assets 
      : assets.filter(a => a.category === category);

    return (
      <div className="bg-white rounded-lg shadow-md">
        <div className="p-6">
          <h3 className="text-xl font-semibold mb-4">
            {category === 'brand' && 'Brand Guidelines & Templates'}
            {category === 'social' && 'Social Media Assets'}
            {category === 'recruitment' && 'Recruitment Campaign Materials'}
          </h3>
          
          {filteredAssets.length === 0 ? (
            <div className="text-center py-12">
              <Package className="h-16 w-16 text-gray-300 mx-auto mb-4" />
              <h4 className="text-lg font-medium text-gray-900 mb-2">No Assets Available</h4>
              <p className="text-gray-600">
                No marketing assets found in this category. Check back later for new materials.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredAssets.map((asset) => (
              <div key={asset.id} className="border rounded-lg p-4 hover:shadow-lg transition-shadow">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1">
                    <h4 className="font-semibold text-gray-900 mb-1">{asset.name}</h4>
                    <p className="text-sm text-gray-600">{asset.type}</p>
                  </div>
                  {asset.type === 'PDF' && <FileText className="h-8 w-8 text-red-500" />}
                  {asset.type === 'ZIP' && <Package className="h-8 w-8 text-blue-500" />}
                  {asset.type === 'Image' && <Image className="h-8 w-8 text-green-500" />}
                </div>
                
                <div className="flex items-center justify-between text-sm text-gray-600 mb-3">
                  <span>{asset.downloads.toLocaleString()} downloads</span>
                  <span>{new Date(asset.created_at).toLocaleDateString()}</span>
                </div>
                
                <button
                  onClick={() => handleDownload(asset)}
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2 px-4 rounded-lg flex items-center justify-center gap-2 transition-colors"
                >
                  <Download className="h-4 w-4" />
                  Download
                </button>
              </div>
            ))}
          </div>
          )}
        </div>
      </div>
    );
  };

  const renderAnalytics = () => (
    <div className="space-y-6">
      <div className="bg-white rounded-lg shadow-md p-6">
        <h3 className="text-xl font-semibold mb-4">Marketing Performance Analytics</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Download Trends */}
          <div className="border rounded-lg p-4">
            <h4 className="font-semibold mb-4 flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-green-600" />
              Download Trends
            </h4>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-gray-600">This Week</span>
                <span className="font-semibold text-green-600">+24.5%</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">This Month</span>
                <span className="font-semibold text-green-600">+18.2%</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">This Quarter</span>
                <span className="font-semibold text-green-600">+42.8%</span>
              </div>
            </div>
          </div>

          {/* Top Performing Assets */}
          <div className="border rounded-lg p-4">
            <h4 className="font-semibold mb-4">Top Performing Assets</h4>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-gray-600 text-sm">Social Media Pack Q1</span>
                <span className="font-semibold">3,892</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600 text-sm">Brand Guidelines</span>
                <span className="font-semibold">1,247</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600 text-sm">Recruitment Pack</span>
                <span className="font-semibold">654</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Usage by Partner Type */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h3 className="text-xl font-semibold mb-4">Asset Usage by Partner Type</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-blue-50 p-4 rounded-lg">
            <p className="text-sm text-gray-600">Affiliates</p>
            <p className="text-2xl font-bold text-blue-600">45%</p>
            <p className="text-xs text-gray-500">12,843 downloads</p>
          </div>
          <div className="bg-purple-50 p-4 rounded-lg">
            <p className="text-sm text-gray-600">Agencies</p>
            <p className="text-2xl font-bold text-purple-600">32%</p>
            <p className="text-xs text-gray-500">9,134 downloads</p>
          </div>
          <div className="bg-orange-50 p-4 rounded-lg">
            <p className="text-sm text-gray-600">Corporate Partners</p>
            <p className="text-2xl font-bold text-orange-600">23%</p>
            <p className="text-xs text-gray-500">6,566 downloads</p>
          </div>
        </div>
      </div>
    </div>
  );

  const tabs = [
    { id: 'overview', name: 'Overview', icon: Package },
    { id: 'brand', name: 'Brand Guidelines', icon: FileText },
    { id: 'social', name: 'Social Media', icon: Image },
    { id: 'recruitment', name: 'Recruitment', icon: Users },
    { id: 'analytics', name: 'Analytics', icon: TrendingUp }
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg shadow-lg p-6">
        <h2 className="text-2xl font-bold mb-2">Marketing Assets Library</h2>
        <p className="text-blue-100">
          Comprehensive collection of brand materials, templates, and marketing resources
        </p>
      </div>

      {/* Tab Navigation */}
      <div className="bg-white rounded-lg shadow-md">
        <div className="border-b border-gray-200">
          <nav className="flex -mb-px overflow-x-auto">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 px-6 py-4 border-b-2 font-medium text-sm whitespace-nowrap ${
                    activeTab === tab.id
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <Icon className="h-5 w-5" />
                  {tab.name}
                </button>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Content */}
      {loading ? (
        <div className="bg-white rounded-lg shadow-md p-12 text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading marketing assets...</p>
        </div>
      ) : (
        <>
          {activeTab === 'overview' && renderOverview()}
          {activeTab === 'brand' && renderAssetLibrary('brand')}
          {activeTab === 'social' && renderAssetLibrary('social')}
          {activeTab === 'recruitment' && renderAssetLibrary('recruitment')}
          {activeTab === 'analytics' && renderAnalytics()}
        </>
      )}
    </div>
  );
};

export default MarketingAssets;
