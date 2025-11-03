// @ts-nocheck
import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import jsPDF from 'jspdf';

interface Vote {
  vote_id: string;
  user_id: string;
  idea_id: string;
  vote_type: 'upvote' | 'downvote';
  created_at: string;
}

interface ExpertReview {
  review_id: string;
  expert_id: string;
  idea_id: string;
  review_score: number;
  review_text: string;
  category: string;
  expertise_match_score: number;
  created_at: string;
}

interface Bounty {
  bounty_id: string;
  idea_id: string;
  bounty_amount: number;
  claimed_by: string | null;
  status: 'available' | 'claimed' | 'distributed' | 'expired';
  expires_at: string;
  created_at: string;
}

interface ValidatorReputation {
  validator_id: string;
  reputation_score: number;
  total_validations: number;
  accuracy_rate: number;
  upvotes_given: number;
  downvotes_given: number;
  reviews_submitted: number;
  bounties_earned: number;
}

interface Comment {
  comment_id: string;
  idea_id: string;
  user_id: string;
  parent_comment_id: string | null;
  comment_text: string;
  upvotes: number;
  is_expert_comment: boolean;
  created_at: string;
}

interface ValidationStatus {
  idea_id: string;
  validation_score: number;
  upvotes: number;
  downvotes: number;
  total_votes: number;
  expert_reviews: number;
  avg_review_score: number;
  reviews: ExpertReview[];
  bounties: Bounty[];
  comments: Comment[];
  total_comments: number;
}

interface AgentIdea {
  idea_id: string;
  idea_name: string;
  description: string;
  category: string;
  status: string;
  created_at: string;
}

