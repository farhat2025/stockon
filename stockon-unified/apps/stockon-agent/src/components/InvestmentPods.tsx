// @ts-nocheck
import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Cell
} from 'recharts';

// ============================================================================
// INTERFACES
// ============================================================================

interface Pod {
  id: string;
  name: string;
  description: string;
  creator_id: string;
  pod_type: 'public' | 'private' | 'invite-only';
  investment_strategy: string;
  min_investment_amount: number;
  max_members: number;
  voting_threshold: number;
  voting_period_hours: number;
  require_unanimous: boolean;
  allow_member_proposals: boolean;
  total_capital: number;
  current_value: number;
  total_return: number;
  member_count: number;
  sharpe_ratio: number;
  win_rate: number;
  avg_return_per_investment: number;
  total_investments: number;
  successful_investments: number;
  is_featured: boolean;
  leaderboard_rank: number;
  achievement_badges: string[];
  social_score: number;
  status: string;
  created_at: string;
}

interface Member {
  id: string;
  pod_id: string;
  user_id: string;
  username: string;
  role: 'creator' | 'admin' | 'member' | 'pending';
  investment_amount: number;
  ownership_percentage: number;
  personal_return: number;
  votes_cast: number;
  proposals_submitted: number;
  engagement_score: number;
  status: string;
}

interface Investment {
  id: string;
  pod_id: string;
  agent_id: string;
  agent_name: string;
  investment_type: string;
  investment_amount: number;
  current_value: number;
  return_amount: number;
  return_percentage: number;
  proposed_by: string;
  votes_for: number;
  votes_against: number;
  total_votes: number;
  status: string;
  invested_at: string;
}

interface VotingSession {
  id: string;
  pod_id: string;
  investment_id: string;
  proposal_title: string;
  proposal_description: string;
  proposal_type: string;
  proposed_by: string;
  votes_for: number;
  votes_against: number;
  votes_abstain: number;
  total_eligible_voters: number;
  threshold_percentage: number;
  status: string;
  ends_at: string;
  voters: any[];
}

interface SocialPost {
  id: string;
  pod_id: string;
  interaction_type: string;
  user_id: string;
  username: string;
  title: string;
  content: string;
  likes_count: number;
  comments_count: number;
  is_pinned: boolean;
  created_at: string;
}

// ============================================================================
// CONSTANTS
// ============================================================================

const COLORS = {
  primary: '#3b82f6',
  success: '#10b981',
  warning: '#f59e0b',
  danger: '#ef4444',
  purple: '#8b5cf6',
  indigo: '#6366f1',
  pink: '#ec4899',
  teal: '#14b8a6'
};

const CHART_COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#14b8a6', '#6366f1'];

const STRATEGY_BADGES: Record<string, { color: string; label: string }> = {
  aggressive: { color: 'bg-red-100 text-red-800', label: '🚀 Aggressive' },
  moderate: { color: 'bg-yellow-100 text-yellow-800', label: '⚖️ Moderate' },
  conservative: { color: 'bg-blue-100 text-blue-800', label: '🛡️ Conservative' },
  balanced: { color: 'bg-green-100 text-green-800', label: '⚖️ Balanced' }
};

// ============================================================================
// MAIN COMPONENT
// ============================================================================

