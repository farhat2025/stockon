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
        const { project_name, problem_statement, target_industry, solution_description } = await req.json();

        if (!project_name || !problem_statement || !target_industry) {
            throw new Error('project_name, problem_statement, and target_industry are required');
        }

        const supabaseUrl = Deno.env.get('SUPABASE_URL');
        const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
        const openaiKey = Deno.env.get('OPENAI_API_KEY');
        const anthropicKey = Deno.env.get('ANTHROPIC_API_KEY');

        if (!supabaseUrl || !serviceRoleKey) {
            throw new Error('Supabase configuration missing');
        }

        // Step 1: Call Agent #13 for risk assessment
        const riskResponse = await fetch(`${supabaseUrl}/functions/v1/agent-13-risk-score`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${serviceRoleKey}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                idea_text: `${problem_statement} ${solution_description || ''}`,
                target_industry,
                project_name
            })
        });

        if (!riskResponse.ok) {
            throw new Error('Failed to get risk assessment from Agent #13');
        }

        const riskData = await riskResponse.json();
        const riskAssessment = riskData.data;

        // Step 2: Get market data
        const marketResponse = await fetch(
            `${supabaseUrl}/rest/v1/industry_market_data?industry=eq.${target_industry}&select=*`,
            {
                headers: {
                    'Authorization': `Bearer ${serviceRoleKey}`,
                    'apikey': serviceRoleKey,
                    'Content-Type': 'application/json'
                }
            }
        );

        let marketData = null;
        if (marketResponse.ok) {
            const marketResults = await marketResponse.json();
            marketData = marketResults[0] || null;
        }

        // Step 3: Analyze problem clarity using LLM (if available) or fallback logic
        let clarityScore = 50;
        let llmAnalysis = null;
        let strengths: string[] = [];
        let weaknesses: string[] = [];

        if (openaiKey) {
            // Use OpenAI GPT-4 for analysis
            try {
                const gptResponse = await fetch('https://api.openai.com/v1/chat/completions', {
                    method: 'POST',
                    headers: {
                        'Authorization': `Bearer ${openaiKey}`,
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        model: 'gpt-4',
                        messages: [
                            {
                                role: 'system',
                                content: 'You are an expert startup validator. Analyze the problem statement and solution for clarity, market viability, and potential. Return a JSON object with: clarity_score (0-100), strengths (array of 3-5 strings), weaknesses (array of 3-5 strings), and overall_assessment (string).'
                            },
                            {
                                role: 'user',
                                content: `Project: ${project_name}\nIndustry: ${target_industry}\nProblem: ${problem_statement}\nSolution: ${solution_description || 'Not provided'}\n\nAnalyze this project idea.`
                            }
                        ],
                        temperature: 0.7,
                        max_tokens: 800
                    })
                });

                if (gptResponse.ok) {
                    const gptData = await gptResponse.json();
                    const content = gptData.choices[0].message.content;
                    
                    // Try to parse JSON from response
                    const jsonMatch = content.match(/\{[\s\S]*\}/);
                    if (jsonMatch) {
                        llmAnalysis = JSON.parse(jsonMatch[0]);
                        clarityScore = llmAnalysis.clarity_score || 50;
                        strengths = llmAnalysis.strengths || [];
                        weaknesses = llmAnalysis.weaknesses || [];
                    }
                }
            } catch (llmError) {
                console.error('LLM analysis failed, using fallback:', llmError);
            }
        } else if (anthropicKey) {
            // Use Anthropic Claude for analysis
            try {
                const claudeResponse = await fetch('https://api.anthropic.com/v1/messages', {
                    method: 'POST',
                    headers: {
                        'x-api-key': anthropicKey,
                        'anthropic-version': '2023-06-01',
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        model: 'claude-3-sonnet-20240229',
                        max_tokens: 800,
                        messages: [
                            {
                                role: 'user',
                                content: `You are an expert startup validator. Analyze this project and return ONLY a JSON object with: clarity_score (0-100), strengths (array of strings), weaknesses (array of strings), and overall_assessment (string).\n\nProject: ${project_name}\nIndustry: ${target_industry}\nProblem: ${problem_statement}\nSolution: ${solution_description || 'Not provided'}`
                            }
                        ]
                    })
                });

                if (claudeResponse.ok) {
                    const claudeData = await claudeResponse.json();
                    const content = claudeData.content[0].text;
                    
                    const jsonMatch = content.match(/\{[\s\S]*\}/);
                    if (jsonMatch) {
                        llmAnalysis = JSON.parse(jsonMatch[0]);
                        clarityScore = llmAnalysis.clarity_score || 50;
                        strengths = llmAnalysis.strengths || [];
                        weaknesses = llmAnalysis.weaknesses || [];
                    }
                }
            } catch (llmError) {
                console.error('LLM analysis failed, using fallback:', llmError);
            }
        }

        // Fallback: Basic heuristic analysis if no LLM available or LLM failed
        if (!llmAnalysis) {
            // Problem statement clarity heuristics
            const wordCount = problem_statement.split(/\s+/).length;
            const hasSpecifics = /\d+/.test(problem_statement); // Has numbers
            const hasSolution = solution_description && solution_description.length > 50;

            clarityScore = 40;
            if (wordCount > 20) clarityScore += 15;
            if (wordCount > 50) clarityScore += 10;
            if (hasSpecifics) clarityScore += 10;
            if (hasSolution) clarityScore += 15;

            strengths = [
                marketData ? `${target_industry} market size: $${marketData.market_size_billions}B` : 'Industry has potential',
                wordCount > 30 ? 'Detailed problem statement provided' : 'Problem statement provided',
                hasSolution ? 'Solution approach defined' : 'Focused on solving a problem'
            ];

            weaknesses = [];
            if (wordCount < 20) weaknesses.push('Problem statement could be more detailed');
            if (!solution_description) weaknesses.push('Solution description not provided');
            if (riskAssessment.risk_level === 'HIGH') weaknesses.push('High-risk industry with regulatory challenges');
            if (marketData && marketData.competition_level === 'HIGH') weaknesses.push('High competition in target market');
        }

        // Step 4: Calculate final validation score
        // Formula: 40% Market Size + 40% Problem Clarity + 20% Risk Score
        let marketScore = 50; // Default
        if (marketData) {
            marketScore = Math.min((marketData.market_size_billions / 10) * 100, 100);
        }

        const riskScore = 100 - riskAssessment.risk_score; // Invert risk (lower risk = higher score)
        
        const validation_score = Math.round(
            (marketScore * 0.4) + (clarityScore * 0.4) + (riskScore * 0.2)
        );

        // Step 5: Recommend agents based on score
        let recommended_agents: number[] = [];
        if (validation_score >= 80) {
            recommended_agents = [7, 14]; // Business Designer, Marketplace Manager
        } else if (validation_score >= 60) {
            recommended_agents = [7, 15]; // Business Designer, Financial Planner
        } else if (validation_score >= 40) {
            recommended_agents = [15, 3]; // Financial Planner, Growth Strategist
        } else {
            recommended_agents = [5, 17]; // Risk Analyst, Problem Refinement
        }

        const result = {
            validation_score,
            risk_score: riskAssessment.risk_score,
            risk_level: riskAssessment.risk_level,
            strengths,
            weaknesses,
            recommended_agents,
            market_data: marketData ? {
                size_billions: marketData.market_size_billions,
                competition_level: marketData.competition_level,
                growth_rate: marketData.growth_rate,
                avg_profit_margin: marketData.avg_profit_margin
            } : null,
            risk_factors: riskAssessment.risk_factors,
            analysis_method: llmAnalysis ? 'AI-powered' : 'Heuristic-based',
            overall_assessment: llmAnalysis?.overall_assessment || `Project shows ${validation_score >= 60 ? 'promising' : 'moderate'} potential with ${riskAssessment.risk_level.toLowerCase()} risk level.`
        };

        return new Response(JSON.stringify({ data: result }), {
            headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });

    } catch (error) {
        console.error('Agent #1 Project Validator error:', error);

        const errorResponse = {
            error: {
                code: 'PROJECT_VALIDATION_FAILED',
                message: error.message
            }
        };

        return new Response(JSON.stringify(errorResponse), {
            status: 500,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });
    }
});