const CommunityValidation: React.FC = () => {
  const [ideas, setIdeas] = useState<AgentIdea[]>([]);
  const [selectedIdea, setSelectedIdea] = useState<string>('');
  const [validationStatus, setValidationStatus] = useState<ValidationStatus | null>(null);
  const [leaderboard, setLeaderboard] = useState<ValidatorReputation[]>([]);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<'voting' | 'reviews' | 'bounties' | 'comments' | 'leaderboard'>('voting');
  
  // Form states
  const [reviewScore, setReviewScore] = useState(5);
  const [reviewText, setReviewText] = useState('');
  const [commentText, setCommentText] = useState('');
  const [bountyAmount, setBountyAmount] = useState(100);
  
  const currentUserId = 'demo-user-' + Math.random().toString(36).substring(7);

  useEffect(() => {
    fetchIdeas();
    fetchLeaderboard();
  }, []);

  useEffect(() => {
    if (selectedIdea) {
      fetchValidationStatus();
    }
  }, [selectedIdea]);

  const fetchIdeas = async () => {
    try {
      const { data, error } = await supabase
        .from('agent_ideas')
        .select('*')
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      setIdeas(data || []);
      
      if (data && data.length > 0 && !selectedIdea) {
        setSelectedIdea(data[0].idea_id);
      }
    } catch (error) {
      console.error('Error fetching ideas:', error);
    }
  };

  const fetchValidationStatus = async () => {
    if (!selectedIdea) return;
    
    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke('community-validation', {
        body: {
          action: 'get_validation_status',
          idea_id: selectedIdea
        }
      });
      
      if (error) throw error;
      setValidationStatus(data);
    } catch (error) {
      console.error('Error fetching validation status:', error);
    }
    setLoading(false);
  };

  const exportValidationReport = () => {
    if (!validationStatus || !selectedIdea) return;

    const idea = ideas.find(i => i.idea_id === selectedIdea);
    if (!idea) return;

    const pdf = new jsPDF();
    const pageWidth = pdf.internal.pageSize.getWidth();
    const pageHeight = pdf.internal.pageSize.getHeight();
    let currentY = 20;

    // Helper function to add text with word wrapping
    const addText = (text: string, x: number, y: number, maxWidth: number, fontSize = 12, isBold = false) => {
      pdf.setFontSize(fontSize);
      if (isBold) pdf.setFont('helvetica', 'bold');
      else pdf.setFont('helvetica', 'normal');
      
      const lines = pdf.splitTextToSize(text, maxWidth);
      lines.forEach((line: string, index: number) => {
        pdf.text(line, x, y + (index * fontSize * 0.3));
      });
      return y + (lines.length * fontSize * 0.3);
    };

    // Header
    pdf.setFontSize(20);
    pdf.setFont('helvetica', 'bold');
    pdf.text('Community Validation Report', pageWidth / 2, currentY, { align: 'center' });
    currentY += 20;

    // Divider
    pdf.setLineWidth(0.5);
    pdf.line(20, currentY, pageWidth - 20, currentY);
    currentY += 15;

    // Basic Information
    currentY = addText('VALIDATION SUMMARY', 20, currentY, pageWidth - 40, 16, true);
    currentY += 10;

    currentY = addText(`Idea ID: ${selectedIdea}`, 20, currentY, pageWidth - 40);
    currentY += 8;
    currentY = addText(`Agent Idea: ${idea.id}`, 20, currentY, pageWidth - 40);
    currentY += 8;
    currentY = addText(`Category: ${idea.category}`, 20, currentY, pageWidth - 40);
    currentY += 8;
    currentY = addText(`Total Votes: ${validationStatus.total_votes}`, 20, currentY, pageWidth - 40);
    currentY += 8;
    currentY = addText(`Upvotes: ${validationStatus.upvotes}`, 20, currentY, pageWidth - 40);
    currentY += 8;
    currentY = addText(`Downvotes: ${validationStatus.downvotes}`, 20, currentY, pageWidth - 40);
    
    // Calculate approval percentage
    const approvalPercentage = validationStatus.total_votes > 0 
      ? Math.round((validationStatus.upvotes / validationStatus.total_votes) * 100)
      : 0;
    currentY += 8;
    currentY = addText(`Approval Rate: ${approvalPercentage}%`, 20, currentY, pageWidth - 40);
    currentY += 8;
    currentY = addText(`Generated: ${new Date().toLocaleString()}`, 20, currentY, pageWidth - 40);
    currentY += 20;

    // Voting Summary
    currentY = addText('VOTING SUMMARY', 20, currentY, pageWidth - 40, 16, true);
    currentY += 10;

    if (validationStatus.total_votes > 0) {
      const upvotePercentage = Math.round((validationStatus.upvotes / validationStatus.total_votes) * 100);
      const downvotePercentage = 100 - upvotePercentage;
      
      currentY = addText(`[APPROVED] Community Approval: ${upvotePercentage}% (${validationStatus.upvotes} votes)`, 20, currentY, pageWidth - 40);
      currentY += 8;
      currentY = addText(`[REJECTED] Community Disapproval: ${downvotePercentage}% (${validationStatus.downvotes} votes)`, 20, currentY, pageWidth - 40);
      currentY += 15;
    } else {
      currentY = addText('No votes cast yet. This idea has not been validated by the community.', 20, currentY, pageWidth - 40);
      currentY += 15;
    }

    // Expert Reviews Summary
    if (validationStatus.reviews && validationStatus.reviews.length > 0) {
      currentY = addText('👨‍⚕️ EXPERT REVIEWS', 20, currentY, pageWidth - 40, 16, true);
      currentY += 10;
      
      currentY = addText(`Total Expert Reviews: ${validationStatus.reviews.length}`, 20, currentY, pageWidth - 40);
      currentY += 8;

      const avgScore = validationStatus.reviews.reduce((sum, review) => sum + review.review_score, 0) / validationStatus.reviews.length;
      currentY = addText(`Average Expert Score: ${avgScore.toFixed(1)}/10`, 20, currentY, pageWidth - 40);
      currentY += 8;

      // Top reviews (limit to 3 for brevity)
      const topReviews = validationStatus.reviews.slice(0, 3);
      topReviews.forEach((review, index) => {
        currentY += 10;
        currentY = addText(`Review ${index + 1}: Score ${review.review_score}/10`, 20, currentY, pageWidth - 40);
        currentY += 8;
        if (review.review_text && review.review_text.length > 0) {
          const reviewText = review.review_text.length > 200 ? review.review_text.substring(0, 200) + '...' : review.review_text;
          currentY = addText(`"${reviewText}"`, 20, currentY, pageWidth - 40);
        }
      });
      currentY += 15;
    }

    // Bounty Summary
    if (validationStatus.bounties && validationStatus.bounties.length > 0) {
      currentY = addText('🎯 BOUNTY PROGRAM', 20, currentY, pageWidth - 40, 16, true);
      currentY += 10;
      
      const totalBounties = validationStatus.bounties.length;
      const claimedBounties = validationStatus.bounties.filter(b => b.status === 'claimed').length;
      const availableBounties = validationStatus.bounties.filter(b => b.status === 'available').length;
      
      currentY = addText(`Total Bounties: ${totalBounties}`, 20, currentY, pageWidth - 40);
      currentY += 8;
      currentY = addText(`Claimed: ${claimedBounties}`, 20, currentY, pageWidth - 40);
      currentY += 8;
      currentY = addText(`Available: ${availableBounties}`, 20, currentY, pageWidth - 40);
      currentY += 20;
    }

    // Recommendation
    currentY = addText('COMMUNITY RECOMMENDATION', 20, currentY, pageWidth - 40, 16, true);
    currentY += 10;

    let recommendation = '';
    if (approvalPercentage >= 70) {
      recommendation = 'Strong Community Support: This idea has received strong community approval and should be considered for development.';
    } else if (approvalPercentage >= 50) {
      recommendation = 'Moderate Community Support: The idea shows promise but may benefit from community feedback improvements.';
    } else if (approvalPercentage >= 30) {
      recommendation = 'Weak Community Support: Significant concerns exist. Consider addressing community feedback before proceeding.';
    } else if (validationStatus.total_votes > 0) {
      recommendation = 'Low Community Support: The community has significant concerns about this idea. Consider major revisions or pivot.';
    } else {
      recommendation = 'No Validation Yet: This idea has not been validated by the community. Consider initiating community discussion.';
    }

    currentY = addText(recommendation, 20, currentY, pageWidth - 40, 12);
    currentY += 20;

    // Footer
    pdf.setFontSize(10);
    pdf.setTextColor(100);
    pdf.text(`Generated on: ${new Date().toLocaleString()}`, 20, pageHeight - 15);
    pdf.text('STOCKON AI Agent Platform', pageWidth - 20, pageHeight - 15, { align: 'right' });

    // Save PDF
    pdf.save(`community-validation-report-${selectedIdea}.pdf`);
  };

  const fetchLeaderboard = async () => {
    try {
      const { data, error } = await supabase
        .from('validator_reputation')
        .select('*')
        .order('reputation_score', { ascending: false })
        .limit(10);
      
      if (error) throw error;
      setLeaderboard(data || []);
    } catch (error) {
      console.error('Error fetching leaderboard:', error);
    }
  };

  const handleVote = async (voteType: 'upvote' | 'downvote') => {
    try {
      const { data, error } = await supabase.functions.invoke('community-validation', {
        body: {
          action: 'vote_idea',
          user_id: currentUserId,
          idea_id: selectedIdea,
          vote_type: voteType
        }
      });
      
      if (error) throw error;
      await fetchValidationStatus();
      await fetchLeaderboard();
    } catch (error) {
      console.error('Error voting:', error);
    }
  };

  const handleSubmitReview = async () => {
    if (!reviewText.trim()) {
      alert('Please enter review text');
      return;
    }

    try {
      const { data, error } = await supabase.functions.invoke('community-validation', {
        body: {
          action: 'submit_feedback',
          expert_id: currentUserId,
          idea_id: selectedIdea,
          review_score: reviewScore,
          review_text: reviewText
        }
      });
      
      if (error) throw error;
      setReviewText('');
      setReviewScore(5);
      await fetchValidationStatus();
      await fetchLeaderboard();
    } catch (error) {
      console.error('Error submitting review:', error);
    }
  };

  const handleSubmitComment = async () => {
    if (!commentText.trim()) {
      alert('Please enter comment text');
      return;
    }

    try {
      const { data, error } = await supabase.functions.invoke('community-validation', {
        body: {
          action: 'submit_comment',
          user_id: currentUserId,
          idea_id: selectedIdea,
          comment_text: commentText
        }
      });
      
      if (error) throw error;
      setCommentText('');
      await fetchValidationStatus();
    } catch (error) {
      console.error('Error submitting comment:', error);
    }
  };

  const handleCreateBounty = async () => {
    if (bountyAmount <= 0) {
      alert('Please enter a valid bounty amount');
      return;
    }

    try {
      const { data, error } = await supabase.functions.invoke('community-validation', {
        body: {
          action: 'create_bounty',
          idea_id: selectedIdea,
          bounty_amount: bountyAmount
        }
      });
      
      if (error) throw error;
      setBountyAmount(100);
      await fetchValidationStatus();
    } catch (error) {
      console.error('Error creating bounty:', error);
    }
  };

  const handleClaimBounty = async (bountyId: string) => {
    try {
      const { data, error } = await supabase.functions.invoke('community-validation', {
        body: {
          action: 'distribute_bounty',
          bounty_id: bountyId,
          validator_id: currentUserId
        }
      });
      
      if (error) throw error;
      await fetchValidationStatus();
      await fetchLeaderboard();
    } catch (error) {
      console.error('Error claiming bounty:', error);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'available': return 'text-green-600';
      case 'claimed': return 'text-yellow-600';
      case 'distributed': return 'text-blue-600';
      case 'expired': return 'text-gray-600';
      default: return 'text-gray-600';
    }
  };

  const getRiskLevelColor = (score: number) => {
    if (score >= 7) return 'text-green-600';
    if (score >= 4) return 'text-yellow-600';
    return 'text-red-600';
  };

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      <h2 className="text-2xl font-bold mb-6 text-gray-800">Community Validation Layer</h2>

      {/* Idea Selector */}
      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Select Agent Idea
        </label>
        <select
          value={selectedIdea}
          onChange={(e) => setSelectedIdea(e.target.value)}
          className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500"
        >
          {ideas.map((idea) => (
            <option key={idea.idea_id} value={idea.idea_id}>
              {idea.idea_name} ({idea.category})
            </option>
          ))}
        </select>
      </div>

      {/* Validation Summary */}
      {validationStatus && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-4 rounded-lg">
            <div className="text-sm text-blue-600 font-medium">Validation Score</div>
            <div className={`text-3xl font-bold ${getRiskLevelColor(validationStatus.validation_score)}`}>
              {validationStatus.validation_score.toFixed(1)}
            </div>
          </div>
          <div className="bg-gradient-to-br from-green-50 to-green-100 p-4 rounded-lg">
            <div className="text-sm text-green-600 font-medium">Community Votes</div>
            <div className="text-3xl font-bold text-green-600">
              {validationStatus.upvotes} / {validationStatus.downvotes}
            </div>
            <div className="text-xs text-gray-500">Upvotes / Downvotes</div>
          </div>
          <div className="bg-gradient-to-br from-purple-50 to-purple-100 p-4 rounded-lg">
            <div className="text-sm text-purple-600 font-medium">Expert Reviews</div>
            <div className="text-3xl font-bold text-purple-600">
              {validationStatus.expert_reviews}
            </div>
            <div className="text-xs text-gray-500">Avg: {validationStatus.avg_review_score.toFixed(1)}/10</div>
          </div>
          <div className="bg-gradient-to-br from-orange-50 to-orange-100 p-4 rounded-lg">
            <div className="text-sm text-orange-600 font-medium">Total Comments</div>
            <div className="text-3xl font-bold text-orange-600">
              {validationStatus.total_comments}
            </div>
          </div>
        </div>
      )}

      {/* Tab Navigation */}
      <div className="flex border-b border-gray-200 mb-6">
        {['voting', 'reviews', 'bounties', 'comments', 'leaderboard'].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab as any)}
            className={`px-6 py-3 font-medium capitalize ${
              activeTab === tab
                ? 'border-b-2 border-blue-500 text-blue-600'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Voting Tab */}
      {activeTab === 'voting' && (
        <div>
          <div className="flex gap-4 mb-6">
            <button
              onClick={() => handleVote('upvote')}
              className="flex-1 bg-green-500 text-white px-6 py-3 rounded-lg hover:bg-green-600 transition flex items-center justify-center gap-2"
            >
              <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-8.707l-3-3a1 1 0 00-1.414 0l-3 3a1 1 0 001.414 1.414L9 9.414V13a1 1 0 102 0V9.414l1.293 1.293a1 1 0 001.414-1.414z" clipRule="evenodd" />
              </svg>
              Upvote Idea
            </button>
            <button
              onClick={() => handleVote('downvote')}
              className="flex-1 bg-red-500 text-white px-6 py-3 rounded-lg hover:bg-red-600 transition flex items-center justify-center gap-2"
            >
              <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-11a1 1 0 10-2 0v3.586L7.707 9.293a1 1 0 00-1.414 1.414l3 3a1 1 0 001.414 0l3-3a1 1 0 00-1.414-1.414L11 10.586V7z" clipRule="evenodd" />
              </svg>
              Downvote Idea
            </button>
          </div>

          {validationStatus && validationStatus.total_votes > 0 && (
            <div className="bg-gray-50 p-4 rounded-lg">
              <h3 className="font-semibold mb-2">Vote Distribution</h3>
              <div className="flex items-center gap-2">
                <div className="flex-1 bg-gray-200 rounded-full h-6 overflow-hidden">
                  <div
                    className="bg-green-500 h-full flex items-center justify-end px-2 text-white text-xs font-semibold"
                    style={{
                      width: `${(validationStatus.upvotes / validationStatus.total_votes) * 100}%`
                    }}
                  >
                    {validationStatus.upvotes > 0 && `${Math.round((validationStatus.upvotes / validationStatus.total_votes) * 100)}%`}
                  </div>
                </div>
                <span className="text-sm text-gray-600">
                  {validationStatus.total_votes} votes
                </span>
              </div>
            </div>
          )}

          {/* Export Button */}
          {validationStatus && validationStatus.total_votes > 0 && (
            <div className="mt-4 text-center">
              <button
                onClick={exportValidationReport}
                className="bg-blue-100 px-6 py-2 rounded hover:bg-blue-200 font-medium"
              >
                📄 Export PDF Report
              </button>
            </div>
          )}
        </div>
      )}

      {/* Reviews Tab */}
      {activeTab === 'reviews' && (
        <div>
          <div className="mb-6 bg-gray-50 p-4 rounded-lg">
            <h3 className="font-semibold mb-4">Submit Expert Review</h3>
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Review Score (1-10)
              </label>
              <input
                type="range"
                min="1"
                max="10"
                value={reviewScore}
                onChange={(e) => setReviewScore(parseInt(e.target.value))}
                className="w-full"
              />
              <div className="text-center text-2xl font-bold text-blue-600">{reviewScore}/10</div>
            </div>
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Review Text
              </label>
              <textarea
                value={reviewText}
                onChange={(e) => setReviewText(e.target.value)}
                rows={4}
                className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500"
                placeholder="Provide detailed feedback about this idea..."
              />
            </div>
            <button
              onClick={handleSubmitReview}
              className="bg-blue-500 text-white px-6 py-2 rounded-lg hover:bg-blue-600 transition"
            >
              Submit Review
            </button>
          </div>

          {validationStatus && validationStatus.reviews.length > 0 && (
            <div>
              <h3 className="font-semibold mb-3">Expert Reviews ({validationStatus.reviews.length})</h3>
              <div className="space-y-4">
                {validationStatus.reviews.map((review) => (
                  <div key={review.review_id} className="bg-white border border-gray-200 p-4 rounded-lg">
                    <div className="flex justify-between items-start mb-2">
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-gray-700">Expert Review</span>
                        <span className="px-2 py-1 bg-blue-100 text-blue-700 text-xs rounded-full">
                          {review.category}
                        </span>
                      </div>
                      <div className="text-2xl font-bold text-blue-600">{review.review_score}/10</div>
                    </div>
                    <p className="text-gray-600 mb-2">{review.review_text}</p>
                    <div className="text-xs text-gray-500">
                      Match Score: {(review.expertise_match_score * 100).toFixed(0)}% | 
                      {new Date(review.created_at).toLocaleDateString()}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Bounties Tab */}
      {activeTab === 'bounties' && (
        <div>
          <div className="mb-6 bg-gray-50 p-4 rounded-lg">
            <h3 className="font-semibold mb-4">Create Validation Bounty</h3>
            <div className="flex gap-4">
              <div className="flex-1">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Bounty Amount ($)
                </label>
                <input
                  type="number"
                  value={bountyAmount}
                  onChange={(e) => setBountyAmount(parseFloat(e.target.value))}
                  className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500"
                  min="0"
                  step="10"
                />
              </div>
              <div className="flex items-end">
                <button
                  onClick={handleCreateBounty}
                  className="bg-green-500 text-white px-6 py-2 rounded-lg hover:bg-green-600 transition"
                >
                  Create Bounty
                </button>
              </div>
            </div>
          </div>

          {validationStatus && validationStatus.bounties.length > 0 && (
            <div>
              <h3 className="font-semibold mb-3">Available Bounties ({validationStatus.bounties.length})</h3>
              <div className="space-y-3">
                {validationStatus.bounties.map((bounty) => (
                  <div key={bounty.bounty_id} className="bg-white border border-gray-200 p-4 rounded-lg flex justify-between items-center">
                    <div>
                      <div className="text-2xl font-bold text-green-600">${bounty.bounty_amount.toFixed(2)}</div>
                      <div className={`text-sm font-medium ${getStatusColor(bounty.status)}`}>
                        Status: {bounty.status.toUpperCase()}
                      </div>
                      <div className="text-xs text-gray-500">
                        Expires: {new Date(bounty.expires_at).toLocaleDateString()}
                      </div>
                    </div>
                    {bounty.status === 'available' && (
                      <button
                        onClick={() => handleClaimBounty(bounty.bounty_id)}
                        className="bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600 transition"
                      >
                        Claim Bounty
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Comments Tab */}
      {activeTab === 'comments' && (
        <div>
          <div className="mb-6 bg-gray-50 p-4 rounded-lg">
            <h3 className="font-semibold mb-4">Add Comment</h3>
            <textarea
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              rows={3}
              className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 mb-3"
              placeholder="Share your thoughts..."
            />
            <button
              onClick={handleSubmitComment}
              className="bg-blue-500 text-white px-6 py-2 rounded-lg hover:bg-blue-600 transition"
            >
              Post Comment
            </button>
          </div>

          {validationStatus && validationStatus.comments.length > 0 && (
            <div>
              <h3 className="font-semibold mb-3">Comments ({validationStatus.total_comments})</h3>
              <div className="space-y-3">
                {validationStatus.comments.map((comment) => (
                  <div key={comment.comment_id} className="bg-white border border-gray-200 p-4 rounded-lg">
                    <div className="flex justify-between items-start mb-2">
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-gray-700">User</span>
                        {comment.is_expert_comment && (
                          <span className="px-2 py-1 bg-purple-100 text-purple-700 text-xs rounded-full">
                            Expert
                          </span>
                        )}
                      </div>
                      <div className="text-sm text-gray-500">
                        {new Date(comment.created_at).toLocaleDateString()}
                      </div>
                    </div>
                    <p className="text-gray-600">{comment.comment_text}</p>
                    <div className="mt-2 text-xs text-gray-500">
                      {comment.upvotes} upvotes
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Leaderboard Tab */}
      {activeTab === 'leaderboard' && (
        <div>
          <h3 className="font-semibold mb-4">Top Validators</h3>
          <div className="bg-white rounded-lg overflow-hidden border border-gray-200">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Rank</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Reputation</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Validations</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Accuracy</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Reviews</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Bounties Earned</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {leaderboard.map((validator, index) => (
                  <tr key={validator.validator_id} className={index < 3 ? 'bg-yellow-50' : ''}>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`font-bold ${index === 0 ? 'text-yellow-500 text-xl' : index === 1 ? 'text-gray-400 text-lg' : index === 2 ? 'text-orange-400' : 'text-gray-600'}`}>
                        #{index + 1}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="text-lg font-bold text-blue-600">
                        {validator.reputation_score.toFixed(0)}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-gray-600">
                      {validator.total_validations}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`font-medium ${getRiskLevelColor(validator.accuracy_rate / 10)}`}>
                        {validator.accuracy_rate.toFixed(1)}%
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-gray-600">
                      {validator.reviews_submitted}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="text-green-600 font-semibold">
                        ${validator.bounties_earned.toFixed(2)}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {loading && (
        <div className="text-center py-8">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
        </div>
      )}
    </div>
  );
};

export default CommunityValidation;
