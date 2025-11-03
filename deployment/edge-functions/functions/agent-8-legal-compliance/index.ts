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
        const { contract_type, project_details, jurisdiction, legal_content } = await req.json();

        if (!contract_type || !project_details) {
            throw new Error('contract_type and project_details are required');
        }

        const supabaseUrl = Deno.env.get('SUPABASE_URL');
        const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');

        if (!supabaseUrl || !serviceRoleKey) {
            throw new Error('Supabase configuration missing');
        }

        // Generate legal content based on contract type
        let generatedContent = legal_content;
        let contractAddress = null;
        let status = 'DRAFT';

        if (!generatedContent) {
            // Generate legal content based on contract type
            const baseContent = {
                'investment_agreement': `
                    INVESTMENT AGREEMENT
                    
                    This Investment Agreement ("Agreement") is entered into between [INVESTOR_NAME] and [COMPANY_NAME].
                    
                    1. INVESTMENT TERMS
                    - Investment Amount: ${project_details.investment_amount || 'To be determined'}
                    - Equity Percentage: ${project_details.equity_percentage || 'To be determined'}
                    - Investment Date: ${new Date().toISOString().split('T')[0]}
                    
                    2. REPRESENTATIONS AND WARRANTIES
                    - Both parties have full authority to enter this agreement
                    - Investment complies with applicable securities laws
                    
                    3. TERMS AND CONDITIONS
                    - Investment is subject to successful due diligence
                    - Investor rights and obligations are clearly defined
                    
                    4. GOVERNING LAW
                    This agreement shall be governed by the laws of ${jurisdiction || 'Delaware, USA'}.
                `,
                'smart_contract_terms': `
                    SMART CONTRACT LEGAL TERMS
                    
                    This Smart Contract Legal Agreement governs the deployment and operation of smart contracts.
                    
                    1. CONTRACT DEPLOYMENT
                    - Contract Address: ${contractAddress || 'TBD'}
                    - Deployment Date: ${new Date().toISOString().split('T')[0]}
                    - Network: ${project_details.blockchain_network || 'Ethereum'}
                    
                    2. LEGAL COMPLIANCE
                    - All applicable securities regulations must be followed
                    - Smart contract code must be audited and verified
                    
                    3. LIABILITY LIMITATIONS
                    - Code is provided "as is" without warranties
                    - Users assume all risks associated with smart contract use
                    
                    4. INTELLECTUAL PROPERTY
                    - Contract logic is the intellectual property of the creator
                    - Users license contract functionality for specified use cases
                `,
                'privacy_policy': `
                    PRIVACY POLICY
                    
                    This Privacy Policy explains how we collect, use, and protect your information.
                    
                    1. INFORMATION COLLECTION
                    - Personal identification information
                    - Transaction data and financial information
                    - Usage analytics and performance data
                    
                    2. INFORMATION USE
                    - Service provision and improvement
                    - Compliance with legal requirements
                    - Fraud prevention and security measures
                    
                    3. DATA PROTECTION
                    - Encryption of sensitive data
                    - Secure storage and transmission
                    - Limited access on need-to-know basis
                    
                    4. USER RIGHTS
                    - Access to personal data
                    - Correction and deletion requests
                    - Data portability options
                `,
                'terms_of_service': `
                    TERMS OF SERVICE
                    
                    These Terms of Service govern your use of our platform and services.
                    
                    1. SERVICE DESCRIPTION
                    - AI-powered investment platform
                    - Multi-agent ecosystem for project evaluation
                    - Tokenized equity trading system
                    
                    2. USER OBLIGATIONS
                    - Provide accurate information
                    - Comply with applicable laws
                    - Maintain account security
                    
                    3. PLATFORM LIMITATIONS
                    - Services provided "as is"
                    - No investment advice provided
                    - Users responsible for investment decisions
                    
                    4. DISPUTE RESOLUTION
                    - Mandatory arbitration for disputes
                    - Governing law: ${jurisdiction || 'Delaware, USA'}
                    - Class action waiver applies
                `
            };

            generatedContent = baseContent[contract_type] || 'Legal document template for ' + contract_type;
        }

        // Check for IP rights and legal compliance
        let ipRights = {
            patents: [],
            trademarks: [],
            copyrights: [],
            trade_secrets: []
        };

        let disputeCases = [];
        let complianceScore = 85;

        // Simulate IP protection check
        if (project_details.has_trademark) {
            ipRights.trademarks.push({
                name: project_details.project_name || 'Project',
                status: 'REGISTERED',
                jurisdiction: jurisdiction || 'US',
                registration_date: new Date().toISOString().split('T')[0]
            });
        }

        // Simulate dispute detection
        if (project_details.similar_projects && project_details.similar_projects.length > 0) {
            disputeCases.push({
                case_id: `dispute_${Date.now()}`,
                type: 'TRADEMARK_CONFLICT',
                description: 'Similar project names detected',
                status: 'UNDER_REVIEW',
                risk_level: 'MEDIUM'
            });
            complianceScore -= 10;
        }

        // Store legal compliance record
        const legalData = {
            agent_id: 8,
            contract_type,
            contract_address: contractAddress,
            status,
            legal_content: generatedContent,
            ip_rights: JSON.stringify(ipRights),
            dispute_cases: JSON.stringify(disputeCases)
        };

        const response = await fetch(`${supabaseUrl}/rest/v1/legal_compliance`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${serviceRoleKey}`,
                'apikey': serviceRoleKey,
                'Content-Type': 'application/json',
                'Prefer': 'return=representation'
            },
            body: JSON.stringify(legalData)
        });

        if (!response.ok) {
            throw new Error('Failed to store legal compliance data');
        }

        const legalRecord = await response.json();

        const result = {
            legal_id: legalRecord[0].id,
            contract_type,
            status,
            contract_address,
            legal_content: generatedContent,
            ip_protection_score: complianceScore,
            dispute_alerts: disputeCases.length,
            ip_rights_summary: {
                patents: ipRights.patents.length,
                trademarks: ipRights.trademarks.length,
                copyrights: ipRights.copyrights.length,
                trade_secrets: ipRights.trade_secrets.length
            },
            compliance_status: complianceScore >= 80 ? 'COMPLIANT' : complianceScore >= 60 ? 'REVIEW_REQUIRED' : 'NON_COMPLIANT',
            recommendations: complianceScore < 80 ? [
                'Conduct comprehensive IP search',
                'Register trademark protection',
                'Review contract terms',
                'Consult legal counsel'
            ] : [
                'Legal framework is solid',
                'Consider additional IP protection',
                'Regular compliance audits recommended'
            ],
            next_steps: status === 'DRAFT' ? ['Review generated content', 'Legal counsel approval', 'Final document execution'] : ['Document executed', 'Archive for record'],
            success: true
        };

        return new Response(JSON.stringify({ data: result }), {
            headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });

    } catch (error) {
        console.error('Agent #8 Legal Compliance error:', error);

        const errorResponse = {
            error: {
                code: 'LEGAL_COMPLIANCE_ERROR',
                message: error.message
            }
        };

        return new Response(JSON.stringify(errorResponse), {
            status: 500,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });
    }
});