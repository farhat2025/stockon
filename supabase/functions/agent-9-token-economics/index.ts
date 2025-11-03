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
        const { token_symbol, tokenomics_config, vesting_schedule, staking_rates, total_supply } = await req.json();

        if (!token_symbol || !tokenomics_config) {
            throw new Error('token_symbol and tokenomics_config are required');
        }

        const supabaseUrl = Deno.env.get('SUPABASE_URL');
        const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');

        if (!supabaseUrl || !serviceRoleKey) {
            throw new Error('Supabase configuration missing');
        }

        // Generate comprehensive tokenomics model
        const config = tokenomics_config;
        
        // Token allocation breakdown
        let allocation = config.allocation || {
            team: 0.15,
            investors: 0.20,
            community: 0.30,
            development: 0.20,
            marketing: 0.10,
            reserves: 0.05
        };

        // Vesting schedules
        let vesting = vesting_schedule || {
            team: { cliff_months: 12, duration_months: 48, monthly_release: (0.15 / 36).toFixed(4) },
            investors: { cliff_months: 6, duration_months: 24, monthly_release: (0.20 / 18).toFixed(4) },
            community: { cliff_months: 0, duration_months: 60, monthly_release: (0.30 / 60).toFixed(4) },
            development: { cliff_months: 3, duration_months: 36, monthly_release: (0.20 / 33).toFixed(4) },
            marketing: { cliff_months: 0, duration_months: 24, monthly_release: (0.10 / 24).toFixed(4) },
            reserves: { cliff_months: 24, duration_months: 120, monthly_release: (0.05 / 96).toFixed(4) }
        };

        // Staking rates
        let staking = staking_rates || {
            base_rate: 0.08, // 8% APY
            min_stake_amount: 100,
            lock_period_months: 3,
            early_withdrawal_penalty: 0.05
        };

        // Token utility and economic model
        const utility = config.utility || {
            governance_voting: true,
            transaction_fee_reduction: 0.02,
            staking_rewards: true,
            platform_access: true,
            liquidity_provision: true
        };

        // Calculate token metrics
        const totalSupply = total_supply || 1000000000; // 1B default
        const circulatingSupply = totalSupply * (1 - Object.values(allocation).reduce((a, b) => a + b, 0) + allocation.community + allocation.marketing);
        const initialPrice = config.initial_price || 0.05; // $0.05 default
        const marketCap = circulatingSupply * initialPrice;

        // Deflationary mechanics
        const deflationary_mechanics = {
            burn_rate: 0.01, // 1% of transaction fees
            buyback_program: config.buyback || true,
            staking_incentives: staking.base_rate,
            liquidity_rewards: 0.005
        };

        // Token release schedule
        const release_schedule = [];
        for (let month = 0; month <= 60; month += 6) {
            let monthly_release = 0;
            
            // Calculate releases for each allocation
            Object.entries(vesting).forEach(([category, schedule]) => {
                if (month >= (schedule.cliff_months || 0)) {
                    const elapsed_months = month - (schedule.cliff_months || 0);
                    if (elapsed_months <= schedule.duration_months) {
                        monthly_release += totalSupply * allocation[category] * schedule.monthly_release;
                    } else {
                        monthly_release += totalSupply * allocation[category] * schedule.monthly_release;
                    }
                }
            });
            
            release_schedule.push({
                month,
                token_release: Math.floor(monthly_release),
                cumulative_release: release_schedule.length > 0 ? 
                    release_schedule[release_schedule.length - 1].cumulative_release + Math.floor(monthly_release) : Math.floor(monthly_release)
            });
        }

        // Store token economics configuration
        const tokenomicsData = {
            agent_id: 9,
            token_symbol: token_symbol.toUpperCase(),
            tokenomics_config: JSON.stringify({
                allocation,
                utility,
                initial_price: initialPrice,
                market_cap: marketCap
            }),
            vesting_schedule: JSON.stringify(vesting),
            staking_rates: JSON.stringify(staking),
            total_supply: totalSupply,
            circulating_supply: Math.floor(circulatingSupply)
        };

        const response = await fetch(`${supabaseUrl}/rest/v1/token_economics`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${serviceRoleKey}`,
                'apikey': serviceRoleKey,
                'Content-Type': 'application/json',
                'Prefer': 'return=representation'
            },
            body: JSON.stringify(tokenomicsData)
        });

        if (!response.ok) {
            throw new Error('Failed to store token economics data');
        }

        const tokenRecord = await response.json();

        // Calculate economic health score
        let healthScore = 100;
        if (allocation.team > 0.20) healthScore -= 15;
        if (allocation.investors > 0.30) healthScore -= 10;
        if (staking.base_rate > 0.15) healthScore -= 20;
        if (allocation.community < 0.20) healthScore -= 10;

        const result = {
            tokenomics_id: tokenRecord[0].id,
            token_symbol: token_symbol.toUpperCase(),
            tokenomics_model: {
                total_supply: totalSupply,
                circulating_supply: Math.floor(circulatingSupply),
                initial_price: initialPrice,
                estimated_market_cap: marketCap,
                allocation_breakdown: allocation,
                vesting_schedule: vesting,
                staking_rates: staking,
                utility_features: utility,
                deflationary_mechanics
            },
            release_schedule: release_schedule.slice(0, 12), // First 12 months
            economic_health_score: Math.max(0, healthScore),
            recommendations: healthScore < 70 ? [
                'Reduce team allocation to below 20%',
                'Extend vesting periods for team/investors',
                'Increase community allocation',
                'Implement stronger deflationary mechanisms'
            ] : [
                'Tokenomics model is well-balanced',
                'Consider additional utility features',
                'Monitor token distribution closely'
            ],
            risk_assessment: {
                inflation_risk: allocation.team + allocation.investors > 0.50 ? 'HIGH' : 'MEDIUM',
                utility_risk: Object.keys(utility).length < 3 ? 'HIGH' : 'LOW',
                governance_risk: utility.governance_voting ? 'LOW' : 'MEDIUM'
            },
            projected_timeline: {
                token_release_complete: '60 months',
                full_utility_activation: '6 months',
                staking_go_live: '3 months'
            },
            success: true
        };

        return new Response(JSON.stringify({ data: result }), {
            headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });

    } catch (error) {
        console.error('Agent #9 Token Economics error:', error);

        const errorResponse = {
            error: {
                code: 'TOKEN_ECONOMICS_ERROR',
                message: error.message
            }
        };

        return new Response(JSON.stringify(errorResponse), {
            status: 500,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });
    }
});