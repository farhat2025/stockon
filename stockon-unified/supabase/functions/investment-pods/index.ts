// ============================================================================
// INVESTMENT PODS EDGE FUNCTION
// Social Investing Platform for Collective AI Agent Investments
// ============================================================================

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.39.3';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, GET, OPTIONS, PUT, DELETE, PATCH',
  'Access-Control-Max-Age': '86400',
};

interface Pod {
  id?: string;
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
}

interface Member {
  pod_id: string;
  user_id: string;
  username: string;
  role: 'creator' | 'admin' | 'member' | 'pending';
  investment_amount: number;
  status: string;
}

interface Investment {
  pod_id: string;
  agent_id: string;
  agent_name: string;
  investment_type: string;
  investment_amount: number;
  proposed_by: string;
}

interface Vote {
  voting_session_id: string;
  user_id: string;
  username: string;
  vote: 'for' | 'against' | 'abstain';
  comment?: string;
}

interface SocialPost {
  pod_id: string;
  interaction_type: 'discussion' | 'comment' | 'recommendation' | 'share' | 'like' | 'achievement' | 'announcement';
  user_id: string;
  username: string;
  title?: string;
  content: string;
  related_investment_id?: string;
}

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

function successResponse(data: any) {
  return new Response(JSON.stringify({ success: true, data }), {
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    status: 200,
  });
}

function errorResponse(message: string, status = 400) {
  return new Response(JSON.stringify({ success: false, error: message }), {
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    status,
  });
}

// ============================================================================
// POD MANAGEMENT FUNCTIONS
// ============================================================================

async function createPod(supabase: any, podData: Pod) {
  try {
    // Create the pod
    const { data: pod, error: podError } = await supabase
      .from('investment_pods')
      .insert([{
        name: podData.name,
        description: podData.description,
        creator_id: podData.creator_id,
        pod_type: podData.pod_type,
        investment_strategy: podData.investment_strategy,
        min_investment_amount: podData.min_investment_amount,
        max_members: podData.max_members,
        voting_threshold: podData.voting_threshold,
        voting_period_hours: podData.voting_period_hours,
        require_unanimous: podData.require_unanimous || false,
        allow_member_proposals: podData.allow_member_proposals !== false,
        status: 'active',
      }])
      .select()
      .single();

    if (podError) throw podError;

    // Add creator as admin member
    const { error: memberError } = await supabase
      .from('pod_members')
      .insert([{
        pod_id: pod.id,
        user_id: podData.creator_id,
        username: 'Creator',
        role: 'creator',
        investment_amount: 0,
        status: 'active',
      }]);

    if (memberError) throw memberError;

    return { pod, message: 'Pod created successfully' };
  } catch (error: any) {
    throw new Error(`Failed to create pod: ${error.message}`);
  }
}

async function getPods(supabase: any, filters: any) {
  try {
    let query = supabase
      .from('investment_pods')
      .select('*, pod_members(count)');

    // Apply filters
    if (filters.pod_type) {
      query = query.eq('pod_type', filters.pod_type);
    }
    if (filters.strategy) {
      query = query.eq('investment_strategy', filters.strategy);
    }
    if (filters.status) {
      query = query.eq('status', filters.status);
    }
    if (filters.featured) {
      query = query.eq('is_featured', true);
    }
    if (filters.search) {
      query = query.or(`name.ilike.%${filters.search}%,description.ilike.%${filters.search}%`);
    }

    // Sorting
    const sortBy = filters.sort_by || 'leaderboard_rank';
    const sortOrder = filters.sort_order || 'asc';
    query = query.order(sortBy, { ascending: sortOrder === 'asc' });

    // Pagination
    const limit = Math.min(filters.limit || 50, 100);
    const offset = filters.offset || 0;
    query = query.range(offset, offset + limit - 1);

    const { data, error } = await query;

    if (error) throw error;

    return { pods: data };
  } catch (error: any) {
    throw new Error(`Failed to fetch pods: ${error.message}`);
  }
}

