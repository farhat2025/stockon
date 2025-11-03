// Community Validation Edge Function
// Handles voting, expert reviews, bounties, and reputation

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, GET, OPTIONS, PUT, DELETE, PATCH',
  'Access-Control-Max-Age': '86400',
  'Access-Control-Allow-Credentials': 'false'
};

interface VoteRequest {
  action: 'vote_idea';
  user_id: string;
  idea_id: string;
  vote_type: 'upvote' | 'downvote';
}

interface AssignExpertRequest {
  action: 'assign_expert';
  idea_id: string;
  category?: string;
}

interface DistributeBountyRequest {
  action: 'distribute_bounty';
  bounty_id: string;
  validator_id: string;
}

interface SubmitFeedbackRequest {
  action: 'submit_feedback';
  expert_id: string;
  idea_id: string;
  review_score: number;
  review_text: string;
  category?: string;
}

interface GetValidationStatusRequest {
  action: 'get_validation_status';
  idea_id: string;
}

interface SubmitCommentRequest {
  action: 'submit_comment';
  user_id: string;
  idea_id: string;
  comment_text: string;
  parent_comment_id?: string;
}

interface CreateBountyRequest {
  action: 'create_bounty';
  idea_id: string;
  bounty_amount: number;
  requirements?: any;
  expires_in_days?: number;
}

