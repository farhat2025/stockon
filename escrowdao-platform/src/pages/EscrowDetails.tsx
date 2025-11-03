import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useEscrow } from '../hooks/useEscrow';
import { useAuth } from '../contexts/AuthContext';
import { EscrowWithDetails } from '../types';
import toast from 'react-hot-toast';
import { blockchainService } from '../services/blockchain.service';

const EscrowDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { getEscrowDetails, approveEscrow, disputeEscrow, refundEscrow } = useEscrow();
  const [escrow, setEscrow] = useState<EscrowWithDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [showDisputeModal, setShowDisputeModal] = useState(false);
  const [disputeReason, setDisputeReason] = useState('');

  useEffect(() => {
    loadEscrowDetails();
  }, [id]);

  const loadEscrowDetails = async () => {
    if (!id) return;
    try {
      setLoading(true);
      const data = await getEscrowDetails(id);
      setEscrow(data);
    } catch (error) {
      toast.error('Failed to load escrow details');
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async () => {
    if (!escrow || !id) return;
    try {
      setActionLoading(true);
      await approveEscrow(id);
      toast.success('Escrow approved successfully');
      await loadEscrowDetails();
    } catch (error: any) {
      toast.error(error.message || 'Failed to approve escrow');
    } finally {
      setActionLoading(false);
    }
  };

  const handleDispute = async () => {
    if (!escrow || !id || !disputeReason.trim()) {
      toast.error('Please provide a reason for the dispute');
      return;
    }
    try {
      setActionLoading(true);
      await disputeEscrow(id, disputeReason);
      toast.success('Dispute raised successfully');
      setShowDisputeModal(false);
      await loadEscrowDetails();
    } catch (error: any) {
      toast.error(error.message || 'Failed to raise dispute');
    } finally {
      setActionLoading(false);
    }
  };

  const handleRefund = async () => {
    if (!escrow || !id) return;
    try {
      setActionLoading(true);
      await refundEscrow(id);
      toast.success('Refund initiated successfully');
      await loadEscrowDetails();
    } catch (error: any) {
      toast.error(error.message || 'Failed to initiate refund');
    } finally {
      setActionLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      pending: 'bg-yellow-100 text-yellow-800 border-yellow-300',
      active: 'bg-blue-100 text-blue-800 border-blue-300',
      completed: 'bg-green-100 text-green-800 border-green-300',
      disputed: 'bg-red-100 text-red-800 border-red-300',
      cancelled: 'bg-gray-100 text-gray-800 border-gray-300',
      refunded: 'bg-purple-100 text-purple-800 border-purple-300',
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 p-6 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mb-4"></div>
          <p className="text-gray-600">Loading escrow details...</p>
        </div>
      </div>
    );
  }

  if (!escrow) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 p-6">
        <div className="max-w-4xl mx-auto text-center py-12">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Escrow Not Found</h2>
          <button
            onClick={() => navigate('/dashboard')}
            className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  const isSender = user?.id === escrow.sender_id;
  const isReceiver = user?.id === escrow.receiver_id;
  const canApprove = (isSender || isReceiver) && escrow.status === 'pending';
  const canDispute = (isSender || isReceiver) && ['pending', 'active'].includes(escrow.status);
  const canRefund = isSender && escrow.status === 'disputed';

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 p-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <button
            onClick={() => navigate('/dashboard')}
            className="text-blue-600 hover:text-blue-700 font-medium mb-4 flex items-center"
          >
            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Back to Dashboard
          </button>
          <h1 className="text-3xl font-bold text-gray-900">Escrow Details</h1>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Details */}
          <div className="lg:col-span-2 space-y-6">
            {/* Overview Card */}
            <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
              <div className="flex justify-between items-start mb-6">
                <div>
                  <h2 className="text-2xl font-bold text-gray-900 mb-2">
                    {escrow.description || 'Untitled Escrow'}
                  </h2>
                  <p className="text-gray-600">ID: {escrow.id.slice(0, 8)}...</p>
                </div>
                <span
                  className={`px-4 py-2 rounded-full text-sm font-semibold border-2 ${getStatusColor(
                    escrow.status
                  )}`}
                >
                  {escrow.status.toUpperCase()}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-6 mb-6">
                <div>
                  <div className="text-sm text-gray-600 mb-1">Amount</div>
                  <div className="text-3xl font-bold text-gray-900">
                    {Number(escrow.amount).toFixed(2)}
                  </div>
                  <div className="text-sm text-gray-600">{escrow.token}</div>
                </div>
                <div>
                  <div className="text-sm text-gray-600 mb-1">Duration</div>
                  <div className="text-3xl font-bold text-gray-900">{escrow.duration_days}</div>
                  <div className="text-sm text-gray-600">days</div>
                </div>
              </div>

              {escrow.expires_at && (
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
                  <div className="flex items-center">
                    <svg className="w-5 h-5 text-yellow-600 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <span className="text-sm font-medium text-yellow-800">
                      Expires on {new Date(escrow.expires_at).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              )}

              {/* Blockchain Info */}
              {escrow.blockchain_tx_hash && (
                <div className="bg-gray-50 rounded-lg p-4">
                  <div className="text-sm text-gray-600 mb-2">Blockchain Transaction</div>
                  <a
                    href={blockchainService.getExplorerUrl(escrow.blockchain_tx_hash)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-600 hover:text-blue-700 font-mono text-sm break-all"
                  >
                    {escrow.blockchain_tx_hash}
                  </a>
                </div>
              )}
            </div>

            {/* Parties */}
            <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Parties</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="border border-gray-200 rounded-lg p-4">
                  <div className="text-sm text-gray-600 mb-2">Sender</div>
                  <div className="font-medium text-gray-900">
                    {escrow.sender?.username || 'Unknown'}
                  </div>
                  <div className="text-xs text-gray-500 font-mono mt-1">
                    {escrow.sender?.wallet_address.slice(0, 10)}...
                  </div>
                </div>
                <div className="border border-gray-200 rounded-lg p-4">
                  <div className="text-sm text-gray-600 mb-2">Receiver</div>
                  <div className="font-medium text-gray-900">
                    {escrow.receiver?.username || 'Unknown'}
                  </div>
                  <div className="text-xs text-gray-500 font-mono mt-1">
                    {escrow.receiver_address.slice(0, 10)}...
                  </div>
                </div>
              </div>
            </div>

            {/* Conditions */}
            {escrow.conditions && escrow.conditions.length > 0 && (
              <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">
                  Conditions ({escrow.conditions.length})
                </h3>
                <div className="space-y-3">
                  {escrow.conditions.map((condition) => (
                    <div
                      key={condition.id}
                      className={`p-4 rounded-lg border ${
                        condition.is_verified
                          ? 'bg-green-50 border-green-200'
                          : 'bg-gray-50 border-gray-200'
                      }`}
                    >
                      <div className="flex items-start justify-between">
                        <p className="text-gray-900 flex-1">{condition.condition_text}</p>
                        {condition.is_verified && (
                          <span className="ml-4 px-3 py-1 bg-green-100 text-green-800 text-xs font-semibold rounded-full">
                            Verified
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Timeline */}
            <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Activity Timeline</h3>
              <div className="space-y-4">
                {escrow.audit_logs && escrow.audit_logs.length > 0 ? (
                  escrow.audit_logs.map((log, index) => (
                    <div key={log.id} className="flex">
                      <div className="flex flex-col items-center mr-4">
                        <div className="w-3 h-3 bg-blue-600 rounded-full"></div>
                        {index < escrow.audit_logs!.length - 1 && (
                          <div className="w-0.5 h-full bg-gray-300 mt-2"></div>
                        )}
                      </div>
                      <div className="pb-8 flex-1">
                        <div className="text-sm font-medium text-gray-900">
                          {log.event_type.replace(/_/g, ' ').toUpperCase()}
                        </div>
                        <div className="text-xs text-gray-500 mt-1">
                          {new Date(log.created_at).toLocaleString()}
                        </div>
                        {log.event_data && (
                          <div className="text-sm text-gray-700 mt-2">
                            {JSON.stringify(log.event_data)}
                          </div>
                        )}
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-gray-500 text-center py-4">No activity yet</p>
                )}
              </div>
            </div>
          </div>

          {/* Actions Sidebar */}
          <div className="space-y-6">
            <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100 sticky top-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Actions</h3>
              <div className="space-y-3">
                {canApprove && (
                  <button
                    onClick={handleApprove}
                    disabled={actionLoading}
                    className="w-full px-4 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50"
                  >
                    Approve Release
                  </button>
                )}
                {canDispute && (
                  <button
                    onClick={() => setShowDisputeModal(true)}
                    disabled={actionLoading}
                    className="w-full px-4 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50"
                  >
                    Raise Dispute
                  </button>
                )}
                {canRefund && (
                  <button
                    onClick={handleRefund}
                    disabled={actionLoading}
                    className="w-full px-4 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors disabled:opacity-50"
                  >
                    Initiate Refund
                  </button>
                )}
              </div>

              {escrow.require_dao_approval && (
                <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                  <div className="flex items-center text-sm text-blue-800">
                    <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <span className="font-medium">DAO Approval Required</span>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Dispute Modal */}
        {showDisputeModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-6 z-50">
            <div className="bg-white rounded-xl shadow-2xl p-6 max-w-md w-full">
              <h3 className="text-xl font-bold text-gray-900 mb-4">Raise Dispute</h3>
              <p className="text-gray-600 mb-4">
                Please provide a detailed reason for raising this dispute.
              </p>
              <textarea
                value={disputeReason}
                onChange={(e) => setDisputeReason(e.target.value)}
                placeholder="Enter dispute reason..."
                rows={4}
                className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-red-500 mb-4"
              />
              <div className="flex gap-3">
                <button
                  onClick={() => setShowDisputeModal(false)}
                  className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  onClick={handleDispute}
                  disabled={actionLoading || !disputeReason.trim()}
                  className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50"
                >
                  {actionLoading ? 'Submitting...' : 'Submit Dispute'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default EscrowDetails;