async function getPodDetails(supabase: any, podId: string) {
  try {
    // Get pod details
    const { data: pod, error: podError } = await supabase
      .from('investment_pods')
      .select('*')
      .eq('id', podId)
      .single();

    if (podError) throw podError;

    // Get members
    const { data: members, error: membersError } = await supabase
      .from('pod_members')
      .select('*')
      .eq('pod_id', podId)
      .eq('status', 'active')
      .order('investment_amount', { ascending: false });

    if (membersError) throw membersError;

    // Get investments
    const { data: investments, error: investmentsError } = await supabase
      .from('pod_investments')
      .select('*')
      .eq('pod_id', podId)
      .order('created_at', { ascending: false });

    if (investmentsError) throw investmentsError;

    // Get recent activity
    const { data: activity, error: activityError } = await supabase
      .from('social_interactions')
      .select('*')
      .eq('pod_id', podId)
      .order('created_at', { ascending: false })
      .limit(20);

    if (activityError) throw activityError;

    return {
      pod,
      members,
      investments,
      activity,
    };
  } catch (error: any) {
    throw new Error(`Failed to fetch pod details: ${error.message}`);
  }
}

async function updatePod(supabase: any, podId: string, updates: any) {
  try {
    const { data, error } = await supabase
      .from('investment_pods')
      .update(updates)
      .eq('id', podId)
      .select()
      .single();

    if (error) throw error;

    return { pod: data, message: 'Pod updated successfully' };
  } catch (error: any) {
    throw new Error(`Failed to update pod: ${error.message}`);
  }
}

// ============================================================================
// MEMBER MANAGEMENT FUNCTIONS
// ============================================================================

async function addMember(supabase: any, memberData: Member) {
  try {
    // Check if pod exists and has space
    const { data: pod, error: podError } = await supabase
      .from('investment_pods')
      .select('max_members, member_count')
      .eq('id', memberData.pod_id)
      .single();

    if (podError) throw podError;
    if (pod.member_count >= pod.max_members) {
      throw new Error('Pod is at maximum capacity');
    }

    // Add member
    const { data, error } = await supabase
      .from('pod_members')
      .insert([memberData])
      .select()
      .single();

    if (error) throw error;

    // Calculate ownership percentages
    await supabase.rpc('calculate_ownership_percentages', { p_pod_id: memberData.pod_id });

    return { member: data, message: 'Member added successfully' };
  } catch (error: any) {
    throw new Error(`Failed to add member: ${error.message}`);
  }
}

async function inviteMember(supabase: any, podId: string, userId: string, invitedBy: string) {
  try {
    const { data, error } = await supabase
      .from('pod_members')
      .insert([{
        pod_id: podId,
        user_id: userId,
        username: `User_${userId.slice(-4)}`,
        role: 'member',
        status: 'pending',
        invited_by: invitedBy,
      }])
      .select()
      .single();

    if (error) throw error;

    return { invitation: data, message: 'Invitation sent successfully' };
  } catch (error: any) {
    throw new Error(`Failed to invite member: ${error.message}`);
  }
}

async function approveMember(supabase: any, memberId: string) {
  try {
    const { data, error } = await supabase
      .from('pod_members')
      .update({ status: 'active' })
      .eq('id', memberId)
      .select()
      .single();

    if (error) throw error;

    return { member: data, message: 'Member approved successfully' };
  } catch (error: any) {
    throw new Error(`Failed to approve member: ${error.message}`);
  }
}

async function removeMember(supabase: any, memberId: string) {
  try {
    const { data, error } = await supabase
      .from('pod_members')
      .update({ status: 'inactive', left_at: new Date().toISOString() })
      .eq('id', memberId)
      .select()
      .single();

    if (error) throw error;

    // Recalculate ownership percentages
    if (data) {
      await supabase.rpc('calculate_ownership_percentages', { p_pod_id: data.pod_id });
    }

    return { member: data, message: 'Member removed successfully' };
  } catch (error: any) {
    throw new Error(`Failed to remove member: ${error.message}`);
  }
}

// ============================================================================
// INVESTMENT MANAGEMENT FUNCTIONS
// ============================================================================