type RequestBody = VoteRequest | AssignExpertRequest | DistributeBountyRequest | 
                   SubmitFeedbackRequest | GetValidationStatusRequest | SubmitCommentRequest |
                   CreateBountyRequest;

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    
    const requestData: RequestBody = await req.json();
    const action = requestData.action;

    let result;

    switch (action) {
      case 'vote_idea':
        result = await voteIdea(supabaseUrl, supabaseKey, requestData);
        break;
      
      case 'assign_expert':
        result = await assignExpert(supabaseUrl, supabaseKey, requestData);
        break;
      
      case 'distribute_bounty':
        result = await distributeBounty(supabaseUrl, supabaseKey, requestData);
        break;
      
      case 'submit_feedback':
        result = await submitFeedback(supabaseUrl, supabaseKey, requestData);
        break;
      
      case 'get_validation_status':
        result = await getValidationStatus(supabaseUrl, supabaseKey, requestData);
        break;

      case 'submit_comment':
        result = await submitComment(supabaseUrl, supabaseKey, requestData);
        break;

      case 'create_bounty':
        result = await createBounty(supabaseUrl, supabaseKey, requestData);
        break;
      
      default:
        return new Response(
          JSON.stringify({ error: { code: 'INVALID_ACTION', message: 'Invalid action specified' } }),
          { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
    }

    return new Response(
      JSON.stringify({ data: result }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    const errorResponse = {
      error: {
        code: 'FUNCTION_ERROR',
        message: error instanceof Error ? error.message : 'Unknown error'
      }
    };

    return new Response(
      JSON.stringify(errorResponse),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});

// Vote on an idea
async function voteIdea(supabaseUrl: string, supabaseKey: string, data: VoteRequest) {
  const { user_id, idea_id, vote_type } = data;

  // Check if user already voted
  const checkResponse = await fetch(
    `${supabaseUrl}/rest/v1/community_votes?user_id=eq.${user_id}&idea_id=eq.${idea_id}`,
    {
      headers: {
        'apikey': supabaseKey,
        'Authorization': `Bearer ${supabaseKey}`,
      }
    }
  );

  const existingVotes = await checkResponse.json();

  if (existingVotes.length > 0) {
    // Update existing vote
    const updateResponse = await fetch(
      `${supabaseUrl}/rest/v1/community_votes?vote_id=eq.${existingVotes[0].vote_id}`,
      {
        method: 'PATCH',
        headers: {
          'apikey': supabaseKey,
          'Authorization': `Bearer ${supabaseKey}`,
          'Content-Type': 'application/json',
          'Prefer': 'return=representation'
        },
        body: JSON.stringify({ vote_type })
      }
    );

    const updatedVote = await updateResponse.json();
    await updateValidatorReputation(supabaseUrl, supabaseKey, user_id, vote_type);
    
    return { vote: updatedVote[0], updated: true };
  } else {
    // Insert new vote
    const insertResponse = await fetch(
      `${supabaseUrl}/rest/v1/community_votes`,
      {
        method: 'POST',
        headers: {
          'apikey': supabaseKey,
          'Authorization': `Bearer ${supabaseKey}`,
          'Content-Type': 'application/json',
          'Prefer': 'return=representation'
        },
        body: JSON.stringify({ user_id, idea_id, vote_type })
      }
    );

    const newVote = await insertResponse.json();
    await updateValidatorReputation(supabaseUrl, supabaseKey, user_id, vote_type);
    
    return { vote: newVote[0], updated: false };
  }
}

// Assign expert to review based on category matching
async function assignExpert(supabaseUrl: string, supabaseKey: string, data: AssignExpertRequest) {
  const { idea_id, category } = data;

  // Get idea details
  const ideaResponse = await fetch(
    `${supabaseUrl}/rest/v1/agent_ideas?idea_id=eq.${idea_id}`,
    {
      headers: {
        'apikey': supabaseKey,
        'Authorization': `Bearer ${supabaseKey}`,
      }
    }
  );

  const ideas = await ideaResponse.json();
  if (ideas.length === 0) {
    throw new Error('Idea not found');
  }

  const idea = ideas[0];
  const targetCategory = category || idea.category || 'general';

  // Find experts with matching expertise
  const expertsResponse = await fetch(
    `${supabaseUrl}/rest/v1/validator_reputation?order=reputation_score.desc&limit=10`,
    {
      headers: {
        'apikey': supabaseKey,
        'Authorization': `Bearer ${supabaseKey}`,
      }
    }
  );

  const experts = await expertsResponse.json();

  // Calculate expertise match scores
  const scoredExperts = experts.map((expert: any) => {
    const expertiseAreas = expert.expertise_areas || [];
    let matchScore = 0;

    if (expertiseAreas.includes(targetCategory)) {
      matchScore = 1.0;
    } else if (expertiseAreas.length > 0) {
      matchScore = 0.5; // Partial match
    } else {
      matchScore = 0.3; // General expertise
    }

    // Factor in reputation and accuracy
    const reputationBonus = Math.min(expert.reputation_score / 1000, 0.2);
    const accuracyBonus = (expert.accuracy_rate / 100) * 0.3;

    const finalScore = matchScore + reputationBonus + accuracyBonus;

    return {
      ...expert,
      match_score: finalScore
    };
  });

  // Sort by match score
  scoredExperts.sort((a, b) => b.match_score - a.match_score);

  // Return top 3 experts
  return {
    idea_id,
    category: targetCategory,
    recommended_experts: scoredExperts.slice(0, 3),
    total_experts_available: experts.length
  };
}

// Distribute bounty to validator
async function distributeBounty(supabaseUrl: string, supabaseKey: string, data: DistributeBountyRequest) {
  const { bounty_id, validator_id } = data;

  // Get bounty details
  const bountyResponse = await fetch(
    `${supabaseUrl}/rest/v1/validation_bounties?bounty_id=eq.${bounty_id}`,
    {
      headers: {
        'apikey': supabaseKey,
        'Authorization': `Bearer ${supabaseKey}`,
      }
    }
  );

  const bounties = await bountyResponse.json();
  if (bounties.length === 0) {
    throw new Error('Bounty not found');
  }

  const bounty = bounties[0];

  if (bounty.status !== 'available') {
    throw new Error('Bounty is not available');
  }

  // Update bounty status
  const updateBountyResponse = await fetch(
    `${supabaseUrl}/rest/v1/validation_bounties?bounty_id=eq.${bounty_id}`,
    {
      method: 'PATCH',
      headers: {
        'apikey': supabaseKey,
        'Authorization': `Bearer ${supabaseKey}`,
        'Content-Type': 'application/json',
        'Prefer': 'return=representation'
      },
      body: JSON.stringify({
        status: 'distributed',
        claimed_by: validator_id,
        distributed_at: new Date().toISOString()
      })
    }
  );

  const updatedBounty = await updateBountyResponse.json();

  // Update validator reputation with bounty earnings
  const reputationResponse = await fetch(
    `${supabaseUrl}/rest/v1/validator_reputation?validator_id=eq.${validator_id}`,
    {
      headers: {
        'apikey': supabaseKey,
        'Authorization': `Bearer ${supabaseKey}`,
      }
    }
  );

  const reputations = await reputationResponse.json();

  if (reputations.length > 0) {
    const currentReputation = reputations[0];
    await fetch(
      `${supabaseUrl}/rest/v1/validator_reputation?validator_id=eq.${validator_id}`,
      {
        method: 'PATCH',
        headers: {
          'apikey': supabaseKey,
          'Authorization': `Bearer ${supabaseKey}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          bounties_earned: (currentReputation.bounties_earned || 0) + bounty.bounty_amount,
          reputation_score: (currentReputation.reputation_score || 0) + (bounty.bounty_amount * 10),
          last_activity: new Date().toISOString()
        })
      }
    );
  }

  return {
    bounty: updatedBounty[0],
    amount_distributed: bounty.bounty_amount,
    validator_id
  };
}

// Submit expert review/feedback
async function submitFeedback(supabaseUrl: string, supabaseKey: string, data: SubmitFeedbackRequest) {
  const { expert_id, idea_id, review_score, review_text, category } = data;

  // Insert expert review
  const insertResponse = await fetch(
    `${supabaseUrl}/rest/v1/expert_reviews`,
    {
      method: 'POST',
      headers: {
        'apikey': supabaseKey,
        'Authorization': `Bearer ${supabaseKey}`,
        'Content-Type': 'application/json',
        'Prefer': 'return=representation'
      },
      body: JSON.stringify({
        expert_id,
        idea_id,
        review_score,
        review_text,
        category: category || 'general',
        expertise_match_score: 0.8 // Calculate based on category match
      })
    }
  );

  const review = await insertResponse.json();

  // Update validator reputation
  const reputationResponse = await fetch(
    `${supabaseUrl}/rest/v1/validator_reputation?validator_id=eq.${expert_id}`,
    {
      headers: {
        'apikey': supabaseKey,
        'Authorization': `Bearer ${supabaseKey}`,
      }
    }
  );

  const reputations = await reputationResponse.json();

  if (reputations.length > 0) {
    const currentReputation = reputations[0];
    await fetch(
      `${supabaseUrl}/rest/v1/validator_reputation?validator_id=eq.${expert_id}`,
      {
        method: 'PATCH',
        headers: {
          'apikey': supabaseKey,
          'Authorization': `Bearer ${supabaseKey}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          reviews_submitted: (currentReputation.reviews_submitted || 0) + 1,
          total_validations: (currentReputation.total_validations || 0) + 1,
          reputation_score: (currentReputation.reputation_score || 0) + (review_score * 5),
          last_activity: new Date().toISOString()
        })
      }
    );
  } else {
    // Create new reputation entry
    await fetch(
      `${supabaseUrl}/rest/v1/validator_reputation`,
      {
        method: 'POST',
        headers: {
          'apikey': supabaseKey,
          'Authorization': `Bearer ${supabaseKey}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          validator_id: expert_id,
          reviews_submitted: 1,
          total_validations: 1,
          reputation_score: review_score * 5
        })
      }
    );
  }

  return { review: review[0], expert_id };
}

// Get validation status for an idea
async function getValidationStatus(supabaseUrl: string, supabaseKey: string, data: GetValidationStatusRequest) {
  const { idea_id } = data;

  // Get vote counts
  const votesResponse = await fetch(
    `${supabaseUrl}/rest/v1/community_votes?idea_id=eq.${idea_id}`,
    {
      headers: {
        'apikey': supabaseKey,
        'Authorization': `Bearer ${supabaseKey}`,
      }
    }
  );

  const votes = await votesResponse.json();
  const upvotes = votes.filter((v: any) => v.vote_type === 'upvote').length;
  const downvotes = votes.filter((v: any) => v.vote_type === 'downvote').length;

  // Get expert reviews
  const reviewsResponse = await fetch(
    `${supabaseUrl}/rest/v1/expert_reviews?idea_id=eq.${idea_id}`,
    {
      headers: {
        'apikey': supabaseKey,
        'Authorization': `Bearer ${supabaseKey}`,
      }
    }
  );

  const reviews = await reviewsResponse.json();
  const avgReviewScore = reviews.length > 0
    ? reviews.reduce((sum: number, r: any) => sum + r.review_score, 0) / reviews.length
    : 0;

  // Get bounties
  const bountiesResponse = await fetch(
    `${supabaseUrl}/rest/v1/validation_bounties?idea_id=eq.${idea_id}`,
    {
      headers: {
        'apikey': supabaseKey,
        'Authorization': `Bearer ${supabaseKey}`,
      }
    }
  );

  const bounties = await bountiesResponse.json();

  // Get comments
  const commentsResponse = await fetch(
    `${supabaseUrl}/rest/v1/validation_comments?idea_id=eq.${idea_id}&order=created_at.desc`,
    {
      headers: {
        'apikey': supabaseKey,
        'Authorization': `Bearer ${supabaseKey}`,
      }
    }
  );

  const comments = await commentsResponse.json();

  // Calculate validation score
  const voteScore = upvotes - downvotes;
  const validationScore = (voteScore * 0.3) + (avgReviewScore * 0.7);

  return {
    idea_id,
    validation_score: validationScore,
    upvotes,
    downvotes,
    total_votes: votes.length,
    expert_reviews: reviews.length,
    avg_review_score: avgReviewScore,
    reviews: reviews,
    bounties: bounties,
    comments: comments.slice(0, 10), // Latest 10 comments
    total_comments: comments.length
  };
}

// Submit comment
async function submitComment(supabaseUrl: string, supabaseKey: string, data: SubmitCommentRequest) {
  const { user_id, idea_id, comment_text, parent_comment_id } = data;

  const insertResponse = await fetch(
    `${supabaseUrl}/rest/v1/validation_comments`,
    {
      method: 'POST',
      headers: {
        'apikey': supabaseKey,
        'Authorization': `Bearer ${supabaseKey}`,
        'Content-Type': 'application/json',
        'Prefer': 'return=representation'
      },
      body: JSON.stringify({
        user_id,
        idea_id,
        comment_text,
        parent_comment_id: parent_comment_id || null
      })
    }
  );

  const comment = await insertResponse.json();
  return { comment: comment[0] };
}

// Create bounty
async function createBounty(supabaseUrl: string, supabaseKey: string, data: CreateBountyRequest) {
  const { idea_id, bounty_amount, requirements, expires_in_days = 30 } = data;

  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + expires_in_days);

  const insertResponse = await fetch(
    `${supabaseUrl}/rest/v1/validation_bounties`,
    {
      method: 'POST',
      headers: {
        'apikey': supabaseKey,
        'Authorization': `Bearer ${supabaseKey}`,
        'Content-Type': 'application/json',
        'Prefer': 'return=representation'
      },
      body: JSON.stringify({
        idea_id,
        bounty_amount,
        requirements: requirements || {},
        expires_at: expiresAt.toISOString(),
        status: 'available'
      })
    }
  );

  const bounty = await insertResponse.json();
  return { bounty: bounty[0] };
}

// Update validator reputation helper
async function updateValidatorReputation(supabaseUrl: string, supabaseKey: string, user_id: string, vote_type: string) {
  const reputationResponse = await fetch(
    `${supabaseUrl}/rest/v1/validator_reputation?validator_id=eq.${user_id}`,
    {
      headers: {
        'apikey': supabaseKey,
        'Authorization': `Bearer ${supabaseKey}`,
      }
    }
  );

  const reputations = await reputationResponse.json();

  if (reputations.length > 0) {
    const currentReputation = reputations[0];
    const updateData: any = {
      total_validations: (currentReputation.total_validations || 0) + 1,
      last_activity: new Date().toISOString()
    };

    if (vote_type === 'upvote') {
      updateData.upvotes_given = (currentReputation.upvotes_given || 0) + 1;
      updateData.reputation_score = (currentReputation.reputation_score || 0) + 1;
    } else {
      updateData.downvotes_given = (currentReputation.downvotes_given || 0) + 1;
      updateData.reputation_score = (currentReputation.reputation_score || 0) + 0.5;
    }

    await fetch(
      `${supabaseUrl}/rest/v1/validator_reputation?validator_id=eq.${user_id}`,
      {
        method: 'PATCH',
        headers: {
          'apikey': supabaseKey,
          'Authorization': `Bearer ${supabaseKey}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(updateData)
      }
    );
  } else {
    // Create new reputation entry
    await fetch(
      `${supabaseUrl}/rest/v1/validator_reputation`,
      {
        method: 'POST',
        headers: {
          'apikey': supabaseKey,
          'Authorization': `Bearer ${supabaseKey}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          validator_id: user_id,
          total_validations: 1,
          upvotes_given: vote_type === 'upvote' ? 1 : 0,
          downvotes_given: vote_type === 'downvote' ? 1 : 0,
          reputation_score: vote_type === 'upvote' ? 1 : 0.5
        })
      }
    );
  }
}
