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
        const supabaseUrl = Deno.env.get('SUPABASE_URL');
        const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');

        if (!supabaseUrl || !serviceRoleKey) {
            throw new Error('Supabase configuration missing');
        }

        // Fetch all active portfolio agents
        const agentsResponse = await fetch(`${supabaseUrl}/rest/v1/portfolio_agents?status=eq.active`, {
            headers: {
                'Authorization': `Bearer ${serviceRoleKey}`,
                'apikey': serviceRoleKey,
                'Content-Type': 'application/json'
            }
        });

        if (!agentsResponse.ok) {
            throw new Error('Failed to fetch portfolio agents');
        }

        const agents = await agentsResponse.json();
        const actions = [];

        for (const agent of agents) {
            // Calculate weeks since deployment
            const deployedDate = new Date(agent.deployed_at);
            const now = new Date();
            const weeksSinceDeployment = Math.floor((now.getTime() - deployedDate.getTime()) / (7 * 24 * 60 * 60 * 1000));

            // Fetch recent revenue data
            const revenueResponse = await fetch(
                `${supabaseUrl}/rest/v1/agent_revenue?portfolio_agent_id=eq.${agent.id}&order=date.desc&limit=30`,
                {
                    headers: {
                        'Authorization': `Bearer ${serviceRoleKey}`,
                        'apikey': serviceRoleKey,
                        'Content-Type': 'application/json'
                    }
                }
            );

            if (!revenueResponse.ok) continue;

            const revenueData = await revenueResponse.json();
            if (!revenueData || revenueData.length === 0) continue;

            const latestMetrics = revenueData[0];
            const avgGrowth = revenueData.length >= 3 
                ? revenueData.slice(0, 3).reduce((sum, r) => sum + parseFloat(r.growth_rate || 0), 0) / 3
                : parseFloat(latestMetrics.growth_rate || 0);

            // KILL RULES
            let shouldKill = false;
            let killReason = '';
            let confidence = 0;

            // Rule 1: Week 4 - Zero customers (90% confidence, auto-execute)
            if (weeksSinceDeployment >= 4 && latestMetrics.customers === 0) {
                shouldKill = true;
                killReason = 'Week 4: Zero customers';
                confidence = 90;
            }

            // Rule 2: Week 8 - Less than 3 customers or <$50 MRR (85% confidence, auto-execute)
            if (weeksSinceDeployment >= 8 && (latestMetrics.customers < 3 || latestMetrics.mrr < 50)) {
                shouldKill = true;
                killReason = `Week 8: Low traction (${latestMetrics.customers} customers, $${latestMetrics.mrr} MRR)`;
                confidence = 85;
            }

            // Rule 3: Week 12 - Less than 10 customers or declining growth (80% confidence, auto-execute)
            if (weeksSinceDeployment >= 12 && (latestMetrics.customers < 10 || avgGrowth < -5)) {
                shouldKill = true;
                killReason = `Week 12: No growth (${latestMetrics.customers} customers, ${avgGrowth.toFixed(1)}% growth)`;
                confidence = 80;
            }

            // Rule 4: Negative margin for 3+ months (95% confidence, manual approval)
            const negativeMonths = revenueData.slice(0, 90).filter(r => r.profit < 0).length;
            if (negativeMonths >= 90) {
                shouldKill = true;
                killReason = `Negative margin for ${Math.floor(negativeMonths / 30)} months`;
                confidence = 95;
            }

            // Rule 5: Catastrophic churn - 50%+ monthly decline (90% confidence, auto-execute)
            if (avgGrowth < -50) {
                shouldKill = true;
                killReason = `Catastrophic churn: ${avgGrowth.toFixed(1)}% decline`;
                confidence = 90;
            }

            if (shouldKill && confidence >= 80) {
                // Execute kill
                await fetch(`${supabaseUrl}/rest/v1/portfolio_agents?id=eq.${agent.id}`, {
                    method: 'PATCH',
                    headers: {
                        'Authorization': `Bearer ${serviceRoleKey}`,
                        'apikey': serviceRoleKey,
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        status: 'killed',
                        killed_at: new Date().toISOString()
                    })
                });

                // Log action
                await fetch(`${supabaseUrl}/rest/v1/portfolio_actions`, {
                    method: 'POST',
                    headers: {
                        'Authorization': `Bearer ${serviceRoleKey}`,
                        'apikey': serviceRoleKey,
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        portfolio_agent_id: agent.id,
                        action_type: 'kill',
                        reason: `${killReason} (${confidence}% confidence)`,
                        budget_allocated: 0,
                        automated: true
                    })
                });

                actions.push({
                    agent_id: agent.id,
                    agent_name: agent.name,
                    action: 'KILL',
                    reason: killReason,
                    confidence: `${confidence}%`
                });
            }

            // SCALE RULES (only if not killed)
            if (!shouldKill) {
                let shouldScale = false;
                let scaleTier = '';
                let scaleBudget = 0;
                let scaleReason = '';

                // Tier 1: Early traction
                if (latestMetrics.customers >= 10 && latestMetrics.mrr >= 200 && avgGrowth >= 10) {
                    shouldScale = true;
                    scaleTier = 'scale_tier1';
                    scaleBudget = 500;
                    scaleReason = `Early traction: ${latestMetrics.customers} customers, $${latestMetrics.mrr} MRR, ${avgGrowth.toFixed(1)}% growth`;
                }

                // Tier 2: Proven growth
                if (latestMetrics.customers >= 20 && latestMetrics.mrr >= 500 && avgGrowth >= 15) {
                    shouldScale = true;
                    scaleTier = 'scale_tier2';
                    scaleBudget = 1000;
                    scaleReason = `Proven growth: ${latestMetrics.customers} customers, $${latestMetrics.mrr} MRR, ${avgGrowth.toFixed(1)}% growth`;
                }

                // Tier 3: Breakout success
                if (latestMetrics.customers >= 50 && latestMetrics.mrr >= 1000 && avgGrowth >= 20) {
                    shouldScale = true;
                    scaleTier = 'scale_tier3';
                    scaleBudget = 2000;
                    scaleReason = `Breakout success: ${latestMetrics.customers} customers, $${latestMetrics.mrr} MRR, ${avgGrowth.toFixed(1)}% growth`;
                }

                // Viral growth
                if (avgGrowth >= 50) {
                    shouldScale = true;
                    scaleTier = 'scale_viral';
                    scaleBudget = 3000;
                    scaleReason = `Viral growth: ${avgGrowth.toFixed(1)}% MoM growth`;
                }

                if (shouldScale) {
                    // Log scale action
                    await fetch(`${supabaseUrl}/rest/v1/portfolio_actions`, {
                        method: 'POST',
                        headers: {
                            'Authorization': `Bearer ${serviceRoleKey}`,
                            'apikey': serviceRoleKey,
                            'Content-Type': 'application/json'
                        },
                        body: JSON.stringify({
                            portfolio_agent_id: agent.id,
                            action_type: scaleTier,
                            reason: scaleReason,
                            budget_allocated: scaleBudget,
                            automated: true
                        })
                    });

                    // Update agent investment
                    const newInvestment = (agent.investment_amount || 0) + scaleBudget;
                    await fetch(`${supabaseUrl}/rest/v1/portfolio_agents?id=eq.${agent.id}`, {
                        method: 'PATCH',
                        headers: {
                            'Authorization': `Bearer ${serviceRoleKey}`,
                            'apikey': serviceRoleKey,
                            'Content-Type': 'application/json'
                        },
                        body: JSON.stringify({
                            investment_amount: newInvestment
                        })
                    });

                    actions.push({
                        agent_id: agent.id,
                        agent_name: agent.name,
                        action: 'SCALE',
                        tier: scaleTier,
                        budget: `$${scaleBudget}`,
                        reason: scaleReason
                    });
                }
            }
        }

        return new Response(JSON.stringify({
            data: {
                actions_taken: actions.length,
                actions: actions,
                timestamp: new Date().toISOString()
            }
        }), {
            headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });

    } catch (error) {
        console.error('Kill/scale rules error:', error);

        return new Response(JSON.stringify({
            error: {
                code: 'RULES_CHECK_FAILED',
                message: error.message
            }
        }), {
            status: 500,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });
    }
});
