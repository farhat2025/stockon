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
        const { idea_text, target_industry, project_name } = await req.json();

        if (!idea_text || !target_industry) {
            throw new Error('idea_text and target_industry are required');
        }

        const supabaseUrl = Deno.env.get('SUPABASE_URL');
        const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');

        if (!supabaseUrl || !serviceRoleKey) {
            throw new Error('Supabase configuration missing');
        }

        // Extract keywords from idea_text (simple lowercase tokenization)
        const ideaLower = idea_text.toLowerCase();
        const words = ideaLower.split(/\s+/).filter((w: string) => w.length > 3);

        // Fetch risk benchmarks from database
        const benchmarkResponse = await fetch(
            `${supabaseUrl}/rest/v1/risk_benchmarks?select=*`,
            {
                headers: {
                    'Authorization': `Bearer ${serviceRoleKey}`,
                    'apikey': serviceRoleKey,
                    'Content-Type': 'application/json'
                }
            }
        );

        if (!benchmarkResponse.ok) {
            throw new Error('Failed to fetch risk benchmarks');
        }

        const benchmarks = await benchmarkResponse.json();

        // Filter benchmarks for target industry or 'ANY'
        const relevantBenchmarks = benchmarks.filter((b: any) => 
            b.industry === target_industry || b.industry === 'ANY'
        );

        let highRiskMatches = 0;
        let lowRiskMatches = 0;
        const riskFactors: string[] = [];

        // Check for high-risk keywords
        const highRiskBenchmarks = relevantBenchmarks.filter((b: any) => b.risk_type === 'HIGH_RISK');
        for (const benchmark of highRiskBenchmarks) {
            for (const keyword of benchmark.keywords) {
                if (ideaLower.includes(keyword.toLowerCase())) {
                    highRiskMatches++;
                    riskFactors.push(`High-risk keyword detected: "${keyword}"`);
                }
            }
        }

        // Check for low-risk keywords
        const lowRiskBenchmarks = relevantBenchmarks.filter((b: any) => b.risk_type === 'LOW_RISK');
        for (const benchmark of lowRiskBenchmarks) {
            for (const keyword of benchmark.keywords) {
                if (ideaLower.includes(keyword.toLowerCase())) {
                    lowRiskMatches++;
                }
            }
        }

        // Calculate base score
        let baseScore = 50; // Start at medium
        baseScore += (lowRiskMatches * 5); // Low-risk keywords reduce risk
        baseScore -= (highRiskMatches * 20); // High-risk keywords increase risk

        // Apply industry multipliers
        const industryMultipliers: { [key: string]: number } = {
            'HEALTHCARE': 15,
            'FINANCE': 15,
            'FINTECH': 12,
            'DEEPTECH': 10,
            'ECOMMERCE': 5,
            'EDTECH': 3,
            'SAAS': 3,
            'MARKETING': 5,
            'ANALYTICS': 3
        };

        const industryAdjustment = industryMultipliers[target_industry] || 5;
        baseScore += industryAdjustment;

        // Ensure score stays within bounds
        const risk_score = Math.max(0, Math.min(100, baseScore));

        // Determine risk level
        let risk_level = 'LOW';
        if (risk_score > 60) {
            risk_level = 'HIGH';
        } else if (risk_score > 30) {
            risk_level = 'MEDIUM';
        }

        // Add industry-specific risk factors
        if (target_industry === 'HEALTHCARE' || target_industry === 'HEALTHTECH') {
            riskFactors.push('Healthcare industry requires FDA/regulatory compliance');
        }
        if (target_industry === 'FINANCE' || target_industry === 'FINTECH') {
            riskFactors.push('Financial sector has strict regulatory requirements');
        }

        // If no specific risk factors found, add general observations
        if (riskFactors.length === 0) {
            riskFactors.push(`Standard ${target_industry} industry risk profile`);
        }

        const result = {
            risk_score,
            risk_level,
            risk_factors: riskFactors,
            analysis: {
                high_risk_matches: highRiskMatches,
                low_risk_matches: lowRiskMatches,
                industry_adjustment: industryAdjustment,
                project_name: project_name || 'Unnamed Project'
            }
        };

        return new Response(JSON.stringify({ data: result }), {
            headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });

    } catch (error) {
        console.error('Agent #13 Risk Score error:', error);

        const errorResponse = {
            error: {
                code: 'RISK_ASSESSMENT_FAILED',
                message: error.message
            }
        };

        return new Response(JSON.stringify(errorResponse), {
            status: 500,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });
    }
});
