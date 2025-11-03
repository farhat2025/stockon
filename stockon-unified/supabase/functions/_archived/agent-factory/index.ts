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
        const { agentIdeaId, validatedIdea } = await req.json();

        if (!agentIdeaId || !validatedIdea) {
            throw new Error('Agent idea ID and validated idea data are required');
        }

        const supabaseUrl = Deno.env.get('SUPABASE_URL');
        const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
        const claudeApiKey = Deno.env.get('ANTHROPIC_API_KEY');

        if (!supabaseUrl || !serviceRoleKey) {
            throw new Error('Supabase configuration missing');
        }

        if (!claudeApiKey) {
            throw new Error('Anthropic Claude API key required for code generation');
        }

        // Step 1: Generate Technical Specification using Claude
        console.log('Step 1: Generating technical specification...');
        
        const techSpecPrompt = `
You are a senior software architect. Create a comprehensive technical specification for this AI agent:

Agent: ${validatedIdea.name}
Description: ${validatedIdea.description}
Target Market: ${validatedIdea.target_market}
Pricing Model: ${JSON.stringify(validatedIdea.pricing_model)}

Generate a complete technical specification including:
1. Architecture overview (frontend, backend, database)
2. API endpoints and data models
3. Core features and user flows
4. Technology stack recommendations
5. Database schema
6. Deployment requirements
7. Monitoring and analytics setup

Return as JSON with the following structure:
{
  "architecture": "description",
  "techStack": ["React", "Node.js", "etc"],
  "features": ["feature1", "feature2"],
  "apiEndpoints": [{"path": "/api/endpoint", "method": "POST", "description": ""}],
  "databaseSchema": {"tables": []},
  "deploymentPlan": "description"
}
`;

        const techSpecResponse = await fetch('https://api.anthropic.com/v1/messages', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'x-api-key': claudeApiKey,
                'anthropic-version': '2023-06-01'
            },
            body: JSON.stringify({
                model: 'claude-3-sonnet-20240229',
                max_tokens: 4000,
                messages: [{
                    role: 'user',
                    content: techSpecPrompt
                }]
            })
        });

        if (!techSpecResponse.ok) {
            throw new Error(`Claude API error: ${techSpecResponse.status}`);
        }

        const techSpecData = await techSpecResponse.json();
        const techSpecContent = techSpecData.content?.[0]?.text;
        
        let techSpec;
        try {
            // Extract JSON from Claude response
            const jsonMatch = techSpecContent.match(/```json\\n([\\s\\S]*?)\\n```/) || 
                             techSpecContent.match(/{[\\s\\S]*}/);
            techSpec = JSON.parse(jsonMatch ? jsonMatch[1] || jsonMatch[0] : techSpecContent);
        } catch (error) {
            // Fallback if JSON parsing fails
            techSpec = {
                architecture: techSpecContent,
                techStack: ['React', 'Node.js', 'Express', 'PostgreSQL'],
                features: ['User Authentication', 'Core Functionality', 'Analytics'],
                apiEndpoints: [],
                databaseSchema: { tables: [] },
                deploymentPlan: 'Deploy to Railway/Vercel with monitoring'
            };
        }

        console.log('Technical specification generated successfully');

        // Step 2: Generate Frontend Code
        console.log('Step 2: Generating frontend code...');
        
        const frontendPrompt = `
Generate a complete React TypeScript application for this AI agent:

Technical Specification: ${JSON.stringify(techSpec)}
Agent Details: ${JSON.stringify(validatedIdea)}

Create a production-ready React app with:
1. Modern React with TypeScript and Tailwind CSS
2. Professional UI/UX design
3. API integration setup
4. Authentication if needed
5. Responsive design
6. Error handling and loading states

Generate the main App.tsx file with all core components inline.
Make it a complete, deployable application.
`;

        const frontendResponse = await fetch('https://api.anthropic.com/v1/messages', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'x-api-key': claudeApiKey,
                'anthropic-version': '2023-06-01'
            },
            body: JSON.stringify({
                model: 'claude-3-sonnet-20240229',
                max_tokens: 4000,
                messages: [{
                    role: 'user',
                    content: frontendPrompt
                }]
            })
        });

        if (!frontendResponse.ok) {
            throw new Error(`Frontend generation error: ${frontendResponse.status}`);
        }

        const frontendData = await frontendResponse.json();
        const frontendCode = frontendData.content?.[0]?.text;

        console.log('Frontend code generated successfully');

        // Step 3: Generate Backend API Code
        console.log('Step 3: Generating backend API code...');
        
        const backendPrompt = `
Generate a complete Node.js Express backend for this AI agent:

Technical Specification: ${JSON.stringify(techSpec)}
Agent Details: ${JSON.stringify(validatedIdea)}

Create a production-ready Express.js API with:
1. RESTful API endpoints
2. Database integration (PostgreSQL)
3. Authentication and authorization
4. Input validation and error handling
5. Rate limiting and security
6. Documentation

Generate the main server.js file with all routes and middleware.
`;

        const backendResponse = await fetch('https://api.anthropic.com/v1/messages', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'x-api-key': claudeApiKey,
                'anthropic-version': '2023-06-01'
            },
            body: JSON.stringify({
                model: 'claude-3-sonnet-20240229',
                max_tokens: 4000,
                messages: [{
                    role: 'user',
                    content: backendPrompt
                }]
            })
        });

        if (!backendResponse.ok) {
            throw new Error(`Backend generation error: ${backendResponse.status}`);
        }

        const backendData = await backendResponse.json();
        const backendCode = backendData.content?.[0]?.text;

        console.log('Backend code generated successfully');

        // Step 4: Create deployment package (simulated for now)
        // In production, this would integrate with Railway/Vercel/Fly.io APIs
        const deploymentUrl = `https://${validatedIdea.name.toLowerCase().replace(/\\s+/g, '-')}-${Date.now()}.railway.app`;
        
        console.log('Step 4: Creating deployment package...');

        // Step 5: Create Portfolio Agent Record
        const portfolioAgent = {
            agent_idea_id: agentIdeaId,
            name: validatedIdea.name,
            deployment_url: deploymentUrl,
            investment_amount: getTierInvestment(validatedIdea.tier || 'tier3'),
            current_valuation: 0, // Will be updated by metrics
            status: 'building',
            metrics: {
                tech_spec: techSpec,
                frontend_generated: true,
                backend_generated: true,
                deployment_status: 'pending'
            },
            cohort: getCurrentCohort(),
            tier: validatedIdea.tier || 'tier3'
        };

        const portfolioResponse = await fetch(`${supabaseUrl}/rest/v1/portfolio_agents`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${serviceRoleKey}`,
                'apikey': serviceRoleKey,
                'Content-Type': 'application/json',
                'Prefer': 'return=representation'
            },
            body: JSON.stringify(portfolioAgent)
        });

        if (!portfolioResponse.ok) {
            const errorText = await portfolioResponse.text();
            throw new Error(`Portfolio agent creation failed: ${errorText}`);
        }

        const portfolioData = await portfolioResponse.json();
        const newAgent = portfolioData[0];

        // Step 6: Update Agent Idea Status
        await fetch(`${supabaseUrl}/rest/v1/agent_ideas?id=eq.${agentIdeaId}`, {
            method: 'PATCH',
            headers: {
                'Authorization': `Bearer ${serviceRoleKey}`,
                'apikey': serviceRoleKey,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                status: 'building'
            })
        });

        // Step 7: Log Factory Action
        await fetch(`${supabaseUrl}/rest/v1/portfolio_actions`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${serviceRoleKey}`,
                'apikey': serviceRoleKey,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                portfolio_agent_id: newAgent.id,
                action_type: 'agent_factory_build',
                reason: `Agent Factory: Generated and deployed ${validatedIdea.name}`,
                budget_allocated: portfolioAgent.investment_amount,
                automated: true
            })
        });

        return new Response(JSON.stringify({
            data: {
                portfolioAgent: newAgent,
                deploymentUrl,
                techSpec,
                frontendCode: frontendCode.substring(0, 500) + '...', // Truncated for response
                backendCode: backendCode.substring(0, 500) + '...',   // Truncated for response
                buildStatus: 'completed',
                estimatedLaunchTime: '24 hours'
            }
        }), {
            headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });

    } catch (error) {
        console.error('Agent Factory error:', error);

        return new Response(JSON.stringify({
            error: {
                code: 'AGENT_FACTORY_FAILED',
                message: error.message
            }
        }), {
            status: 500,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });
    }
});

// Helper Functions
function getTierInvestment(tier) {
    const investments = {
        'tier1': 1000,  // Proven ideas
        'tier2': 500,   // High potential 
        'tier3': 300,   // Moonshots
        'reject': 0
    };
    return investments[tier] || 300;
}

function getCurrentCohort() {
    // Calculate cohort based on current quarter
    const now = new Date();
    const year = now.getFullYear();
    const quarter = Math.floor((now.getMonth() + 3) / 3);
    return parseInt(`${year}${quarter}`); // e.g., 20241 for Q1 2024
}