const InvestmentPods: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'discover' | 'my-pods' | 'voting' | 'leaderboard' | 'social'>('discover');
  const [pods, setPods] = useState<Pod[]>([]);
  const [selectedPod, setSelectedPod] = useState<Pod | null>(null);
  const [podDetails, setPodDetails] = useState<any>(null);
  const [leaderboard, setLeaderboard] = useState<Pod[]>([]);
  const [votingSessions, setVotingSessions] = useState<VotingSession[]>([]);
  const [socialFeed, setSocialFeed] = useState<SocialPost[]>([]);
  const [loading, setLoading] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showProposeModal, setShowProposeModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<string>('all');
  const [filterStrategy, setFilterStrategy] = useState<string>('all');

  const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;
  const FUNCTION_URL = `${SUPABASE_URL}/functions/v1/investment-pods`;

  // Current user (mock for demo, replace with actual auth)
  const currentUserId = 'user_demo_001';
  const currentUsername = 'Demo_User';

  // ============================================================================
  // DATA LOADING FUNCTIONS
  // ============================================================================

  useEffect(() => {
    loadPods();
    loadLeaderboard();
  }, [filterType, filterStrategy, searchQuery]);

  useEffect(() => {
    if (selectedPod) {
      loadPodDetails();
      loadVotingSessions();
      loadSocialFeed();
    }
  }, [selectedPod]);

  const callFunction = async (action: string, params: any = {}) => {
    try {
      const response = await fetch(FUNCTION_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`
        },
        body: JSON.stringify({ action, ...params })
      });

      const result = await response.json();
      if (!result.success) {
        throw new Error(result.error || 'Operation failed');
      }
      return result.data;
    } catch (error: any) {
      console.error('Function call error:', error);
      throw error;
    }
  };

  const loadPods = async () => {
    setLoading(true);
    try {
      const filters: any = { limit: 50 };
      if (filterType !== 'all') filters.pod_type = filterType;
      if (filterStrategy !== 'all') filters.strategy = filterStrategy;
      if (searchQuery) filters.search = searchQuery;

      const data = await callFunction('get_pods', filters);
      setPods(data.pods || []);
    } catch (error) {
      console.error('Error loading pods:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadPodDetails = async () => {
    if (!selectedPod) return;
    try {
      const data = await callFunction('get_pod_details', { pod_id: selectedPod.id });
      setPodDetails(data);
    } catch (error) {
      console.error('Error loading pod details:', error);
    }
  };

  const loadVotingSessions = async () => {
    if (!selectedPod) return;
    try {
      const data = await callFunction('get_voting_sessions', { pod_id: selectedPod.id });
      setVotingSessions(data.voting_sessions || []);
    } catch (error) {
      console.error('Error loading voting sessions:', error);
    }
  };

  const loadSocialFeed = async () => {
    if (!selectedPod) return;
    try {
      const data = await callFunction('get_social_feed', { pod_id: selectedPod.id, limit: 50 });
      setSocialFeed(data.feed || []);
    } catch (error) {
      console.error('Error loading social feed:', error);
    }
  };

  const loadLeaderboard = async () => {
    try {
      const data = await callFunction('get_leaderboard', { limit: 100 });
      setLeaderboard(data.leaderboard || []);
    } catch (error) {
      console.error('Error loading leaderboard:', error);
    }
  };

  // ============================================================================
  // ACTION FUNCTIONS
  // ============================================================================

  const handleCreatePod = async (formData: any) => {
    try {
      await callFunction('create_pod', {
        ...formData,
        creator_id: currentUserId
      });
      setShowCreateModal(false);
      loadPods();
      alert('Pod created successfully!');
    } catch (error: any) {
      alert(`Failed to create pod: ${error.message}`);
    }
  };

  const handleJoinPod = async (pod: Pod) => {
    try {
      await callFunction('add_member', {
        pod_id: pod.id,
        user_id: currentUserId,
        username: currentUsername,
        role: 'member',
        investment_amount: pod.min_investment_amount,
        status: pod.pod_type === 'public' ? 'active' : 'pending'
      });
      alert(pod.pod_type === 'public' ? 'Joined pod successfully!' : 'Join request sent!');
      loadPods();
    } catch (error: any) {
      alert(`Failed to join pod: ${error.message}`);
    }
  };

  const handleProposeInvestment = async (formData: any) => {
    if (!selectedPod) return;
    try {
      await callFunction('propose_investment', {
        pod_id: selectedPod.id,
        proposed_by: currentUserId,
        ...formData
      });
      setShowProposeModal(false);
      loadVotingSessions();
      alert('Investment proposal created and voting session started!');
    } catch (error: any) {
      alert(`Failed to propose investment: ${error.message}`);
    }
  };

  const handleCastVote = async (votingSessionId: string, vote: 'for' | 'against' | 'abstain', comment?: string) => {
    try {
      await callFunction('cast_vote', {
        voting_session_id: votingSessionId,
        user_id: currentUserId,
        username: currentUsername,
        vote,
        comment
      });
      loadVotingSessions();
      alert('Vote cast successfully!');
    } catch (error: any) {
      alert(`Failed to cast vote: ${error.message}`);
    }
  };

  const handleCreatePost = async (formData: any) => {
    if (!selectedPod) return;
    try {
      await callFunction('create_post', {
        pod_id: selectedPod.id,
        user_id: currentUserId,
        username: currentUsername,
        ...formData
      });
      loadSocialFeed();
      alert('Post created successfully!');
    } catch (error: any) {
      alert(`Failed to create post: ${error.message}`);
    }
  };

  const handleLikePost = async (postId: string) => {
    try {
      await callFunction('like_post', { post_id: postId });
      loadSocialFeed();
    } catch (error: any) {
      console.error('Failed to like post:', error);
    }
  };

  // ============================================================================
  // RENDER FUNCTIONS
  // ============================================================================

  const renderPodCard = (pod: Pod) => {
    const strategyBadge = STRATEGY_BADGES[pod.investment_strategy] || STRATEGY_BADGES.balanced;
    
    return (
      <div
        key={pod.id}
        className="bg-white border border-gray-200 rounded-lg p-6 hover:shadow-lg transition-shadow cursor-pointer"
        onClick={() => setSelectedPod(pod)}
      >
        {/* Header */}
        <div className="flex items-start justify-between mb-3">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              <h3 className="text-lg font-bold text-gray-900">{pod.name}</h3>
              {pod.is_featured && <span className="text-yellow-500">⭐</span>}
              {pod.leaderboard_rank <= 3 && (
                <span className="px-2 py-0.5 bg-purple-100 text-purple-800 text-xs rounded-full font-medium">
                  #{pod.leaderboard_rank}
                </span>
              )}
            </div>
            <p className="text-sm text-gray-600 line-clamp-2">{pod.description}</p>
          </div>
        </div>

        {/* Badges */}
        <div className="flex flex-wrap gap-2 mb-4">
          <span className={`px-2 py-1 rounded-full text-xs font-medium ${strategyBadge.color}`}>
            {strategyBadge.label}
          </span>
          <span className="px-2 py-1 bg-gray-100 text-gray-700 rounded-full text-xs font-medium">
            {pod.pod_type}
          </span>
          <span className="px-2 py-1 bg-blue-50 text-blue-700 rounded-full text-xs font-medium">
            {pod.member_count}/{pod.max_members} members
          </span>
        </div>

        {/* Metrics */}
        <div className="grid grid-cols-3 gap-3 mb-4">
          <div>
            <div className="text-xs text-gray-500">Total Return</div>
            <div className={`text-lg font-bold ${pod.total_return >= 0 ? 'text-green-600' : 'text-red-600'}`}>
              {pod.total_return >= 0 ? '+' : ''}{pod.total_return.toFixed(1)}%
            </div>
          </div>
          <div>
            <div className="text-xs text-gray-500">Win Rate</div>
            <div className="text-lg font-bold text-gray-900">{pod.win_rate?.toFixed(0)}%</div>
          </div>
          <div>
            <div className="text-xs text-gray-500">Sharpe Ratio</div>
            <div className="text-lg font-bold text-gray-900">{pod.sharpe_ratio?.toFixed(2)}</div>
          </div>
        </div>

        {/* Portfolio Value */}
        <div className="border-t pt-3">
          <div className="flex justify-between items-center">
            <div>
              <div className="text-xs text-gray-500">Portfolio Value</div>
              <div className="text-xl font-bold text-gray-900">
                ${pod.current_value.toLocaleString()}
              </div>
            </div>
            <button
              onClick={(e) => {
                e.stopPropagation();
                handleJoinPod(pod);
              }}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm font-medium"
            >
              Join Pod
            </button>
          </div>
        </div>

        {/* Achievements */}
        {pod.achievement_badges && pod.achievement_badges.length > 0 && (
          <div className="mt-3 flex gap-1">
            {pod.achievement_badges.slice(0, 5).map((badge, idx) => (
              <span key={idx} className="text-lg" title={badge}>
                {badge}
              </span>
            ))}
          </div>
        )}
      </div>
    );
  };

  const renderDiscoverTab = () => (
    <div className="space-y-6">
      {/* Search and Filters */}
      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <div className="flex flex-col md:flex-row gap-4">
          <input
            type="text"
            placeholder="Search pods..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
          >
            <option value="all">All Types</option>
            <option value="public">Public</option>
            <option value="private">Private</option>
            <option value="invite-only">Invite Only</option>
          </select>
          <select
            value={filterStrategy}
            onChange={(e) => setFilterStrategy(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
          >
            <option value="all">All Strategies</option>
            <option value="aggressive">Aggressive</option>
            <option value="moderate">Moderate</option>
            <option value="conservative">Conservative</option>
            <option value="balanced">Balanced</option>
          </select>
          <button
            onClick={() => setShowCreateModal(true)}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium whitespace-nowrap"
          >
            + Create Pod
          </button>
        </div>
      </div>

      {/* Featured Pods */}
      {pods.filter(p => p.is_featured).length > 0 && (
        <div>
          <h2 className="text-xl font-bold text-gray-900 mb-4">🌟 Featured Pods</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {pods.filter(p => p.is_featured).map(renderPodCard)}
          </div>
        </div>
      )}

      {/* All Pods */}
      <div>
        <h2 className="text-xl font-bold text-gray-900 mb-4">All Investment Pods</h2>
        {loading ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading pods...</p>
          </div>
        ) : pods.length === 0 ? (
          <div className="text-center py-12 bg-white border border-gray-200 rounded-lg">
            <p className="text-gray-600">No pods found. Create the first one!</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {pods.map(renderPodCard)}
          </div>
        )}
      </div>
    </div>
  );

  const renderPodDetailsModal = () => {
    if (!selectedPod || !podDetails) return null;

    const { pod, members, investments, activity } = podDetails;

    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-lg shadow-xl max-w-6xl w-full max-h-[90vh] overflow-y-auto">
          {/* Header */}
          <div className="sticky top-0 bg-white border-b border-gray-200 p-6">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <h2 className="text-2xl font-bold text-gray-900 mb-2">{pod.name}</h2>
                <p className="text-gray-600">{pod.description}</p>
              </div>
              <button
                onClick={() => setSelectedPod(null)}
                className="text-gray-400 hover:text-gray-600 text-2xl ml-4"
              >
                ×
              </button>
            </div>
          </div>

          {/* Content */}
          <div className="p-6 space-y-6">
            {/* Key Metrics */}
            <div className="grid grid-cols-4 gap-4">
              <div className="bg-blue-50 rounded-lg p-4">
                <div className="text-sm text-blue-600 mb-1">Total Capital</div>
                <div className="text-2xl font-bold text-blue-900">
                  ${pod.total_capital.toLocaleString()}
                </div>
              </div>
              <div className="bg-green-50 rounded-lg p-4">
                <div className="text-sm text-green-600 mb-1">Current Value</div>
                <div className="text-2xl font-bold text-green-900">
                  ${pod.current_value.toLocaleString()}
                </div>
              </div>
              <div className="bg-purple-50 rounded-lg p-4">
                <div className="text-sm text-purple-600 mb-1">Total Return</div>
                <div className={`text-2xl font-bold ${pod.total_return >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {pod.total_return >= 0 ? '+' : ''}{pod.total_return.toFixed(1)}%
                </div>
              </div>
              <div className="bg-yellow-50 rounded-lg p-4">
                <div className="text-sm text-yellow-600 mb-1">Win Rate</div>
                <div className="text-2xl font-bold text-yellow-900">
                  {pod.win_rate?.toFixed(0)}%
                </div>
              </div>
            </div>

            {/* Members */}
            <div>
              <h3 className="text-lg font-bold text-gray-900 mb-3">Members ({members?.length || 0})</h3>
              <div className="bg-gray-50 rounded-lg p-4 max-h-60 overflow-y-auto">
                {members?.map((member: Member) => (
                  <div key={member.id} className="flex items-center justify-between py-2 border-b border-gray-200 last:border-0">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 font-bold">
                        {member.username.charAt(0)}
                      </div>
                      <div>
                        <div className="font-medium text-gray-900">{member.username}</div>
                        <div className="text-sm text-gray-500">{member.role}</div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-medium text-gray-900">
                        ${member.investment_amount.toLocaleString()}
                      </div>
                      <div className="text-xs text-gray-500">
                        {member.ownership_percentage.toFixed(1)}% ownership
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Investments */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-lg font-bold text-gray-900">Investments ({investments?.length || 0})</h3>
                <button
                  onClick={() => setShowProposeModal(true)}
                  className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 text-sm font-medium"
                >
                  + Propose Investment
                </button>
              </div>
              <div className="space-y-3">
                {investments?.map((inv: Investment) => (
                  <div key={inv.id} className="bg-white border border-gray-200 rounded-lg p-4">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="font-medium text-gray-900">{inv.agent_name}</div>
                        <div className="text-sm text-gray-500">
                          Invested: ${inv.investment_amount.toLocaleString()} • Current: ${inv.current_value.toLocaleString()}
                        </div>
                      </div>
                      <div className="text-right">
                        <div className={`text-lg font-bold ${inv.return_percentage >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                          {inv.return_percentage >= 0 ? '+' : ''}{inv.return_percentage.toFixed(1)}%
                        </div>
                        <span className={`text-xs px-2 py-1 rounded-full ${
                          inv.status === 'active' ? 'bg-green-100 text-green-800' :
                          inv.status === 'voting' ? 'bg-yellow-100 text-yellow-800' :
                          'bg-gray-100 text-gray-800'
                        }`}>
                          {inv.status}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Recent Activity */}
            <div>
              <h3 className="text-lg font-bold text-gray-900 mb-3">Recent Activity</h3>
              <div className="space-y-2 max-h-60 overflow-y-auto">
                {activity?.slice(0, 10).map((post: SocialPost) => (
                  <div key={post.id} className="bg-gray-50 rounded-lg p-3">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-medium text-gray-900">{post.username}</span>
                          <span className="text-xs text-gray-500">
                            {new Date(post.created_at).toLocaleDateString()}
                          </span>
                        </div>
                        {post.title && <div className="font-medium text-gray-900 mb-1">{post.title}</div>}
                        <div className="text-sm text-gray-600">{post.content}</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-4 mt-2 text-xs text-gray-500">
                      <button
                        onClick={() => handleLikePost(post.id)}
                        className="hover:text-red-500"
                      >
                        ❤️ {post.likes_count}
                      </button>
                      <span>💬 {post.comments_count}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const renderVotingTab = () => (
    <div className="space-y-6">
      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <h2 className="text-xl font-bold text-gray-900 mb-4">Active Voting Sessions</h2>
        
        {votingSessions.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-600">No active voting sessions</p>
          </div>
        ) : (
          <div className="space-y-4">
            {votingSessions.map((session) => {
              const timeLeft = new Date(session.ends_at).getTime() - new Date().getTime();
              const hoursLeft = Math.max(0, Math.floor(timeLeft / (1000 * 60 * 60)));
              const votePercentage = session.total_eligible_voters > 0
                ? (session.votes_for / session.total_eligible_voters) * 100
                : 0;
              const hasVoted = session.voters?.some((v: any) => v.user_id === currentUserId);

              return (
                <div key={session.id} className="border border-gray-200 rounded-lg p-6">
                  {/* Header */}
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <h3 className="text-lg font-bold text-gray-900 mb-1">{session.proposal_title}</h3>
                      <p className="text-sm text-gray-600">{session.proposal_description}</p>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                      session.status === 'active' ? 'bg-green-100 text-green-800' :
                      session.status === 'passed' ? 'bg-blue-100 text-blue-800' :
                      'bg-red-100 text-red-800'
                    }`}>
                      {session.status}
                    </span>
                  </div>

                  {/* Vote Progress */}
                  <div className="mb-4">
                    <div className="flex justify-between text-sm mb-2">
                      <span className="text-gray-600">
                        {session.votes_for + session.votes_against + session.votes_abstain} / {session.total_eligible_voters} votes
                      </span>
                      <span className="text-gray-600">
                        {hoursLeft > 0 ? `${hoursLeft}h left` : 'Ended'}
                      </span>
                    </div>
                    <div className="h-3 bg-gray-200 rounded-full overflow-hidden">
                      <div
                        className={`h-full ${votePercentage >= session.threshold_percentage ? 'bg-green-500' : 'bg-blue-500'}`}
                        style={{ width: `${votePercentage}%` }}
                      />
                    </div>
                    <div className="flex justify-between text-xs text-gray-500 mt-1">
                      <span>For: {session.votes_for}</span>
                      <span>Against: {session.votes_against}</span>
                      <span>Abstain: {session.votes_abstain}</span>
                    </div>
                  </div>

                  {/* Voting Buttons */}
                  {session.status === 'active' && !hasVoted && (
                    <div className="flex gap-3">
                      <button
                        onClick={() => handleCastVote(session.id, 'for')}
                        className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 font-medium"
                      >
                        ✓ Vote For
                      </button>
                      <button
                        onClick={() => handleCastVote(session.id, 'against')}
                        className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 font-medium"
                      >
                        ✗ Vote Against
                      </button>
                      <button
                        onClick={() => handleCastVote(session.id, 'abstain')}
                        className="flex-1 px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 font-medium"
                      >
                        ~ Abstain
                      </button>
                    </div>
                  )}

                  {hasVoted && (
                    <div className="text-center py-2 bg-blue-50 text-blue-600 rounded-lg font-medium">
                      ✓ You have voted
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );

  const renderLeaderboardTab = () => (
    <div className="space-y-6">
      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <h2 className="text-xl font-bold text-gray-900 mb-4">🏆 Top Performing Pods</h2>
        
        <div className="space-y-3">
          {leaderboard.map((pod, index) => (
            <div
              key={pod.id}
              className="flex items-center gap-4 p-4 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer"
              onClick={() => setSelectedPod(pod)}
            >
              {/* Rank */}
              <div className={`w-12 h-12 flex items-center justify-center rounded-full font-bold text-lg ${
                index === 0 ? 'bg-yellow-100 text-yellow-800' :
                index === 1 ? 'bg-gray-100 text-gray-800' :
                index === 2 ? 'bg-orange-100 text-orange-800' :
                'bg-gray-50 text-gray-600'
              }`}>
                #{pod.leaderboard_rank}
              </div>

              {/* Pod Info */}
              <div className="flex-1">
                <div className="font-bold text-gray-900">{pod.name}</div>
                <div className="text-sm text-gray-500">
                  {pod.member_count} members • {pod.investment_strategy} strategy
                </div>
              </div>

              {/* Metrics */}
              <div className="text-right">
                <div className={`text-xl font-bold ${pod.total_return >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {pod.total_return >= 0 ? '+' : ''}{pod.total_return.toFixed(1)}%
                </div>
                <div className="text-sm text-gray-500">
                  Sharpe: {pod.sharpe_ratio?.toFixed(2)}
                </div>
              </div>

              {/* Achievements */}
              <div className="flex gap-1">
                {pod.achievement_badges?.slice(0, 3).map((badge, idx) => (
                  <span key={idx} className="text-lg">{badge}</span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  const renderSocialTab = () => (
    <div className="space-y-6">
      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <h2 className="text-xl font-bold text-gray-900 mb-4">Social Feed</h2>
        
        {/* Create Post */}
        <div className="mb-6 pb-6 border-b border-gray-200">
          <textarea
            placeholder="Share your thoughts, recommendations, or achievements..."
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 resize-none"
            rows={3}
          />
          <div className="flex gap-2 mt-2">
            <button
              onClick={() => {
                const content = (document.querySelector('textarea') as HTMLTextAreaElement)?.value;
                if (content && selectedPod) {
                  handleCreatePost({ interaction_type: 'discussion', content });
                  (document.querySelector('textarea') as HTMLTextAreaElement).value = '';
                }
              }}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium"
            >
              Post
            </button>
          </div>
        </div>

        {/* Feed */}
        <div className="space-y-4">
          {socialFeed.map((post) => (
            <div key={post.id} className="border border-gray-200 rounded-lg p-4">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 font-bold flex-shrink-0">
                  {post.username.charAt(0)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-medium text-gray-900">{post.username}</span>
                    <span className="text-xs text-gray-500">
                      {new Date(post.created_at).toLocaleDateString()}
                    </span>
                    {post.is_pinned && <span className="text-yellow-500">📌</span>}
                  </div>
                  {post.title && (
                    <div className="font-bold text-gray-900 mb-2">{post.title}</div>
                  )}
                  <div className="text-gray-700 whitespace-pre-wrap break-words">{post.content}</div>
                  <div className="flex items-center gap-6 mt-3">
                    <button
                      onClick={() => handleLikePost(post.id)}
                      className="flex items-center gap-1 text-sm text-gray-500 hover:text-red-500"
                    >
                      ❤️ {post.likes_count}
                    </button>
                    <button className="flex items-center gap-1 text-sm text-gray-500 hover:text-blue-500">
                      💬 {post.comments_count}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  // ============================================================================
  // MAIN RENDER
  // ============================================================================

  return (
    <div className="p-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">🤝 Investment Pods</h1>
        <p className="text-gray-600">Create investment groups and collectively invest in AI agents</p>
      </div>

      {/* Tabs */}
      <div className="mb-6 border-b border-gray-200">
        <div className="flex gap-6">
          {[
            { id: 'discover', label: '🔍 Discover', icon: '🔍' },
            { id: 'my-pods', label: '👥 My Pods', icon: '👥' },
            { id: 'voting', label: '🗳️ Voting', icon: '🗳️' },
            { id: 'leaderboard', label: '🏆 Leaderboard', icon: '🏆' },
            { id: 'social', label: '💬 Social', icon: '💬' }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`pb-3 px-1 border-b-2 transition-colors font-medium ${
                activeTab === tab.id
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-600 hover:text-gray-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Tab Content */}
      {activeTab === 'discover' && renderDiscoverTab()}
      {activeTab === 'voting' && renderVotingTab()}
      {activeTab === 'leaderboard' && renderLeaderboardTab()}
      {activeTab === 'social' && renderSocialTab()}

      {/* Modals */}
      {selectedPod && renderPodDetailsModal()}
    </div>
  );
};

export default InvestmentPods;
