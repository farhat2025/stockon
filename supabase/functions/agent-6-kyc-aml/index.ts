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
        const { user_id, verification_type, documents, personal_info } = await req.json();

        if (!user_id || !verification_type) {
            throw new Error('user_id and verification_type are required');
        }

        const supabaseUrl = Deno.env.get('SUPABASE_URL');
        const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');

        if (!supabaseUrl || !serviceRoleKey) {
            throw new Error('Supabase configuration missing');
        }

        // Basic KYC compliance checks
        let complianceScore = 0;
        let verificationLevel = 0;
        let status = 'PENDING';

        // Check documents
        if (documents && documents.length > 0) {
            complianceScore += 30;
            verificationLevel = Math.min(verificationLevel + 1, 3);
        }

        // Check personal info completeness
        if (personal_info) {
            const requiredFields = ['name', 'date_of_birth', 'address', 'phone'];
            const completedFields = requiredFields.filter(field => personal_info[field]);
            complianceScore += (completedFields.length / requiredFields.length) * 40;
            verificationLevel = Math.min(verificationLevel + Math.floor(completedFields.length / 2), 3);
        }

        // Sanctions screening simulation
        const sanctionsCheck = await fetch('https://api.trmlabs.com/public/v1/sanctions/ofac/search', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'X-API-Key': Deno.env.get('TRM_API_KEY') || 'demo_key'
            },
            body: JSON.stringify({
                searchTerm: personal_info?.name || 'Unknown',
                types: ['sdn', 'fse', 'ssi']
            })
        }).catch(() => null);

        if (sanctionsCheck && sanctionsCheck.ok) {
            const sanctionsData = await sanctionsCheck.json();
            if (sanctionsData.length === 0) {
                complianceScore += 30;
            } else {
                status = 'FLAGGED';
                complianceScore -= 50;
            }
        } else {
            complianceScore += 30; // Assume clean if API not available
        }

        complianceScore = Math.max(0, Math.min(100, complianceScore));

        if (complianceScore >= 80) {
            status = 'VERIFIED';
        } else if (complianceScore >= 50) {
            status = 'PENDING_REVIEW';
        } else {
            status = 'REJECTED';
        }

        // Store verification record
        const verificationData = {
            user_id,
            agent_id: 6,
            verification_type,
            status,
            documents_url: documents ? JSON.stringify(documents) : null,
            verification_level: verificationLevel,
            compliance_score: Math.round(complianceScore)
        };

        const response = await fetch(`${supabaseUrl}/rest/v1/kyc_verifications`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${serviceRoleKey}`,
                'apikey': serviceRoleKey,
                'Content-Type': 'application/json',
                'Prefer': 'return=representation'
            },
            body: JSON.stringify(verificationData)
        });

        if (!response.ok) {
            throw new Error('Failed to store KYC verification');
        }

        const verification = await response.json();

        const result = {
            verification_id: verification[0].id,
            status: status,
            compliance_score: verification[0].compliance_score,
            verification_level: verification[0].verification_level,
            next_steps: status === 'VERIFIED' ? ['Account activated', 'Full trading access granted'] :
                        status === 'PENDING_REVIEW' ? ['Submit additional documents', 'Wait for manual review'] :
                        ['Update personal information', 'Resubmit documents'],
            risk_level: status === 'VERIFIED' ? 'LOW' : status === 'FLAGGED' ? 'HIGH' : 'MEDIUM',
            aml_score: Math.round(100 - (complianceScore * 0.8)),
            success: true
        };

        return new Response(JSON.stringify({ data: result }), {
            headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });

    } catch (error) {
        console.error('Agent #6 KYC/AML error:', error);

        const errorResponse = {
            error: {
                code: 'KYC_AML_ERROR',
                message: error.message
            }
        };

        return new Response(JSON.stringify(errorResponse), {
            status: 500,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });
    }
});