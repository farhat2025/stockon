Deno.serve(async (req) => {
    const corsHeaders = {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
        'Access-Control-Allow-Methods': 'POST, GET, OPTIONS, PUT, DELETE, PATCH',
        'Access-Control-Max-Age': '86400',
        'Access-Control-Allow-Credentials': 'false'
    };

    if (req.method === 'OPTIONS') {
        return new Response(null, { status: 200, headers: corsHeaders });
    }

    try {
        const { project_name, founder_info, business_model, funding_requirements, team_details } = await req.json();

        if (!project_name || !founder_info) {
            throw new Error('project_name and founder_info are required');
        }

        const supabaseUrl = Deno.env.get('SUPABASE_URL');
        const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');

        if (!supabaseUrl || !serviceRoleKey) {
            throw new Error('Supabase configuration missing');
        }

        // Conduct due diligence assessment
        let due_diligence_data = {};
        let approval_score = 0;
        let onboarding_stage = 'INITIAL_REVIEW';

        // Business model assessment
        if (business_model) {
            const model_score = Math.min(100, (business_model.clarity || 50) + (business_model.traction || 20) + (business_model.market_size || 30));
            due_diligence_data.business_model = {
                score: model_score,
                revenue_streams: business_model.revenue_streams || [],
                target_market: business_model.target_market || '',
                competitive_advantage: business_model.competitive_advantage || '',
                clarity_assessment: model_score >= 80 ? 'EXCELLENT' : model_score >= 60 ? 'GOOD' : 'NEEDS_IMPROVEMENT'
            };
            approval_score += model_score * 0.3;
        }

        // Team assessment
        if (team_details) {
            const team_score = Math.min(100, (team_details.experience || 40) + (team_details.advisors || 30) + (team_details.commitment || 30));
            due_diligence_data.team = {
                score: team_score,
                founder_background: team_details.founder_background || '',
                team_size: team_details.team_size || 1,
                advisors: team_details.advisors || [],
                commitment_level: team_score >= 80 ? 'HIGH' : team_score >= 60 ? 'MEDIUM' : 'LOW'
            };
            approval_score += team_score * 0.25;
        }

        // Financial assessment
        if (funding_requirements) {
            const funding_score = Math.min(100, 100 - (funding_requirements.amount / 1000000 * 10));
            due_diligence_data.financial = {
                score: funding_score,
                requested_amount: funding_requirements.amount,
                use_of_funds: funding_requirements.use_of_funds || '',
                valuation: funding_requirements.valuation || 0,
                equity_offered: funding_requirements.equity_offered || 0
            };
            approval_score += funding_score * 0.2;
        }

        // Technical feasibility
        due_diligence_data.technical = {
            feasibility_score: Math.floor(Math.random() * 30) + 70,
            development_timeline: Math.floor(Math.random() * 12) + 6,
            resource_requirements: 'MEDIUM',
            technical_complexity: business_model?.technical_complexity || 'MEDIUM'
        };
        approval_score += due_diligence_data.technical.feasibility_score * 0.25;

        // Determine onboarding stage
        if (approval_score >= 80) {
            onboarding_stage = 'APPROVED';
        } else if (approval_score >= 60) {
            onboarding_stage = 'CONDITIONAL_APPROVAL';
        } else if (approval_score >= 40) {
            onboarding_stage = 'ADDITIONAL_REVIEW';
        } else {
            onboarding_stage = 'REJECTED';
        }

        // Store onboarding data
        const onboardingData = {
            agent_id: 10,
            project_name,
            application_status: onboarding_stage,
            due_diligence_data: JSON.stringify(due_diligence_data),
            approval_score: Math.round(approval_score),
            onboarding_stage
        };

        const response = await fetch(`${supabaseUrl}/rest/v1/project_onboarding`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${serviceRoleKey}`,
                'apikey': serviceRoleKey,
                'Content-Type': 'application/json',
                'Prefer': 'return=representation'
            },
            body: JSON.stringify(onboardingData)
        });

        if (!response.ok) {
            throw new Error('Failed to store onboarding data');
        }

        const onboarding = await response.json();

        // Generate next steps based on stage
        let next_steps = [];
        let timeline = '';

        if (onboarding_stage === 'APPROVED') {
            next_steps = [
                'Sign investor agreements',
                'Complete KYC verification',
                'Access to agent marketplace',
                'Begin project development',
                'Schedule regular check-ins'
            ];
            timeline = 'Immediate - 1 week';
        } else if (onboarding_stage === 'CONDITIONAL_APPROVAL') {
            next_steps = [
                'Provide additional team information',
                'Refine business model documentation',
                'Complete technical feasibility assessment',
                'Address specific due diligence gaps'
            ];
            timeline = '1-2 weeks';
        } else if (onboarding_stage === 'ADDITIONAL_REVIEW') {
            next_steps = [
                'Strengthen team composition',
                'Improve business model clarity',
                'Provide more detailed financial projections',
                'Consider partnership opportunities'
            ];
            timeline = '2-4 weeks';
        } else {
            next_steps = [
                'Complete business plan overhaul',
                'Gain relevant industry experience',
                'Seek co-founders or advisors',
                'Reapply after 6 months'
            ];
            timeline = '6+ months';
        }

        const result = {
            onboarding_id: onboarding[0].id,
            project_name,
            status: onboarding_stage,
            approval_score: onboarding[0].approval_score,
            due_diligence_summary: due_diligence_data,
            next_steps,
            estimated_timeline: timeline,
            recommended_agents: onboarding_stage === 'APPROVED' ? [1, 2, 13] : // Validator, Smart Contract, Risk Score
                               onboarding_stage === 'CONDITIONAL_APPROVAL' ? [1, 7] : // Validator, Analytics
                               onboarding_stage === 'ADDITIONAL_REVIEW' ? [15, 8] : // Financial Planner, Legal Compliance
                               [17, 7], // Problem Refinement, Analytics
            success: true
        };

        return new Response(JSON.stringify({ data: result }), {
            headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });

    } catch (error) {
        console.error('Agent #10 Project Onboarding error:', error);

        const errorResponse = {
            error: {
                code: 'PROJECT_ONBOARDING_ERROR',
                message: error.message
            }
        };

        return new Response(JSON.stringify(errorResponse), {
            status: 500,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });
    }
});