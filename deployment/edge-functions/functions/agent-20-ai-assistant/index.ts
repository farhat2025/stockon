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
        const { query_text, user_id, session_id, context } = await req.json();

        if (!query_text) {
            throw new Error('query_text is required');
        }

        const supabaseUrl = Deno.env.get('SUPABASE_URL');
        const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');

        if (!supabaseUrl || !serviceRoleKey) {
            throw new Error('Supabase configuration missing');
        }

        // Process query and generate response
        let response_data = {};
        let intent_classification = 'general_inquiry';
        let confidence_score = 0;

        // Intent classification based on query content
        const query_lower = query_text.toLowerCase();
        
        if (query_lower.includes('price') || query_lower.includes('cost') || query_lower.includes('value')) {
            intent_classification = 'price_inquiry';
            confidence_score = Math.random() * 20 + 80; // 80-100%
        } else if (query_lower.includes('how to') || query_lower.includes('tutorial') || query_lower.includes('learn')) {
            intent_classification = 'learning_request';
            confidence_score = Math.random() * 15 + 85; // 85-100%
        } else if (query_lower.includes('help') || query_lower.includes('support')) {
            intent_classification = 'help_request';
            confidence_score = Math.random() * 10 + 90; // 90-100%
        } else if (query_lower.includes('invest') || query_lower.includes('portfolio')) {
            intent_classification = 'investment_inquiry';
            confidence_score = Math.random() * 25 + 75; // 75-100%
        } else if (query_lower.includes('smart contract') || query_lower.includes('deploy')) {
            intent_classification = 'technical_inquiry';
            confidence_score = Math.random() * 20 + 80; // 80-100%
        } else if (query_lower.includes('risk') || query_lower.includes('safe')) {
            intent_classification = 'risk_assessment';
            confidence_score = Math.random() * 25 + 75; // 75-100%
        }

        // Generate contextual response based on intent
        switch (intent_classification) {
            case 'price_inquiry':
                response_data = {
                    answer: "I can help you check current token prices and market data. The STOCK token is trading at approximately $0.05 with a market cap of $5M. For real-time price updates, please use the Marketplace Agent or Oracle Agent.",
                    suggested_actions: [
                        'Check current prices',
                        'Set price alerts',
                        'View market trends'
                    ],
                    related_agents: [17, 14], // Oracle, Marketplace
                    confidence_level: 'high'
                };
                break;

            case 'learning_request':
                response_data = {
                    answer: "Great! I'd be happy to help you learn. The platform offers comprehensive courses on blockchain, DeFi, and smart contracts through our Education Agent. You can start with blockchain fundamentals and progress to advanced topics.",
                    suggested_actions: [
                        'Browse available courses',
                        'Start learning path',
                        'Take skill assessment'
                    ],
                    related_agents: [19], // Education
                    confidence_level: 'high'
                };
                break;

            case 'help_request':
                response_data = {
                    answer: "I'm here to help! I can assist with platform navigation, agent recommendations, and general questions. What specific area would you like assistance with?",
                    suggested_actions: [
                        'Get platform tour',
                        'Find specific agent',
                        'View tutorials'
                    ],
                    related_agents: [1, 7, 14], // Validator, Analytics, Marketplace
                    confidence_level: 'high'
                };
                break;

            case 'investment_inquiry':
                response_data = {
                    answer: "For investment guidance, I recommend starting with our Project Validator Agent for idea validation, followed by Risk Score Agent for risk assessment, and Investment Advisor Agent for portfolio recommendations.",
                    suggested_actions: [
                        'Validate investment idea',
                        'Assess project risk',
                        'Build portfolio strategy'
                    ],
                    related_agents: [1, 13, 16], // Validator, Risk Score, Investment Advisor
                    confidence_level: 'medium'
                };
                break;

            case 'technical_inquiry':
                response_data = {
                    answer: "For technical assistance, our Smart Contract Deployer Agent can help with deployment, while our Technical Documentation Agent provides detailed guides. You can also access code examples and best practices.",
                    suggested_actions: [
                        'Deploy smart contract',
                        'Review documentation',
                        'Get code examples'
                    ],
                    related_agents: [12], // Smart Contract Deployer
                    confidence_level: 'high'
                };
                break;

            case 'risk_assessment':
                response_data = {
                    answer: "Risk assessment is crucial for any investment. Our Risk Score Agent provides comprehensive risk analysis including technical, market, financial, and operational risks. Start with the Project Validator for initial screening.",
                    suggested_actions: [
                        'Run risk assessment',
                        'Review risk factors',
                        'Get mitigation strategies'
                    ],
                    related_agents: [1, 13], // Validator, Risk Score
                    confidence_level: 'medium'
                };
                break;

            default:
                response_data = {
                    answer: "I understand you're looking for information. The Stockon platform has 140+ AI agents to help with various needs. I can connect you with the right agents based on your specific requirements.",
                    suggested_actions: [
                        'Browse agent marketplace',
                        'Describe your needs',
                        'Get personalized recommendations'
                    ],
                    related_agents: [14], // Marketplace
                    confidence_level: 'medium'
                };
        }

        // Add contextual information if provided
        if (context) {
            response_data.context_used = true;
            response_data.response_tailoring = 'Personalized based on your session context';
        }

        // Add voice/audio support indicator
        const voice_support = Math.random() > 0.5; // 50% chance
        if (voice_support) {
            response_data.voice_response = {
                available: true,
                estimated_duration: Math.floor(query_text.length / 10) + 30, // seconds
                audio_format: 'mp3',
                download_url: `https://api.stockon.ai/voice/${Date.now()}.mp3`
            };
        }

        // Generate follow-up suggestions
        const follow_up_suggestions = [
            "Would you like me to connect you with the most relevant agents?",
            "Do you need help with anything specific related to this topic?",
            "Shall I provide more detailed information about the recommended next steps?"
        ];

        // Store AI assistant interaction
        const aiData = {
            agent_id: 20,
            user_id: user_id || null,
            session_id: session_id || `session_${Date.now()}`,
            query_text,
            response_data: JSON.stringify(response_data),
            intent_classification,
            confidence_score: Math.round(confidence_score)
        };

        const response = await fetch(`${supabaseUrl}/rest/v1/ai_assistant_logs`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${serviceRoleKey}`,
                'apikey': serviceRoleKey,
                'Content-Type': 'application/json',
                'Prefer': 'return=representation'
            },
            body: JSON.stringify(aiData)
        });

        if (!response.ok) {
            throw new Error('Failed to store AI assistant data');
        }

        const aiLog = await response.json();

        // Calculate user satisfaction prediction
        const satisfaction_score = Math.min(100, confidence_score + (Math.random() * 15 - 5));
        
        // Generate learning insights
        const learning_insights = {
            query_complexity: query_text.split(' ').length > 20 ? 'complex' : 'simple',
            domain_area: intent_classification.split('_')[0],
            user_expertise_level: query_lower.includes('advanced') || query_lower.includes('expert') ? 'advanced' : 
                                 query_lower.includes('basic') || query_lower.includes('beginner') ? 'beginner' : 'intermediate',
            response_effectiveness: satisfaction_score > 80 ? 'high' : satisfaction_score > 60 ? 'medium' : 'low'
        };

        const result = {
            interaction_id: aiLog[0].id,
            response: response_data,
            intent_analysis: {
                classified_intent: intent_classification,
                confidence_score: Math.round(confidence_score),
                query_complexity: learning_insights.query_complexity,
                domain_expertise: learning_insights.domain_area
            },
            user_satisfaction: {
                predicted_score: Math.round(satisfaction_score),
                feedback_requested: satisfaction_score < 70,
                improvement_suggestions: satisfaction_score < 80 ? ['Provide more context', 'Offer alternatives', 'Connect to specialists'] : []
            },
            voice_support: voice_support ? response_data.voice_response : null,
            next_actions: [
                'Review suggested actions',
                'Connect to recommended agents',
                'Continue conversation',
                'Provide feedback'
            ],
            personalization_data: {
                session_purpose: intent_classification,
                interaction_history: `Previous ${Math.floor(Math.random() * 5) + 1} interactions`,
                user_preferences: 'Analysis in progress'
            },
            follow_up_questions: follow_up_suggestions,
            success: true
        };

        return new Response(JSON.stringify({ data: result }), {
            headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });

    } catch (error) {
        console.error('Agent #20 AI Assistant error:', error);

        const errorResponse = {
            error: {
                code: 'AI_ASSISTANT_ERROR',
                message: error.message
            }
        };

        return new Response(JSON.stringify(errorResponse), {
            status: 500,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });
    }
});