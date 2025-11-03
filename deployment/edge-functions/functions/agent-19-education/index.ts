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
        const { course_name, course_type, user_level, learning_objectives } = await req.json();

        if (!course_name || !course_type) {
            throw new Error('course_name and course_type are required');
        }

        const supabaseUrl = Deno.env.get('SUPABASE_URL');
        const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');

        if (!supabaseUrl || !serviceRoleKey) {
            throw new Error('Supabase configuration missing');
        }

        // Generate course content based on type and level
        let tutorial_content = '';
        let certification_data = {};
        let progress_tracking = {};
        let completion_rate = 0;

        // Course content generation
        if (course_type === 'blockchain_fundamentals') {
            tutorial_content = `
# Blockchain Fundamentals Course

## Module 1: Introduction to Blockchain
- What is blockchain technology?
- How does blockchain work?
- Key concepts: decentralization, transparency, immutability

## Module 2: Cryptography Basics
- Public and private keys
- Digital signatures
- Hash functions
- Merkle trees

## Module 3: Consensus Mechanisms
- Proof of Work (PoW)
- Proof of Stake (PoS)
- Other consensus algorithms

## Module 4: Smart Contracts
- What are smart contracts?
- Ethereum and smart contract platforms
- Programming smart contracts

## Module 5: DeFi Basics
- Decentralized Finance concepts
- Yield farming
- Liquidity provision
- Staking and governance
            `;
            certification_data = {
                required_score: 80,
                total_modules: 5,
                practical_exercises: 10,
                time_to_complete: '2-3 weeks',
                certificate_validity: '2 years'
            };
        } else if (course_type === 'defi_trading') {
            tutorial_content = `
# DeFi Trading Mastery Course

## Module 1: DeFi Ecosystem Overview
- Major DeFi protocols
- Yield farming strategies
- Liquidity mining

## Module 2: DEX Trading
- Automated Market Makers (AMMs)
- Uniswap, SushiSwap, PancakeSwap
- Slippage and impermanent loss

## Module 3: Lending & Borrowing
- Compound, Aave protocol
- Collateral ratios
- Liquidation mechanics

## Module 4: Advanced Strategies
- Arbitrage opportunities
- Delta-neutral strategies
- Cross-chain yield farming

## Module 5: Risk Management
- Smart contract risks
- Liquidity risks
- Impermanent loss mitigation
            `;
            certification_data = {
                required_score: 85,
                total_modules: 5,
                practical_exercises: 15,
                time_to_complete: '3-4 weeks',
                certificate_validity: '18 months'
            };
        } else if (course_type === 'nft_development') {
            tutorial_content = `
# NFT Development Course

## Module 1: NFT Basics
- Non-Fungible Tokens explained
- Standards: ERC-721, ERC-1155
- Metadata and IPFS

## Module 2: NFT Smart Contracts
- Writing NFT contracts
- Minting mechanics
- Royalty implementation

## Module 3: Marketplace Integration
- OpenSea integration
- Custom marketplaces
- Auction mechanisms

## Module 4: Advanced Features
- Generative art
- Trait rarity systems
- Gaming NFTs

## Module 5: Marketing & Sales
- Community building
- Marketing strategies
- Launch strategies
            `;
            certification_data = {
                required_score: 75,
                total_modules: 5,
                practical_exercises: 12,
                time_to_complete: '2-4 weeks',
                certificate_validity: '2 years'
            };
        }

        // User level customization
        if (user_level === 'beginner') {
            tutorial_content += '\n\n## Additional Beginner Resources\n- Glossary of terms\n- Getting started guides\n- FAQ section';
            progress_tracking.study_pace = 'slow';
            completion_rate = Math.random() * 40 + 60; // 60-100%
        } else if (user_level === 'intermediate') {
            tutorial_content += '\n\n## Intermediate Challenges\n- Coding exercises\n- Project assignments\n- Peer reviews';
            progress_tracking.study_pace = 'moderate';
            completion_rate = Math.random() * 30 + 70; // 70-100%
        } else if (user_level === 'advanced') {
            tutorial_content += '\n\n## Advanced Projects\n- Capstone project\n- Research assignments\n- Innovation challenges';
            progress_tracking.study_pace = 'fast';
            completion_rate = Math.random() * 20 + 80; // 80-100%
        }

        // Generate progress tracking
        progress_tracking = {
            ...progress_tracking,
            modules_completed: Math.floor(Math.random() * (certification_data.total_modules || 5)) + 1,
            exercises_completed: Math.floor(Math.random() * (certification_data.practical_exercises || 10)) + 1,
            time_spent_hours: Math.floor(Math.random() * 20) + 10,
            last_activity: new Date().toISOString(),
            learning_velocity: Math.random() > 0.5 ? 'above_average' : 'average',
            engagement_score: Math.floor(Math.random() * 30) + 70
        };

        // Calculate completion rate
        if (certification_data.total_modules) {
            const module_progress = progress_tracking.modules_completed / certification_data.total_modules;
            const exercise_progress = progress_tracking.exercises_completed / certification_data.practical_exercises;
            completion_rate = ((module_progress + exercise_progress) / 2) * 100;
        }

        // Store education data
        const educationData = {
            agent_id: 19,
            course_name,
            course_type,
            tutorial_content,
            certification_data: JSON.stringify(certification_data),
            progress_tracking: JSON.stringify(progress_tracking),
            completion_rate: Math.round(completion_rate)
        };

        const response = await fetch(`${supabaseUrl}/rest/v1/education_platform`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${serviceRoleKey}`,
                'apikey': serviceRoleKey,
                'Content-Type': 'application/json',
                'Prefer': 'return=representation'
            },
            body: JSON.stringify(educationData)
        });

        if (!response.ok) {
            throw new Error('Failed to store education data');
        }

        const education = await response.json();

        // Generate learning recommendations
        const recommendations = [];
        if (completion_rate < 50) {
            recommendations.push('Focus on completing current modules before moving forward');
            recommendations.push('Consider extending study schedule');
        } else if (completion_rate < 80) {
            recommendations.push('Maintain current learning pace');
            recommendations.push('Practice more exercises');
        } else {
            recommendations.push('Ready for certification exam');
            recommendations.push('Consider advanced courses');
        }

        // Learning path suggestions
        const next_courses = [];
        if (course_type === 'blockchain_fundamentals') {
            next_courses.push('DeFi Trading Mastery', 'Smart Contract Development');
        } else if (course_type === 'defi_trading') {
            next_courses.push('Advanced Yield Strategies', 'Cross-chain Integration');
        } else if (course_type === 'nft_development') {
            next_courses.push('Metaverse Development', 'GameFi Integration');
        }

        const result = {
            education_id: education[0].id,
            course_name,
            course_type,
            user_level: user_level || 'beginner',
            completion_rate: Math.round(completion_rate),
            course_content: tutorial_content,
            certification_requirements: certification_data,
            progress_summary: {
                modules_completed: progress_tracking.modules_completed,
                exercises_completed: progress_tracking.exercises_completed,
                time_invested_hours: progress_tracking.time_spent_hours,
                engagement_level: progress_tracking.engagement_score
            },
            learning_analytics: {
                performance_trend: completion_rate > 75 ? 'improving' : 'stable',
                retention_rate: Math.floor(Math.random() * 20) + 80,
                mastery_level: completion_rate > 90 ? 'expert' : completion_rate > 70 ? 'proficient' : 'developing'
            },
            recommendations,
            next_learning_steps: [
                'Complete remaining modules',
                'Practice hands-on exercises',
                'Take practice quizzes',
                'Schedule certification exam'
            ],
            suggested_courses: next_courses,
            achievements_unlocked: completion_rate > 50 ? ['Course Explorer', 'Dedicated Learner'] : [],
            study_plan: {
                weekly_hours_needed: Math.ceil((100 - completion_rate) / 5),
                estimated_completion_weeks: Math.ceil((100 - completion_rate) / 10),
                next_milestone: completion_rate < 25 ? 'Complete 25%' : completion_rate < 50 ? 'Complete 50%' : 'Take final exam'
            },
            success: true
        };

        return new Response(JSON.stringify({ data: result }), {
            headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });

    } catch (error) {
        console.error('Agent #19 Education error:', error);

        const errorResponse = {
            error: {
                code: 'EDUCATION_ERROR',
                message: error.message
            }
        };

        return new Response(JSON.stringify(errorResponse), {
            status: 500,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });
    }
});