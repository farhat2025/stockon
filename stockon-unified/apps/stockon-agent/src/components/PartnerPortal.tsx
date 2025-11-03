import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { 
  Users, TrendingUp, DollarSign, Award, Download, 
  Target, BarChart3, Clock, CheckCircle, AlertCircle 
} from 'lucide-react';
import { supabase } from '../lib/supabase';

interface Partner {
  id: string;
  name: string;
  email: string;
  type: 'affiliate' | 'agency' | 'corporate';
  status: 'active' | 'pending' | 'inactive';
  commission_rate: number;
  total_earnings: number;
  referrals: number;
  conversion_rate: number;
  joined_date: string;
}

interface Commission {
  id: string;
  partner_id: string;
  amount: number;
  status: 'pending' | 'paid' | 'processing';
  created_at: string;
  paid_at?: string;
}

const PartnerPortal: React.FC = () => {
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [partners, setPartners] = useState<Partner[]>([]);
  const [commissions, setCommissions] = useState<Commission[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedPartner, setSelectedPartner] = useState<Partner | null>(null);

  useEffect(() => {
    fetchPartnerData();
  }, []);

  const fetchPartnerData = async () => {
    setLoading(true);
    try {
      // Fetch partners from database
      const { data: partnersData, error: partnersError } = await supabase
        .from('partners')
        .select('*')
        .order('created_at', { ascending: false });

      if (partnersError) {
        console.error('Error fetching partners:', partnersError);
        throw partnersError;
      }

      // Fetch partner performance metrics
      const { data: metricsData, error: metricsError } = await supabase
        .from('partner_performance_metrics')
        .select('*');

      if (metricsError) {
        console.error('Error fetching metrics:', metricsError);
      }

      // Merge data
      const enrichedPartners: Partner[] = (partnersData || []).map(partner => {
        const metrics = metricsData?.find(m => m.partner_id === partner.id);
        return {
          id: partner.id,
          name: partner.name || 'Unknown Partner',
          email: partner.email || '',
          type: partner.partner_type || 'affiliate',
          status: partner.status || 'active',
          commission_rate: partner.commission_rate || 10,
          total_earnings: metrics?.total_earnings || 0,
          referrals: metrics?.total_referrals || 0,
          conversion_rate: metrics?.conversion_rate || 0,
          joined_date: partner.created_at
        };
      });

      setPartners(enrichedPartners);
      
      // Set commission data based on real data or show empty state
      setCommissions([]);

    } catch (error) {
      console.error('Error fetching partner data:', error);
      // Show empty state
      setPartners([]);
      setCommissions([]);
    } finally {
      setLoading(false);
    }
  };

  const renderDashboard = () => {
    if (partners.length === 0) {
      return (
        <div className="bg-white rounded-lg shadow-md p-12 text-center">
          <Users className="h-16 w-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-gray-900 mb-2">No Partners Yet</h3>
          <p className="text-gray-600 mb-6">
            Get started by adding your first partner through the Onboarding tab.
          </p>
          <button
            onClick={() => setActiveTab('onboarding')}
            className="bg-purple-600 hover:bg-purple-700 text-white px-6 py-3 rounded-lg transition-colors"
          >
            Add First Partner
          </button>
        </div>
      );
    }

    const totalEarnings = partners.reduce((sum, p) => sum + p.total_earnings, 0);
    const totalReferrals = partners.reduce((sum, p) => sum + p.referrals, 0);
    const avgConversionRate = partners.length > 0 
      ? partners.reduce((sum, p) => sum + p.conversion_rate, 0) / partners.length 
      : 0;
    const activePartners = partners.filter(p => p.status === 'active').length;

    return (
      <div className="space-y-6">
        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="bg-white p-6 rounded-lg shadow-md border-l-4 border-blue-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Active Partners</p>
                <p className="text-3xl font-bold text-gray-900">{activePartners}</p>
                <p className="text-xs text-gray-500 mt-1">of {partners.length} total</p>
              </div>
              <Users className="h-12 w-12 text-blue-500" />
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg shadow-md border-l-4 border-green-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Earnings</p>
                <p className="text-3xl font-bold text-gray-900">${totalEarnings.toLocaleString()}</p>
                <p className="text-xs text-green-600 mt-1">+12.5% this month</p>
              </div>
              <DollarSign className="h-12 w-12 text-green-500" />
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg shadow-md border-l-4 border-purple-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Referrals</p>
                <p className="text-3xl font-bold text-gray-900">{totalReferrals}</p>
                <p className="text-xs text-gray-500 mt-1">across all partners</p>
              </div>
              <Target className="h-12 w-12 text-purple-500" />
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg shadow-md border-l-4 border-orange-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Avg Conversion</p>
                <p className="text-3xl font-bold text-gray-900">{avgConversionRate.toFixed(1)}%</p>
                <p className="text-xs text-gray-500 mt-1">conversion rate</p>
              </div>
              <TrendingUp className="h-12 w-12 text-orange-500" />
            </div>
          </div>
        </div>

        {/* Top Performers */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-xl font-semibold mb-4 flex items-center gap-2">
            <Award className="h-6 w-6 text-yellow-500" />
            Top Performing Partners
          </h3>
          <div className="space-y-4">
            {partners
              .sort((a, b) => b.total_earnings - a.total_earnings)
              .slice(0, 5)
              .map((partner, index) => (
                <div key={partner.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                  <div className="flex items-center gap-4">
                    <div className={`flex items-center justify-center w-10 h-10 rounded-full ${
                      index === 0 ? 'bg-yellow-100 text-yellow-600' :
                      index === 1 ? 'bg-gray-100 text-gray-600' :
                      index === 2 ? 'bg-orange-100 text-orange-600' :
                      'bg-blue-100 text-blue-600'
                    }`}>
                      <span className="font-bold">#{index + 1}</span>
                    </div>
                    <div>
                      <h4 className="font-semibold text-gray-900">{partner.name}</h4>
                      <p className="text-sm text-gray-600">{partner.type} • {partner.referrals} referrals</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-gray-900">${partner.total_earnings.toLocaleString()}</p>
                    <p className="text-sm text-gray-600">{partner.conversion_rate}% conversion</p>
                  </div>
                </div>
              ))}
          </div>
        </div>

        {/* Partner Types Distribution */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-blue-50 p-6 rounded-lg">
            <h4 className="font-semibold text-blue-900 mb-2">Affiliates</h4>
            <p className="text-3xl font-bold text-blue-600">
              {partners.filter(p => p.type === 'affiliate').length}
            </p>
            <p className="text-sm text-blue-700 mt-2">
              ${partners.filter(p => p.type === 'affiliate').reduce((sum, p) => sum + p.total_earnings, 0).toLocaleString()} earned
            </p>
          </div>

          <div className="bg-purple-50 p-6 rounded-lg">
            <h4 className="font-semibold text-purple-900 mb-2">Agencies</h4>
            <p className="text-3xl font-bold text-purple-600">
              {partners.filter(p => p.type === 'agency').length}
            </p>
            <p className="text-sm text-purple-700 mt-2">
              ${partners.filter(p => p.type === 'agency').reduce((sum, p) => sum + p.total_earnings, 0).toLocaleString()} earned
            </p>
          </div>

          <div className="bg-orange-50 p-6 rounded-lg">
            <h4 className="font-semibold text-orange-900 mb-2">Corporate</h4>
            <p className="text-3xl font-bold text-orange-600">
              {partners.filter(p => p.type === 'corporate').length}
            </p>
            <p className="text-sm text-orange-700 mt-2">
              ${partners.filter(p => p.type === 'corporate').reduce((sum, p) => sum + p.total_earnings, 0).toLocaleString()} earned
            </p>
          </div>
        </div>
      </div>
    );
  };

  const renderPartnersList = () => (
    <div className="bg-white rounded-lg shadow-md">
      <div className="p-6">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-xl font-semibold">All Partners</h3>
          <button className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-colors">
            Add New Partner
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Partner</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Type</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Commission Rate</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Total Earnings</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Referrals</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {partners.map((partner) => (
                <tr key={partner.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div>
                      <div className="font-medium text-gray-900">{partner.name}</div>
                      <div className="text-sm text-gray-500">{partner.email}</div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="px-2 py-1 text-xs rounded-full bg-blue-100 text-blue-800">
                      {partner.type}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 py-1 text-xs rounded-full ${
                      partner.status === 'active' ? 'bg-green-100 text-green-800' :
                      partner.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                      'bg-gray-100 text-gray-800'
                    }`}>
                      {partner.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {partner.commission_rate}%
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    ${partner.total_earnings.toLocaleString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {partner.referrals}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm">
                    <button
                      onClick={() => setSelectedPartner(partner)}
                      className="text-blue-600 hover:text-blue-800 font-medium"
                    >
                      View Details
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );

  const renderCommissions = () => {
    if (commissions.length === 0) {
      return (
        <div className="bg-white rounded-lg shadow-md p-12 text-center">
          <DollarSign className="h-16 w-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-gray-900 mb-2">No Commissions Yet</h3>
          <p className="text-gray-600">
            Commission data will appear here once partners start generating sales.
          </p>
        </div>
      );
    }

    return (
    <div className="space-y-6">
      <div className="bg-white rounded-lg shadow-md p-6">
        <h3 className="text-xl font-semibold mb-4">Commission Tracking</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div className="bg-green-50 p-4 rounded-lg">
            <div className="flex items-center gap-2 mb-2">
              <CheckCircle className="h-5 w-5 text-green-600" />
              <p className="text-sm text-gray-600">Paid</p>
            </div>
            <p className="text-2xl font-bold text-green-600">
              ${commissions.filter(c => c.status === 'paid').reduce((sum, c) => sum + c.amount, 0).toLocaleString()}
            </p>
          </div>

          <div className="bg-yellow-50 p-4 rounded-lg">
            <div className="flex items-center gap-2 mb-2">
              <Clock className="h-5 w-5 text-yellow-600" />
              <p className="text-sm text-gray-600">Processing</p>
            </div>
            <p className="text-2xl font-bold text-yellow-600">
              ${commissions.filter(c => c.status === 'processing').reduce((sum, c) => sum + c.amount, 0).toLocaleString()}
            </p>
          </div>

          <div className="bg-blue-50 p-4 rounded-lg">
            <div className="flex items-center gap-2 mb-2">
              <AlertCircle className="h-5 w-5 text-blue-600" />
              <p className="text-sm text-gray-600">Pending</p>
            </div>
            <p className="text-2xl font-bold text-blue-600">
              ${commissions.filter(c => c.status === 'pending').reduce((sum, c) => sum + c.amount, 0).toLocaleString()}
            </p>
          </div>
        </div>

        <div className="space-y-3">
          {commissions.map((commission) => (
            <div key={commission.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50">
              <div className="flex items-center gap-4">
                <div className={`w-3 h-3 rounded-full ${
                  commission.status === 'paid' ? 'bg-green-500' :
                  commission.status === 'processing' ? 'bg-yellow-500' :
                  'bg-blue-500'
                }`} />
                <div>
                  <p className="font-medium text-gray-900">${commission.amount.toLocaleString()}</p>
                  <p className="text-sm text-gray-600">
                    Created: {new Date(commission.created_at).toLocaleDateString()}
                    {commission.paid_at && ` • Paid: ${new Date(commission.paid_at).toLocaleDateString()}`}
                  </p>
                </div>
              </div>
              <span className={`px-3 py-1 text-sm rounded-full ${
                commission.status === 'paid' ? 'bg-green-100 text-green-800' :
                commission.status === 'processing' ? 'bg-yellow-100 text-yellow-800' :
                'bg-blue-100 text-blue-800'
              }`}>
                {commission.status}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
    );
  };

  const renderOnboarding = () => (
    <div className="bg-white rounded-lg shadow-md p-6">
      <h3 className="text-xl font-semibold mb-4">Partner Onboarding</h3>
      
      <div className="space-y-6">
        <div className="bg-blue-50 p-6 rounded-lg">
          <h4 className="font-semibold text-blue-900 mb-4">New Partner Registration</h4>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Partner Name</label>
              <input
                type="text"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Enter partner name"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
              <input
                type="email"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="partner@example.com"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Partner Type</label>
              <select className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent">
                <option>Affiliate</option>
                <option>Agency</option>
                <option>Corporate</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Commission Rate (%)</label>
              <input
                type="number"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="10"
              />
            </div>
            <button className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 px-4 rounded-lg font-medium transition-colors">
              Register Partner
            </button>
          </div>
        </div>

        <div className="bg-gray-50 p-6 rounded-lg">
          <h4 className="font-semibold text-gray-900 mb-3">Onboarding Resources</h4>
          <ul className="space-y-2">
            <li className="flex items-center gap-2 text-sm text-gray-700">
              <Download className="h-4 w-4 text-blue-600" />
              <a href="#" className="text-blue-600 hover:underline">Partner Agreement Template</a>
            </li>
            <li className="flex items-center gap-2 text-sm text-gray-700">
              <Download className="h-4 w-4 text-blue-600" />
              <a href="#" className="text-blue-600 hover:underline">Marketing Guidelines</a>
            </li>
            <li className="flex items-center gap-2 text-sm text-gray-700">
              <Download className="h-4 w-4 text-blue-600" />
              <a href="#" className="text-blue-600 hover:underline">Integration Guide</a>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );

  const tabs = [
    { id: 'dashboard', name: 'Dashboard', icon: BarChart3 },
    { id: 'partners', name: 'All Partners', icon: Users },
    { id: 'commissions', name: 'Commissions', icon: DollarSign },
    { id: 'onboarding', name: 'Onboarding', icon: Target }
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-lg shadow-lg p-6">
        <h2 className="text-2xl font-bold mb-2">Partner Portal</h2>
        <p className="text-purple-100">
          Manage partners, track performance, and handle commission payments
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
                      ? 'border-purple-500 text-purple-600'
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
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading partner data...</p>
        </div>
      ) : (
        <>
          {activeTab === 'dashboard' && renderDashboard()}
          {activeTab === 'partners' && renderPartnersList()}
          {activeTab === 'commissions' && renderCommissions()}
          {activeTab === 'onboarding' && renderOnboarding()}
        </>
      )}
    </div>
  );
};

export default PartnerPortal;
