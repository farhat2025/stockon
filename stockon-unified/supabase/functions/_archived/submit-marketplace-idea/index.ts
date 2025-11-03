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
        const { name, category, description, targetMarket, pricingModel } = await req.json();

        if (!name || !description) {
            throw new Error('Name and description are required');
        }

        const supabaseUrl = Deno.env.get('SUPABASE_URL');
        const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');

        if (!supabaseUrl || !serviceRoleKey) {
            throw new Error('Supabase configuration missing');
        }

        // Get user from auth header
        const authHeader = req.headers.get('authorization');
        if (!authHeader) {
            throw new Error('No authorization header');
        }

        const token = authHeader.replace('Bearer ', '');

        // Verify token and get user
        const userResponse = await fetch(`${supabaseUrl}/auth/v1/user`, {
            headers: {
                'Authorization': `Bearer ${token}`,
                'apikey': serviceRoleKey
            }
        });

        if (!userResponse.ok) {
            throw new Error('Invalid token');
        }

        const userData = await userResponse.json();
        const userId = userData.id;

        // Create agent idea
        const ideaResponse = await fetch(`${supabaseUrl}/rest/v1/agent_ideas`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${serviceRoleKey}`,
                'apikey': serviceRoleKey,
                'Content-Type': 'application/json',
                'Prefer': 'return=representation'
            },
            body: JSON.stringify({
                name,
                category,
                description,
                target_market: targetMarket,
                pricing_model: pricingModel,
                status: 'submitted',
                created_by: userId,
                source: 'marketplace'
            })
        });

        if (!ideaResponse.ok) {
            const errorText = await ideaResponse.text();
            throw new Error(`Failed to create agent idea: ${errorText}`);
        }

        const ideaData = await ideaResponse.json();
        const agentIdeaId = ideaData[0].id;

        // Create marketplace submission
        const submissionResponse = await fetch(`${supabaseUrl}/rest/v1/marketplace_submissions`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${serviceRoleKey}`,
                'apikey': serviceRoleKey,
                'Content-Type': 'application/json',
                'Prefer': 'return=representation'
            },
            body: JSON.stringify({
                submitter_id: userId,
                agent_idea_id: agentIdeaId,
                revenue_share_pct: 20.0,
                status: 'pending'
            })
        });

        if (!submissionResponse.ok) {
            const errorText = await submissionResponse.text();
            throw new Error(`Failed to create marketplace submission: ${errorText}`);
        }

        const submissionData = await submissionResponse.json();

        return new Response(JSON.stringify({
            data: {
                agentIdea: ideaData[0],
                submission: submissionData[0],
                message: 'Idea submitted successfully! It will be reviewed and validated.'
            }
        }), {
            headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });

    } catch (error) {
        console.error('Marketplace submission error:', error);

        return new Response(JSON.stringify({
            error: {
                code: 'SUBMISSION_FAILED',
                message: error.message
            }
        }), {
            status: 500,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });
    }
});
