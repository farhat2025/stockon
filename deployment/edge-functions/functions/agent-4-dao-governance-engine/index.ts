/**
 * Agent #4: DAO Governance Engine
 * Comprehensive governance system for STOCKON platform
 * 
 * Features:
 * - Token-weighted voting mechanism
 * - AI-powered proposal summarization
 * - Smart contract integration hooks
 * - Investment decision governance
 * - Community governance interface
 */

import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, GET, OPTIONS, PUT, DELETE, PATCH',
  'Access-Control-Max-Age': '86400',
  'Access-Control-Allow-Credentials': 'false'
};

// Initialize Supabase client
const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
const supabase = createClient(supabaseUrl, supabaseServiceKey);

// Governance Settings Cache
let governanceSettingsCache: Record<string, any> = {};

/**
 * Load and cache governance settings
 */
async function loadGovernanceSettings() {
  try {
    const { data, error } = await supabase
      .from('dao_governance_settings')
      .select('*');
    
    if (error) {
      console.error('Error loading governance settings:', error);
      return;
    }
    
    // Cache settings for performance
    governanceSettingsCache = {};
    data?.forEach(setting => {
      let value = setting.setting_value;
      
      // Parse based on type
      switch (setting.setting_type) {
        case 'number':
          value = parseFloat(value);
          break;
        case 'boolean':
          value = value === 'true';
          break;
        case 'json':
          try {
            value = JSON.parse(value);
          } catch {
            // Keep as string if JSON parsing fails
          }
          break;
      }
      
      governanceSettingsCache[setting.setting_key] = value;
    });
    
    console.log('Governance settings loaded:', governanceSettingsCache);
  } catch (error) {
    console.error('Error loading governance settings:', error);
  }
}

/**
 * Get governance setting with fallback
 */
function getGovernanceSetting(key: string, defaultValue: any = null): any {
  return governanceSettingsCache[key] ?? defaultValue;
}

/**
 * AI-powered proposal summarization using MiniMax LLM
 */
async function generateAISummary(proposalText: string): Promise<string> {
  try {
    const minimaxApiKey = Deno.env.get('MINIMAX_API_KEY');
    if (!minimaxApiKey) {
      console.warn('MINIMAX_API_KEY not found, skipping AI summarization');
      return null;
    }
    
    const prompt = `Analyze the following DAO proposal and create a clear, concise summary for community members:

PROPOSAL CONTENT:
${proposalText}

Please provide:
1. Executive Summary (2-3 sentences)
2. Key Benefits
3. Potential Risks/Concerns
4. Investment Impact Assessment
5. Recommended Action

Keep the summary under 300 words and use clear, accessible language for DAO members.`;

    const response = await fetch('https://api.minimax.chat/v1/text/chatcompletion_pro', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${minimaxApiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: 'abab6.5s-chat',
        messages: [
          {
            role: 'user',
            content: prompt
          }
        ],
        max_tokens: 800,
        temperature: 0.3
      })
    });
    
    if (!response.ok) {
      throw new Error(`MiniMax API error: ${response.status}`);
    }
    
    const data = await response.json();
    return data.choices?.[0]?.message?.content || null;
    
  } catch (error) {
    console.error('Error generating AI summary:', error);
    return null;
  }
}

/**
 * Calculate voting power based on token balance and governance rules
 */
function calculateVotingPower(tokenBalance: number): number {
  const minimumTokens = getGovernanceSetting('proposal_threshold_tokens', 1000);
  const tokenLockingPeriodDays = getGovernanceSetting('token_locking_period_days', 7);
  
  // Basic voting power calculation
  // In production, this would consider delegation, governance parameters, etc.
  const baseVotingPower = Math.min(tokenBalance, 10000); // Cap at 10,000 for now
  const multiplier = tokenBalance >= minimumTokens ? 1.0 : 0.0; // Eligible or not
  
  return baseVotingPower * multiplier;
}

/**
 * Validate proposal before creation
 */
