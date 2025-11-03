import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useEscrow } from '../hooks/useEscrow';
import { useAuth } from '../contexts/AuthContext';
import { Escrow } from '../types';

const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { escrows, loading } = useEscrow();
  const [filter, setFilter] = useState<'all' | 'sent' | 'received'>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredEscrows = useMemo(() => {
    let filtered = escrows;

    // Filter by sent/received
    if (filter === 'sent') {
      filtered = filtered.filter(e => e.sender_id === user?.id);
    } else if (filter === 'received') {
      filtered = filtered.filter(e => e.receiver_id === user?.id);
    }

    // Filter by status
    if (statusFilter !== 'all') {
      filtered = filtered.filter(e => e.status === statusFilter);
    }

    // Search filter
    if (searchQuery) {
      filtered = filtered.filter(e =>
        e.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        e.receiver_address.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    return filtered;
  }, [escrows, filter, statusFilter, searchQuery, user]);

  const statistics = useMemo(() => {
    const total = escrows.length;
    const active = escrows.filter(e => e.status === 'active' || e.status === 'pending').length;
    const completed = escrows.filter(e => e.status === 'completed').length;
    const disputed = escrows.filter(e => e.status === 'disputed').length;

    const totalValue = escrows.reduce((sum, e) => sum + Number(e.amount), 0);

    return { total, active, completed, disputed, totalValue };
  }, [escrows]);

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      pending: 'bg-yellow-100 text-yellow-800 border-yellow-200',
      active: 'bg-blue-100 text-blue-800 border-blue-200',
      completed: 'bg-green-100 text-green-800 border-green-200',
      disputed: 'bg-red-100 text-red-800 border-red-200',
      cancelled: 'bg-gray-100 text-gray-800 border-gray-200',
      refunded: 'bg-purple-100 text-purple-800 border-purple-200',
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Dashboard</h1>
          <p className="text-gray-600">Manage your escrow transactions</p>
        </div>

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
            <div className="text-sm text-gray-600 mb-1">Total Escrows</div>
            <div className="text-3xl font-bold text-gray-900">{statistics.total}</div>
          </div>
          <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
            <div className="text-sm text-gray-600 mb-1">Active</div>
            <div className="text-3xl font-bold text-blue-600">{statistics.active}</div>
          </div>
          <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
            <div className="text-sm text-gray-600 mb-1">Completed</div>
            <div className="text-3xl font-bold text-green-600">{statistics.completed}</div>
          </div>
          <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
            <div className="text-sm text-gray-600 mb-1">Disputed</div>
            <div className="text-3xl font-bold text-red-600">{statistics.disputed}</div>
          </div>
          <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
            <div className="text-sm text-gray-600 mb-1">Total Value</div>
            <div className="text-3xl font-bold text-purple-600">
              {statistics.totalValue.toFixed(2)}
            </div>
            <div className="text-xs text-gray-500 mt-1">USDT</div>
          </div>
        </div>

        {/* Filters and Create Button */}
        <div className="bg-white rounded-xl shadow-lg p-6 mb-6 border border-gray-100">
          <div className="flex flex-col md:flex-row gap-4 justify-between items-start md:items-center">
            <div className="flex flex-wrap gap-3">
              <button
                onClick={() => setFilter('all')}
                className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                  filter === 'all'
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                All
              </button>
              <button
                onClick={() => setFilter('sent')}
                className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                  filter === 'sent'
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                Sent
              </button>
              <button
                onClick={() => setFilter('received')}
                className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                  filter === 'received'
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                Received
              </button>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-4 py-2 rounded-lg border border-gray-300 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="all">All Status</option>
                <option value="pending">Pending</option>
                <option value="active">Active</option>
                <option value="completed">Completed</option>
                <option value="disputed">Disputed</option>
              </select>
            </div>
            <button
              onClick={() => navigate('/create')}
              className="px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg font-semibold hover:from-blue-700 hover:to-purple-700 transition-all shadow-lg"
            >
              Create Escrow
            </button>
          </div>
          <div className="mt-4">
            <input
              type="text"
              placeholder="Search by description or address..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        {/* Escrow List */}
        {loading ? (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            <p className="mt-4 text-gray-600">Loading escrows...</p>
          </div>
        ) : filteredEscrows.length === 0 ? (
          <div className="bg-white rounded-xl shadow-lg p-12 text-center border border-gray-100">
            <p className="text-gray-600 text-lg mb-4">No escrows found</p>
            <button
              onClick={() => navigate('/create')}
              className="px-6 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition-colors"
            >
              Create Your First Escrow
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4">
            {filteredEscrows.map((escrow) => (
              <div
                key={escrow.id}
                onClick={() => navigate(`/escrow/${escrow.id}`)}
                className="bg-white rounded-xl shadow-lg p-6 border border-gray-100 hover:shadow-xl transition-all cursor-pointer"
              >
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-1">
                      {escrow.description || 'Untitled Escrow'}
                    </h3>
                    <p className="text-sm text-gray-500">
                      To: {escrow.receiver_address.slice(0, 10)}...
                    </p>
                  </div>
                  <span
                    className={`px-3 py-1 rounded-full text-sm font-medium border ${getStatusColor(
                      escrow.status
                    )}`}
                  >
                    {escrow.status.toUpperCase()}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <div>
                    <div className="text-2xl font-bold text-gray-900">
                      {Number(escrow.amount).toFixed(2)} {escrow.token}
                    </div>
                    <div className="text-sm text-gray-500 mt-1">
                      Created {new Date(escrow.created_at).toLocaleDateString()}
                    </div>
                  </div>
                  {escrow.expires_at && (
                    <div className="text-right">
                      <div className="text-sm text-gray-600">Expires</div>
                      <div className="text-sm font-medium text-gray-900">
                        {new Date(escrow.expires_at).toLocaleDateString()}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
