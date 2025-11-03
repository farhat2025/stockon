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
        const url = new URL(req.url);
        const pathParts = url.pathname.split('/').filter(p => p);
        
        const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
        const supabaseUrl = Deno.env.get('SUPABASE_URL');

        if (!serviceRoleKey || !supabaseUrl) {
            throw new Error('Supabase configuration missing');
        }

        // POST /invest - Process Investment (12-step workflow with project support)
        if (req.method === 'POST' && pathParts.includes('invest')) {
            const requestData = await req.json();
            const { agent_id, investor_user_id, amount_usdt, project_id } = requestData;
            
            // Step 1: Validate Agent
            const agentResponse = await fetch(`${supabaseUrl}/rest/v1/investment_agents?id=eq.${agent_id}&select=*`, {
                headers: {
                    'Authorization': `Bearer ${serviceRoleKey}`,
                    'apikey': serviceRoleKey
                }
            });
            
            const agents = await agentResponse.json();
            if (!agents || agents.length === 0) {
                return new Response(JSON.stringify({
                    success: false,
                    message: `Agent #${agent_id} not found`,
                    transaction_hash: ""
                }), { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
            }
            
            const agent = agents[0];
            if (!agent.is_active) {
                return new Response(JSON.stringify({
                    success: false,
                    message: "Agent is not currently active",
                    transaction_hash: ""
                }), { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
            }
            
            // Step 1.5: Validate Project (if project_id provided)
            let project = null;
            if (project_id) {
                const projectResponse = await fetch(`${supabaseUrl}/rest/v1/investment_projects?id=eq.${project_id}&select=*`, {
                    headers: {
                        'Authorization': `Bearer ${serviceRoleKey}`,
                        'apikey': serviceRoleKey
                    }
                });
                
                const projects = await projectResponse.json();
                if (!projects || projects.length === 0) {
                    return new Response(JSON.stringify({
                        success: false,
                        message: `Project #${project_id} not found`,
                        transaction_hash: ""
                    }), { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
                }
                
                project = projects[0];
                if (project.project_status !== 'ACTIVE') {
                    return new Response(JSON.stringify({
                        success: false,
                        message: "Project is not currently accepting investments",
                        transaction_hash: ""
                    }), { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
                }
                
                // Check if project has reached funding goal
                const remainingFunding = parseFloat(project.funding_goal_usdt) - parseFloat(project.current_funding_usdt);
                if (amount_usdt > remainingFunding) {
                    return new Response(JSON.stringify({
                        success: false,
                        message: `Project only needs $${remainingFunding.toFixed(2)} more to reach funding goal`,
                        transaction_hash: ""
                    }), { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
                }
            }
            
            // Step 2: Validate Investment Limits
            if (amount_usdt < agent.min_investment_usdt) {
                return new Response(JSON.stringify({
                    success: false,
                    message: `Minimum investment is $${agent.min_investment_usdt}`,
                    transaction_hash: ""
                }), { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
            }
            
            if (amount_usdt > agent.max_investment_usdt) {
                return new Response(JSON.stringify({
                    success: false,
                    message: `Maximum investment is $${agent.max_investment_usdt}`,
                    transaction_hash: ""
                }), { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
            }
            
            // Step 3: Validate Wallet
            const walletResponse = await fetch(`${supabaseUrl}/rest/v1/investment_wallets?user_id=eq.${investor_user_id}&select=*`, {
                headers: {
                    'Authorization': `Bearer ${serviceRoleKey}`,
                    'apikey': serviceRoleKey
                }
            });
            
            const wallets = await walletResponse.json();
            if (!wallets || wallets.length === 0) {
                return new Response(JSON.stringify({
                    success: false,
                    message: "Investor wallet not found",
                    transaction_hash: ""
                }), { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
            }
            
            const wallet = wallets[0];
            if (!wallet.is_verified) {
                return new Response(JSON.stringify({
                    success: false,
                    message: "Wallet must be verified first",
                    transaction_hash: ""
                }), { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
            }
            
            // Step 4: Check Balance
            const balance = parseFloat(wallet.balance_usdt);
            if (balance < amount_usdt) {
                return new Response(JSON.stringify({
                    success: false,
                    message: `Insufficient balance. Current: $${balance.toFixed(2)}, Required: $${amount_usdt}`,
                    transaction_hash: ""
                }), { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
            }
            
            // Step 5: Calculate Tokens
            const tokenPrice = parseFloat(agent.token_price_usdt);
            const tokensReceived = amount_usdt / tokenPrice;
            
            if (tokensReceived > agent.tokens_available) {
                return new Response(JSON.stringify({
                    success: false,
                    message: "Not enough tokens available",
                    transaction_hash: ""
                }), { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
            }
            
            // Step 6: Generate Transaction Hash (Blockchain Simulation)
            const txHash = await generateTransactionHash(wallet.wallet_address, agent_id, amount_usdt);
            const blockNumber = Math.floor(Math.random() * 1000000) + 15000000;
            const gasFee = 0.002 + (amount_usdt * 0.0001);
            
            // Step 7: Create Investment Record
            const investmentData = {
                investor_user_id,
                agent_id,
                project_id: project_id || null,
                amount_usdt,
                tokens_received: tokensReceived,
                transaction_hash: txHash,
                block_number: blockNumber,
                escrow_contract_address: "0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb1",
                status: 'CONFIRMED',
                metadata: {
                    gas_fee: gasFee,
                    network: 'ethereum_testnet',
                    token_price_at_purchase: tokenPrice,
                    project_name: project ? project.project_name : null
                }
            };
            
            const insertResponse = await fetch(`${supabaseUrl}/rest/v1/investments`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${serviceRoleKey}`,
                    'apikey': serviceRoleKey,
                    'Content-Type': 'application/json',
                    'Prefer': 'return=representation'
                },
                body: JSON.stringify(investmentData)
            });
            
            if (!insertResponse.ok) {
                const errorText = await insertResponse.text();
                throw new Error(`Database insert failed: ${errorText}`);
            }
            
            const investmentResult = await insertResponse.json();
            const investmentId = investmentResult[0].id;
            
            // Step 8: Update Wallet Balance
            const newBalance = balance - amount_usdt;
            await fetch(`${supabaseUrl}/rest/v1/investment_wallets?user_id=eq.${investor_user_id}`, {
                method: 'PATCH',
                headers: {
                    'Authorization': `Bearer ${serviceRoleKey}`,
                    'apikey': serviceRoleKey,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ 
                    balance_usdt: newBalance.toFixed(2),
                    updated_at: new Date().toISOString()
                })
            });
            
            // Step 9: Update Agent Available Tokens
            const newTokensAvailable = agent.tokens_available - tokensReceived;
            await fetch(`${supabaseUrl}/rest/v1/investment_agents?id=eq.${agent_id}`, {
                method: 'PATCH',
                headers: {
                    'Authorization': `Bearer ${serviceRoleKey}`,
                    'apikey': serviceRoleKey,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ tokens_available: Math.floor(newTokensAvailable) })
            });
            
            // Step 9.5: Update Project Funding (if project_id provided)
            if (project_id && project) {
                const newCurrentFunding = parseFloat(project.current_funding_usdt) + amount_usdt;
                const newTokensSold = parseInt(project.tokens_sold) + Math.floor(tokensReceived);
                const updateData: any = {
                    current_funding_usdt: newCurrentFunding.toFixed(2),
                    tokens_sold: newTokensSold,
                    updated_at: new Date().toISOString()
                };
                
                // Check if funding goal reached
                if (newCurrentFunding >= parseFloat(project.funding_goal_usdt)) {
                    updateData.project_status = 'FUNDED';
                }
                
                await fetch(`${supabaseUrl}/rest/v1/investment_projects?id=eq.${project_id}`, {
                    method: 'PATCH',
                    headers: {
                        'Authorization': `Bearer ${serviceRoleKey}`,
                        'apikey': serviceRoleKey,
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify(updateData)
                });
            }
            
            // Step 10: Record Blockchain Transaction
            const txData = {
                transaction_hash: txHash,
                from_wallet: wallet.wallet_address,
                to_wallet: "0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb1",
                amount: amount_usdt,
                gas_fee: gasFee,
                block_number: blockNumber,
                transaction_type: 'INVESTMENT',
                status: 'CONFIRMED'
            };
            
            await fetch(`${supabaseUrl}/rest/v1/blockchain_transactions`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${serviceRoleKey}`,
                    'apikey': serviceRoleKey,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(txData)
            });
            
            // Step 11: Create Audit Log
            await fetch(`${supabaseUrl}/rest/v1/investment_audit_log`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${serviceRoleKey}`,
                    'apikey': serviceRoleKey,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    investment_id: investmentId,
                    action: 'INVESTMENT_CREATED',
                    performed_by: investor_user_id,
                    new_status: 'CONFIRMED',
                    details: {
                        amount: amount_usdt,
                        tokens: tokensReceived,
                        tx_hash: txHash,
                        agent_name: agent.agent_name
                    }
                })
            });
            
            return new Response(JSON.stringify({
                success: true,
                message: "Investment secured in smart contract.",
                transaction_hash: txHash,
                investment_id: investmentId,
                tokens_received: tokensReceived.toFixed(8),
                estimated_confirmation_time: "2-5 minutes",
                block_number: blockNumber,
                gas_fee: gasFee.toFixed(6)
            }), { headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
        }
        
        // GET /investments/{id}/details - Get Investment Details
        if (req.method === 'GET' && pathParts.includes('investments') && pathParts.includes('details')) {
            const investmentId = pathParts[pathParts.indexOf('investments') + 1];
            
            const response = await fetch(`${supabaseUrl}/rest/v1/investments?id=eq.${investmentId}&select=*,investment_agents(agent_name,agent_type),investment_users(email,full_name)`, {
                headers: {
                    'Authorization': `Bearer ${serviceRoleKey}`,
                    'apikey': serviceRoleKey
                }
            });
            
            const investments = await response.json();
            if (!investments || investments.length === 0) {
                return new Response(JSON.stringify({ error: "Investment not found" }), { 
                    status: 404, 
                    headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
                });
            }
            
            const investment = investments[0];
            return new Response(JSON.stringify({
                data: {
                    id: investment.id,
                    agent_name: investment.investment_agents?.agent_name,
                    agent_type: investment.investment_agents?.agent_type,
                    investor_email: investment.investment_users?.email,
                    investor_name: investment.investment_users?.full_name,
                    amount_usdt: investment.amount_usdt,
                    tokens_received: investment.tokens_received,
                    transaction_hash: investment.transaction_hash,
                    block_number: investment.block_number,
                    status: investment.status,
                    invested_at: investment.invested_at,
                    confirmed_at: investment.confirmed_at,
                    metadata: investment.metadata
                }
            }), { headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
        }
        
        // GET /agent-investments/{agentId} - Get Agent Investments
        if (req.method === 'GET' && pathParts.includes('agent-investments')) {
            const agentId = pathParts[pathParts.length - 1];
            
            const response = await fetch(`${supabaseUrl}/rest/v1/investments?agent_id=eq.${agentId}&select=*,investment_users(email,full_name)&order=invested_at.desc`, {
                headers: {
                    'Authorization': `Bearer ${serviceRoleKey}`,
                    'apikey': serviceRoleKey
                }
            });
            
            const investments = await response.json();
            return new Response(JSON.stringify({ data: investments || [] }), { 
                headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
            });
        }
        
        // GET ?method=get-agents - Get Available Agents
        if (req.method === 'GET' && url.searchParams.get('method') === 'get-agents') {
            const response = await fetch(`${supabaseUrl}/rest/v1/investment_agents?is_active=eq.true&select=*&order=id.asc`, {
                headers: {
                    'Authorization': `Bearer ${serviceRoleKey}`,
                    'apikey': serviceRoleKey
                }
            });
            
            const agents = await response.json();
            return new Response(JSON.stringify({ data: agents || [] }), { 
                headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
            });
        }
        
        // GET ?method=get-my-investments&user_id={id} - Get User Investments
        if (req.method === 'GET' && url.searchParams.get('method') === 'get-my-investments') {
            const userId = url.searchParams.get('user_id');
            
            if (!userId) {
                return new Response(JSON.stringify({ error: "user_id required" }), { 
                    status: 400, 
                    headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
                });
            }
            
            const response = await fetch(`${supabaseUrl}/rest/v1/investments?investor_user_id=eq.${userId}&select=*,investment_agents(agent_name,agent_type)&order=invested_at.desc`, {
                headers: {
                    'Authorization': `Bearer ${serviceRoleKey}`,
                    'apikey': serviceRoleKey
                }
            });
            
            const investments = await response.json();
            return new Response(JSON.stringify({ data: investments || [] }), { 
                headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
            });
        }
        
        // GET ?method=get-projects - Get Available Projects
        if (req.method === 'GET' && url.searchParams.get('method') === 'get-projects') {
            const response = await fetch(`${supabaseUrl}/rest/v1/investment_projects?project_status=eq.ACTIVE&select=*,investment_agents(agent_name,agent_type,token_price_usdt),investment_users(full_name,email)&order=created_at.desc`, {
                headers: {
                    'Authorization': `Bearer ${serviceRoleKey}`,
                    'apikey': serviceRoleKey
                }
            });
            
            const projects = await response.json();
            return new Response(JSON.stringify({ data: projects || [] }), { 
                headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
            });
        }
        
        // GET ?method=get-project-details&project_id={id} - Get Project Details
        if (req.method === 'GET' && url.searchParams.get('method') === 'get-project-details') {
            const projectId = url.searchParams.get('project_id');
            
            if (!projectId) {
                return new Response(JSON.stringify({ error: "project_id required" }), { 
                    status: 400, 
                    headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
                });
            }
            
            const response = await fetch(`${supabaseUrl}/rest/v1/investment_projects?id=eq.${projectId}&select=*,investment_agents(agent_name,agent_type,token_price_usdt),investment_users(full_name,email)`, {
                headers: {
                    'Authorization': `Bearer ${serviceRoleKey}`,
                    'apikey': serviceRoleKey
                }
            });
            
            const projects = await response.json();
            if (!projects || projects.length === 0) {
                return new Response(JSON.stringify({ error: "Project not found" }), { 
                    status: 404, 
                    headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
                });
            }
            
            return new Response(JSON.stringify({ data: projects[0] }), { 
                headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
            });
        }
        
        return new Response(JSON.stringify({ error: "Endpoint not found" }), { 
            status: 404, 
            headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        });
        
    } catch (error) {
        console.error('Investment error:', error);
        return new Response(JSON.stringify({
            error: {
                code: 'INVESTMENT_FAILED',
                message: error.message
            }
        }), { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
    }
});

// Helper function to generate transaction hash
async function generateTransactionHash(wallet: string, agentId: number, amount: number): Promise<string> {
    const data = `${wallet}${agentId}${amount}${Date.now()}${Math.random()}`;
    const encoder = new TextEncoder();
    const dataBuffer = encoder.encode(data);
    const hashBuffer = await crypto.subtle.digest('SHA-256', dataBuffer);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
    return '0x' + hashHex;
}