async function validateProposal(proposalData: any): Promise<{ valid: boolean; errors: string[] }> {
  const errors: string[] = [];
  
  // Required fields validation
  if (!proposalData.title?.trim()) errors.push('Title is required');
  if (!proposalData.description?.trim()) errors.push('Description is required');
  if (!proposalData.proposal_type) errors.push('Proposal type is required');
  
  // Voting period validation
  const votingPeriodHours = parseInt(proposalData.voting_period_hours) || getGovernanceSetting('default_voting_period_hours', 120);
  const minPeriod = getGovernanceSetting('min_voting_period_hours', 72);
  const maxPeriod = getGovernanceSetting('max_voting_period_hours', 168);
  
  if (votingPeriodHours < minPeriod || votingPeriodHours > maxPeriod) {
    errors.push(`Voting period must be between ${minPeriod} and ${maxPeriod} hours`);
  }
  
  // Token threshold validation
  if (proposalData.creator_tokens) {
    const threshold = getGovernanceSetting('proposal_threshold_tokens', 1000);
    if (proposalData.creator_tokens < threshold) {
      errors.push(`Minimum ${threshold} tokens required to create proposals`);
    }
  }
  
  // Proposal count limit
  if (proposalData.creator_address) {
    const { data: activeProposals } = await supabase
      .from('dao_proposals')
      .select('id')
      .eq('created_by', proposalData.creator_address)
      .eq('status', 'active');
    
    const maxProposals = getGovernanceSetting('max_proposals_per_period', 10);
    if (activeProposals && activeProposals.length >= maxProposals) {
      errors.push(`Maximum ${maxProposals} active proposals per period`);
    }
  }
  
  return {
    valid: errors.length === 0,
    errors
  };
}

/**
 * Create new DAO proposal
 */