async function proposeInvestment(supabase: any, investmentData: Investment) {
  try {
    // Create investment proposal
    const { data: investment, error: investmentError } = await supabase
      .from('pod_investments')
      .insert([{
        ...investmentData,
        status: 'proposed',
        current_value: investmentData.investment_amount,
      }])
      .select()
      .single();

    if (investmentError) throw investmentError;

    // Get pod settings
    const { data: pod, error: podError } = await supabase
      .from('investment_pods')
      .select('voting_period_hours, voting_threshold, require_unanimous')
      .eq('id', investmentData.pod_id)
      .single();

    if (podError) throw podError;

    // Get eligible voters count
    const { count, error: countError } = await supabase
      .from('pod_members')
      .select('*', { count: 'exact', head: true })
      .eq('pod_id', investmentData.pod_id)
      .eq('status', 'active');

    if (countError) throw countError;

    // Create voting session
    const endsAt = new Date();
    endsAt.setHours(endsAt.getHours() + pod.voting_period_hours);

    const { data: votingSession, error: votingError } = await supabase
      .from('voting_sessions')
      .insert([{
        pod_id: investmentData.pod_id,
        investment_id: investment.id,
        proposal_title: `Invest $${investmentData.investment_amount.toLocaleString()} in ${investmentData.agent_name}`,
        proposal_description: `Investment proposal for ${investmentData.agent_name}`,
        proposal_type: 'investment',
        proposed_by: investmentData.proposed_by,
        total_eligible_voters: count,
        threshold_percentage: pod.voting_threshold,
        requires_unanimous: pod.require_unanimous,
        status: 'active',
        ends_at: endsAt.toISOString(),
      }])
      .select()
      .single();

    if (votingError) throw votingError;

    // Update investment with voting session ID
    await supabase
      .from('pod_investments')
      .update({ voting_session_id: votingSession.id, status: 'voting' })
      .eq('id', investment.id);

    return {
      investment: { ...investment, voting_session_id: votingSession.id, status: 'voting' },
      voting_session: votingSession,
      message: 'Investment proposed and voting session created',
    };
  } catch (error: any) {
    throw new Error(`Failed to propose investment: ${error.message}`);
  }
}

async function getActiveVotingSessions(supabase: any, podId: string) {
  try {
    const { data, error } = await supabase
      .from('voting_sessions')
      .select('*, pod_investments(*)')
      .eq('pod_id', podId)
      .eq('status', 'active')
      .order('ends_at', { ascending: true });

    if (error) throw error;

    return { voting_sessions: data };
  } catch (error: any) {
    throw new Error(`Failed to fetch voting sessions: ${error.message}`);
  }
}

async function castVote(supabase: any, voteData: Vote) {
  try {
    // Get voting session
    const { data: session, error: sessionError } = await supabase
      .from('voting_sessions')
      .select('*')
      .eq('id', voteData.voting_session_id)
      .single();

    if (sessionError) throw sessionError;

    // Check if voting is still active
    if (session.status !== 'active') {
      throw new Error('Voting session is not active');
    }

    // Check if already voted
    const voters = session.voters || [];
    const hasVoted = voters.some((v: any) => v.user_id === voteData.user_id);
    if (hasVoted) {
      throw new Error('User has already voted');
    }

    // Add vote
    const newVoter = {
      user_id: voteData.user_id,
      username: voteData.username,
      vote: voteData.vote,
      timestamp: new Date().toISOString(),
      comment: voteData.comment || '',
    };
    voters.push(newVoter);

    // Update vote counts
    let votesFor = session.votes_for;
    let votesAgainst = session.votes_against;
    let votesAbstain = session.votes_abstain;

    if (voteData.vote === 'for') votesFor++;
    else if (voteData.vote === 'against') votesAgainst++;
    else votesAbstain++;

    // Update voting session
    const { data: updatedSession, error: updateError } = await supabase
      .from('voting_sessions')
      .update({
        voters,
        votes_for: votesFor,
        votes_against: votesAgainst,
        votes_abstain: votesAbstain,
      })
      .eq('id', voteData.voting_session_id)
      .select()
      .single();

    if (updateError) throw updateError;

    // Check if voting should be resolved
    const totalVotes = votesFor + votesAgainst + votesAbstain;
    const votePercentage = (votesFor / session.total_eligible_voters) * 100;

    let shouldResolve = false;
    let result = null;

    if (session.requires_unanimous) {
      // Unanimous required
      if (votesFor === session.total_eligible_voters) {
        shouldResolve = true;
        result = 'approved';
      } else if (votesAgainst > 0 || totalVotes === session.total_eligible_voters) {
        shouldResolve = true;
        result = 'rejected';
      }
    } else {
      // Threshold voting
      if (votePercentage >= session.threshold_percentage) {
        shouldResolve = true;
        result = 'approved';
      } else if (totalVotes === session.total_eligible_voters) {
        // All votes cast, check threshold
        shouldResolve = true;
        result = votePercentage >= session.threshold_percentage ? 'approved' : 'rejected';
      }
    }

    // Resolve voting if needed
    if (shouldResolve && result) {
      await resolveVoting(supabase, voteData.voting_session_id, result);
    }

    return {
      vote: newVoter,
      voting_session: updatedSession,
      resolved: shouldResolve,
      result,
      message: 'Vote cast successfully',
    };
  } catch (error: any) {
    throw new Error(`Failed to cast vote: ${error.message}`);
  }
}