async function createProposal(proposalData: any, creatorTokenData?: any): Promise<any> {
  const { valid, errors } = await validateProposal(proposalData);
  if (!valid) {
    throw new Error(`Proposal validation failed: ${errors.join(', ')}`);
  }
  
  // Calculate voting deadline
  const votingPeriodHours = parseInt(proposalData.voting_period_hours) || getGovernanceSetting('default_voting_period_hours', 120);
  const votingDeadline = new Date();
  votingDeadline.setHours(votingDeadline.getHours() + votingPeriodHours);
  
  // Generate unique proposal ID
  const proposalId = `PROP-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  
  // Generate AI summary if enabled
  let aiSummary = null;
  if (getGovernanceSetting('ai_summarization_enabled', true)) {
    try {
      aiSummary = await generateAISummary(`${proposalData.title}\n\n${proposalData.description}`);
    } catch (error) {
      console.warn('AI summarization failed:', error);
    }
  }
  
  // Create proposal record
  const { data: proposal, error } = await supabase
    .from('dao_proposals')
    .insert({
      proposal_id: proposalId,
      title: proposalData.title,
      description: proposalData.description,
      proposal_type: proposalData.proposal_type,
      status: 'active',
      created_by: proposalData.creator_address,
      voting_deadline: votingDeadline.toISOString(),
      execution_deadline: proposalData.execution_deadline || null,
      ai_summary: aiSummary,
      execution_params: proposalData.execution_params || {},
      created_by_agent_id: proposalData.creator_agent_id || null
    })
    .select()
    .single();
  
  if (error) {
    throw new Error(`Failed to create proposal: ${error.message}`);
  }
  
  console.log('Proposal created:', proposal);
  return proposal;
}

/**
 * Cast vote on proposal
 */
async function castVote(voteData: any, voterTokenData?: any): Promise<any> {
  // Validate vote data
  if (!voteData.proposal_id || !voteData.voter_address || !voteData.vote_choice) {
    throw new Error('Proposal ID, voter address, and vote choice are required');
  }
  
  if (!['for', 'against', 'abstain'].includes(voteData.vote_choice)) {
    throw new Error('Vote choice must be "for", "against", or "abstain"');
  }
  
  // Check if voter has tokens
  if (!voterTokenData || voterTokenData.available_balance <= 0) {
    throw new Error('Insufficient token balance for voting');
  }
  
  // Check proposal status and deadline
  const { data: proposal } = await supabase
    .from('dao_proposals')
    .select('*')
    .eq('id', voteData.proposal_id)
    .single();
  
  if (!proposal) {
    throw new Error('Proposal not found');
  }
  
  if (proposal.status !== 'active') {
    throw new Error('Proposal is not active for voting');
  }
  
  if (new Date() > new Date(proposal.voting_deadline)) {
    throw new Error('Voting period has ended');
  }
  
  // Check if already voted
  const { data: existingVote } = await supabase
    .from('dao_votes')
    .select('id')
    .eq('proposal_id', voteData.proposal_id)
    .eq('voter_address', voteData.voter_address)
    .single();
  
  if (existingVote) {
    throw new Error('Already voted on this proposal');
  }
  
  // Calculate voting power
  const votingPower = calculateVotingPower(voterTokenData.total_balance);
  
  if (votingPower <= 0) {
    throw new Error('No voting power available');
  }
  
  // Cast vote
  const { data: vote, error } = await supabase
    .from('dao_votes')
    .insert({
      proposal_id: voteData.proposal_id,
      voter_address: voteData.voter_address,
      voter_type: voteData.voter_type || 'member',
      vote_choice: voteData.vote_choice,
      token_balance: voterTokenData.total_balance,
      voting_power: votingPower
    })
    .select()
    .single();
  
  if (error) {
    throw new Error(`Failed to cast vote: ${error.message}`);
  }
  
  // Update proposal vote counts
  await updateProposalVoteCounts(voteData.proposal_id);
  
  console.log('Vote cast successfully:', vote);
  return vote;
}

/**
 * Update proposal vote counts after new vote
 */
async function updateProposalVoteCounts(proposalId: string): Promise<void> {
  const { data: votes } = await supabase
    .from('dao_votes')
    .select('vote_choice, voting_power')
    .eq('proposal_id', proposalId);
  
  if (!votes) return;
  
  const totals = votes.reduce((acc, vote) => {
    acc[`votes_${vote.vote_choice}`]++;
    acc[`token_weighted_${vote.vote_choice}`] += vote.voting_power;
    return acc;
  }, {
    votes_for: 0,
    votes_against: 0,
    votes_abstain: 0,
    token_weighted_for: 0,
    token_weighted_against: 0,
    token_weighted_abstain: 0
  });
  
  await supabase
    .from('dao_proposals')
    .update(totals)
    .eq('id', proposalId);
}

/**
 * Get proposal results and voting statistics
 */
async function getProposalResults(proposalId: string): Promise<any> {
  const { data: proposal } = await supabase
    .from('dao_proposals')
    .select('*')
    .eq('id', proposalId)
    .single();
  
  if (!proposal) {
    throw new Error('Proposal not found');
  }
  
  const { data: votes } = await supabase
    .from('dao_votes')
    .select('*')
    .eq('proposal_id', proposalId);
  
  // Calculate total voting power
  const totalVotingPower = votes?.reduce((sum, vote) => sum + vote.voting_power, 0) || 0;
  
  // Calculate totals
  const totalVotes = votes?.length || 0;
  const forVotes = proposal.votes_for || 0;
  const againstVotes = proposal.votes_against || 0;
  const abstainVotes = proposal.votes_abstain || 0;
  
  // Calculate percentages
  const forPercentage = totalVotingPower > 0 ? (proposal.token_weighted_for / totalVotingPower) * 100 : 0;
  const againstPercentage = totalVotingPower > 0 ? (proposal.token_weighted_against / totalVotingPower) * 100 : 0;
  const abstainPercentage = totalVotingPower > 0 ? (proposal.token_weighted_abstain / totalVotingPower) * 100 : 0;
  
  // Check if proposal passed
  const quorumPercentage = getGovernanceSetting('quorum_percentage', 20);
  const passThreshold = getGovernanceSetting('pass_threshold_percentage', 60);
  
  const totalTokenVotes = proposal.token_weighted_for + proposal.token_weighted_against + proposal.token_weighted_abstain;
  const quorumMet = (totalTokenVotes / totalVotingPower) * 100 >= quorumPercentage;
  const passed = quorumMet && forPercentage >= passThreshold;
  
  return {
    proposal,
    totalVotingPower,
    totalVotes,
    voteBreakdown: {
      for: { count: forVotes, power: proposal.token_weighted_for, percentage: forPercentage },
      against: { count: againstVotes, power: proposal.token_weighted_against, percentage: againstPercentage },
      abstain: { count: abstainVotes, power: proposal.token_weighted_abstain, percentage: abstainPercentage }
    },
    results: {
      quorumMet,
      passThresholdMet: forPercentage >= passThreshold,
      passed,
      status: passed ? 'passed' : quorumMet ? 'failed' : 'pending'
    }
  };
}

/**
 * Execute approved proposal
 */
async function executeProposal(proposalId: string, executionData?: any): Promise<any> {
  const { data: proposal } = await supabase
    .from('dao_proposals')
    .select('*')
    .eq('id', proposalId)
    .single();
  
  if (!proposal) {
    throw new Error('Proposal not found');
  }
  
  if (proposal.status !== 'passed') {
    throw new Error('Only passed proposals can be executed');
  }
  
  // Create execution record
  const { data: execution } = await supabase
    .from('dao_proposal_executions')
    .insert({
      proposal_id: proposalId,
      execution_type: 'manual', // Default to manual execution
      execution_status: 'pending',
      executed_by: executionData?.executed_by || 'system'
    })
    .select()
    .single();
  
  // Update proposal status
  await supabase
    .from('dao_proposals')
    .update({
      status: 'executed',
      executed_at: new Date().toISOString()
    })
    .eq('id', proposalId);
  
  console.log('Proposal execution initiated:', execution);
  return execution;
}

/**
 * Get governance dashboard data
 */
async function getGovernanceDashboard(): Promise<any> {
  const { data: activeProposals } = await supabase
    .from('dao_proposals')
    .select('*')
    .eq('status', 'active')
    .order('created_at', { ascending: false });
  
  const { data: totalTokens } = await supabase
    .from('dao_tokens')
    .select('total_balance')
    .eq('is_active', true);
  
  const { data: recentVotes } = await supabase
    .from('dao_votes')
    .select('*, dao_proposals(title)')
    .order('voted_at', { ascending: false })
    .limit(10);
  
  const totalTokenSupply = totalTokens?.reduce((sum, token) => sum + (token.total_balance || 0), 0) || 0;
  
  return {
    activeProposals: activeProposals || [],
    recentVotes: recentVotes || [],
    tokenSupply: totalTokenSupply,
    settings: governanceSettingsCache
  };
}

/**
 * Main request handler
 */
serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { status: 200, headers: corsHeaders });
  }
  
  try {
    // Load governance settings on startup
    if (Object.keys(governanceSettingsCache).length === 0) {
      await loadGovernanceSettings();
    }
    
    const url = new URL(req.url);
    const method = url.searchParams.get('method') || 'dashboard';
    
    console.log(`DAO Governance Engine - Method: ${method}, URL: ${req.url}`);
    
    let result;
    
    switch (method) {
      case 'create-proposal': {
        const proposalData = await req.json();
        const creatorAddress = req.headers.get('x-user-address') || proposalData.creator_address;
        
        // Get creator token data
        let creatorTokenData = null;
        if (creatorAddress) {
          const { data: tokenData } = await supabase
            .from('dao_tokens')
            .select('*')
            .eq('holder_address', creatorAddress)
            .single();
          creatorTokenData = tokenData;
        }
        
        result = await createProposal(proposalData, creatorTokenData);
        break;
      }
      
      case 'cast-vote': {
        const voteData = await req.json();
        const voterAddress = req.headers.get('x-user-address') || voteData.voter_address;
        
        // Get voter token data
        let voterTokenData = null;
        if (voterAddress) {
          const { data: tokenData } = await supabase
            .from('dao_tokens')
            .select('*')
            .eq('holder_address', voterAddress)
            .single();
          voterTokenData = tokenData;
        }
        
        result = await castVote(voteData, voterTokenData);
        break;
      }
      
      case 'get-proposal-results': {
        const proposalId = url.searchParams.get('proposal_id');
        if (!proposalId) {
          throw new Error('Proposal ID is required');
        }
        
        result = await getProposalResults(proposalId);
        break;
      }
      
      case 'execute-proposal': {
        const { proposalId, executionData } = await req.json();
        result = await executeProposal(proposalId, executionData);
        break;
      }
      
      case 'dashboard': {
        result = await getGovernanceDashboard();
        break;
      }
      
      case 'list-proposals': {
        const status = url.searchParams.get('status') || 'active';
        const { data: proposals } = await supabase
          .from('dao_proposals')
          .select('*')
          .eq('status', status)
          .order('created_at', { ascending: false });
        
        result = { proposals: proposals || [] };
        break;
      }
      
      case 'get-vote': {
        const proposalId = url.searchParams.get('proposal_id');
        const voterAddress = req.headers.get('x-user-address') || url.searchParams.get('voter_address');
        
        if (!proposalId || !voterAddress) {
          throw new Error('Proposal ID and voter address are required');
        }
        
        const { data: vote } = await supabase
          .from('dao_votes')
          .select('*')
          .eq('proposal_id', proposalId)
          .eq('voter_address', voterAddress)
          .single();
        
        result = { vote };
        break;
      }
      
      case 'get-votes': {
        const proposalId = url.searchParams.get('proposal_id');
        if (!proposalId) {
          throw new Error('Proposal ID is required');
        }
        
        const { data: votes } = await supabase
          .from('dao_votes')
          .select('*')
          .eq('proposal_id', proposalId)
          .order('voted_at', { ascending: false });
        
        result = { votes: votes || [] };
        break;
      }
      
      case 'generate-summary': {
        const { proposalText } = await req.json();
        result = await generateAISummary(proposalText);
        break;
      }
      
      case 'get-settings': {
        result = governanceSettingsCache;
        break;
      }
      
      default:
        result = {
          message: 'Agent #4: DAO Governance Engine',
          version: '1.0.0',
          methods: [
            'create-proposal',
            'cast-vote', 
            'get-proposal-results',
            'execute-proposal',
            'dashboard',
            'list-proposals',
            'get-vote',
            'get-votes',
            'generate-summary',
            'get-settings'
          ],
          features: [
            'Token-weighted voting',
            'AI-powered proposal summarization',
            'Smart contract integration hooks',
            'Investment decision governance',
            'Community governance interface'
          ]
        };
    }
    
    return new Response(JSON.stringify({ data: result }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    });
    
  } catch (error) {
    console.error('DAO Governance Engine Error:', error);
    
    const errorResponse = {
      error: {
        code: 'DAO_GOVERNANCE_ERROR',
        message: error.message
      }
    };
    
    return new Response(JSON.stringify(errorResponse), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    });
  }
});