async function resolveVoting(supabase: any, votingSessionId: string, result: string) {
  try {
    // Update voting session
    const { data: session, error: sessionError } = await supabase
      .from('voting_sessions')
      .update({
        status: result === 'approved' ? 'passed' : 'rejected',
        result,
        resolved_at: new Date().toISOString(),
      })
      .eq('id', votingSessionId)
      .select()
      .single();

    if (sessionError) throw sessionError;

    // Update investment status
    if (session.investment_id) {
      const newStatus = result === 'approved' ? 'approved' : 'rejected';
      await supabase
        .from('pod_investments')
        .update({
          status: newStatus,
          invested_at: result === 'approved' ? new Date().toISOString() : null,
        })
        .eq('id', session.investment_id);
    }

    return { session, message: `Voting resolved: ${result}` };
  } catch (error: any) {
    throw new Error(`Failed to resolve voting: ${error.message}`);
  }
}

// ============================================================================
// SOCIAL FEATURES
// ============================================================================

async function createPost(supabase: any, postData: SocialPost) {
  try {
    const { data, error } = await supabase
      .from('social_interactions')
      .insert([postData])
      .select()
      .single();

    if (error) throw error;

    return { post: data, message: 'Post created successfully' };
  } catch (error: any) {
    throw new Error(`Failed to create post: ${error.message}`);
  }
}

async function getSocialFeed(supabase: any, podId: string, filters: any) {
  try {
    let query = supabase
      .from('social_interactions')
      .select('*')
      .eq('pod_id', podId)
      .eq('is_deleted', false);

    if (filters.type) {
      query = query.eq('interaction_type', filters.type);
    }

    const limit = Math.min(filters.limit || 50, 100);
    const offset = filters.offset || 0;

    const { data, error } = await query
      .order('is_pinned', { ascending: false })
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1);

    if (error) throw error;

    return { feed: data };
  } catch (error: any) {
    throw new Error(`Failed to fetch social feed: ${error.message}`);
  }
}

async function likePost(supabase: any, postId: string) {
  try {
    const { data, error } = await supabase
      .from('social_interactions')
      .update({ likes_count: supabase.raw('likes_count + 1') })
      .eq('id', postId)
      .select()
      .single();

    if (error) throw error;

    return { post: data, message: 'Post liked successfully' };
  } catch (error: any) {
    throw new Error(`Failed to like post: ${error.message}`);
  }
}

// ============================================================================
// LEADERBOARD & PERFORMANCE
// ============================================================================

async function getLeaderboard(supabase: any, filters: any) {
  try {
    let query = supabase
      .from('investment_pods')
      .select('id, name, creator_id, investment_strategy, total_capital, current_value, total_return, member_count, sharpe_ratio, win_rate, leaderboard_rank, achievement_badges, social_score, status')
      .eq('status', 'active');

    const sortBy = filters.sort_by || 'leaderboard_rank';
    const sortOrder = filters.sort_order || 'asc';
    query = query.order(sortBy, { ascending: sortOrder === 'asc' });

    const limit = Math.min(filters.limit || 100, 100);
    const { data, error } = await query.limit(limit);

    if (error) throw error;

    return { leaderboard: data };
  } catch (error: any) {
    throw new Error(`Failed to fetch leaderboard: ${error.message}`);
  }
}

async function getPodPerformance(supabase: any, podId: string, periodType?: string) {
  try {
    let query = supabase
      .from('pod_performance')
      .select('*')
      .eq('pod_id', podId);

    if (periodType) {
      query = query.eq('period_type', periodType);
    }

    const { data, error } = await query.order('period_start', { ascending: false }).limit(12);

    if (error) throw error;

    return { performance: data };
  } catch (error: any) {
    throw new Error(`Failed to fetch pod performance: ${error.message}`);
  }
}

async function updatePodPerformance(supabase: any, podId: string) {
  try {
    // Get pod with current investments
    const { data: pod, error: podError } = await supabase
      .from('investment_pods')
      .select('*')
      .eq('id', podId)
      .single();

    if (podError) throw podError;

    // Get active investments
    const { data: investments, error: investmentsError } = await supabase
      .from('pod_investments')
      .select('*')
      .eq('pod_id', podId)
      .eq('status', 'active');

    if (investmentsError) throw investmentsError;

    // Calculate metrics
    const totalInvested = investments.reduce((sum: number, inv: any) => sum + Number(inv.investment_amount), 0);
    const currentValue = investments.reduce((sum: number, inv: any) => sum + Number(inv.current_value || inv.investment_amount), 0);
    const totalReturn = totalInvested > 0 ? ((currentValue - totalInvested) / totalInvested) * 100 : 0;

    const successfulInvestments = investments.filter((inv: any) => Number(inv.return_percentage) > 0).length;
    const winRate = investments.length > 0 ? (successfulInvestments / investments.length) * 100 : 0;

    // Calculate Sharpe ratio (simplified)
    const returns = investments.map((inv: any) => Number(inv.return_percentage) || 0);
    const avgReturn = returns.reduce((sum: number, r: number) => sum + r, 0) / returns.length || 0;
    const stdDev = Math.sqrt(returns.reduce((sum: number, r: number) => sum + Math.pow(r - avgReturn, 2), 0) / returns.length) || 1;
    const sharpeRatio = avgReturn / stdDev;

    // Update pod
    const { data: updatedPod, error: updateError } = await supabase
      .from('investment_pods')
      .update({
        total_capital: totalInvested,
        current_value: currentValue,
        total_return: totalReturn,
        total_investments: investments.length,
        successful_investments: successfulInvestments,
        win_rate: winRate,
        sharpe_ratio: sharpeRatio,
        avg_return_per_investment: avgReturn,
      })
      .eq('id', podId)
      .select()
      .single();

    if (updateError) throw updateError;

    // Update leaderboard rankings
    await supabase.rpc('update_leaderboard_rankings');

    return { pod: updatedPod, message: 'Pod performance updated successfully' };
  } catch (error: any) {
    throw new Error(`Failed to update pod performance: ${error.message}`);
  }
}

// ============================================================================
// MAIN HANDLER
// ============================================================================

Deno.serve(async (req) => {
  // Handle CORS
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    const { action, ...params } = await req.json();

    let result;

    switch (action) {
      // Pod management
      case 'create_pod':
        result = await createPod(supabase, params);
        break;

      case 'get_pods':
        result = await getPods(supabase, params);
        break;

      case 'get_pod_details':
        result = await getPodDetails(supabase, params.pod_id);
        break;

      case 'update_pod':
        result = await updatePod(supabase, params.pod_id, params.updates);
        break;

      // Member management
      case 'add_member':
        result = await addMember(supabase, params);
        break;

      case 'invite_member':
        result = await inviteMember(supabase, params.pod_id, params.user_id, params.invited_by);
        break;

      case 'approve_member':
        result = await approveMember(supabase, params.member_id);
        break;

      case 'remove_member':
        result = await removeMember(supabase, params.member_id);
        break;

      // Investment management
      case 'propose_investment':
        result = await proposeInvestment(supabase, params);
        break;

      case 'get_voting_sessions':
        result = await getActiveVotingSessions(supabase, params.pod_id);
        break;

      case 'cast_vote':
        result = await castVote(supabase, params);
        break;

      // Social features
      case 'create_post':
        result = await createPost(supabase, params);
        break;

      case 'get_social_feed':
        result = await getSocialFeed(supabase, params.pod_id, params);
        break;

      case 'like_post':
        result = await likePost(supabase, params.post_id);
        break;

      // Leaderboard & Performance
      case 'get_leaderboard':
        result = await getLeaderboard(supabase, params);
        break;

      case 'get_pod_performance':
        result = await getPodPerformance(supabase, params.pod_id, params.period_type);
        break;

      case 'update_pod_performance':
        result = await updatePodPerformance(supabase, params.pod_id);
        break;

      default:
        return errorResponse('Invalid action', 400);
    }

    return successResponse(result);
  } catch (error: any) {
    console.error('Error:', error);
    return errorResponse(error.message, 500);
  }
});
