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
        const { alert_type, system_component, scan_scope } = await req.json();

        const supabaseUrl = Deno.env.get('SUPABASE_URL');
        const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');

        if (!supabaseUrl || !serviceRoleKey) {
            throw new Error('Supabase configuration missing');
        }

        let incident_data = {};
        let audit_results = {};
        let resolved = false;
        let severity_level = 'LOW';

        // Simulate security monitoring based on alert type
        if (alert_type === 'intrusion_detection') {
            const suspicious_activity = Math.random() > 0.8; // 20% chance of suspicious activity
            
            incident_data = {
                source_ip: suspicious_activity ? '192.168.1.100' : null,
                attack_vector: suspicious_activity ? 'brute_force' : null,
                attempt_count: suspicious_activity ? Math.floor(Math.random() * 100) + 50 : 0,
                blocked_attempts: suspicious_activity ? Math.floor(Math.random() * 50) + 25 : 0,
                risk_level: suspicious_activity ? 'MEDIUM' : 'LOW',
                geographic_origin: suspicious_activity ? ['Russia', 'China', 'Unknown'][Math.floor(Math.random() * 3)] : null
            };

            if (suspicious_activity) {
                severity_level = 'MEDIUM';
            }
        } else if (alert_type === 'vulnerability_scan') {
            // Simulate vulnerability scan results
            const vulnerability_count = Math.floor(Math.random() * 10);
            const critical_vulns = Math.floor(vulnerability_count * 0.1);
            const high_vulns = Math.floor(vulnerability_count * 0.3);
            const medium_vulns = Math.floor(vulnerability_count * 0.4);
            const low_vulns = vulnerability_count - critical_vulns - high_vulns - medium_vulns;

            incident_data = {
                scan_timestamp: new Date().toISOString(),
                system_scanned: system_component || 'platform_infrastructure',
                total_vulnerabilities: vulnerability_count,
                critical_count: critical_vulns,
                high_count: high_vulns,
                medium_count: medium_vulns,
                low_count: low_vulns,
                scan_duration_seconds: Math.floor(Math.random() * 300) + 60
            };

            audit_results = {
                security_score: Math.max(0, 100 - (critical_vulns * 20 + high_vulns * 10 + medium_vulns * 5)),
                recommendations: []
            };

            if (critical_vulns > 0) {
                severity_level = 'CRITICAL';
                audit_results.recommendations.push('Immediate patch required for critical vulnerabilities');
            }
            if (high_vulns > 0) {
                severity_level = severity_level === 'CRITICAL' ? 'CRITICAL' : 'HIGH';
                audit_results.recommendations.push('Apply security patches within 48 hours');
            }

        } else if (alert_type === 'transaction_monitor') {
            // Simulate transaction monitoring
            const suspicious_transaction = Math.random() > 0.9; // 10% chance
            
            incident_data = {
                transaction_hash: suspicious_transaction ? `0x${Math.random().toString(16).substr(2, 64)}` : null,
                amount: suspicious_transaction ? Math.floor(Math.random() * 1000000) + 100000 : null,
                risk_score: suspicious_transaction ? Math.floor(Math.random() * 30) + 70 : Math.floor(Math.random() * 20) + 10,
                flagged_reasons: suspicious_transaction ? ['Large amount', 'Unusual timing'] : [],
                wallet_addresses: suspicious_transaction ? [
                    { address: '0x123...abc', risk_level: 'MEDIUM' },
                    { address: '0x456...def', risk_level: 'LOW' }
                ] : []
            };

            if (suspicious_transaction && incident_data.risk_score > 80) {
                severity_level = 'HIGH';
            }

        } else if (alert_type === 'ddos_protection') {
            // Simulate DDoS attack detection
            const attack_detected = Math.random() > 0.85; // 15% chance
            
            incident_data = {
                attack_detected,
                traffic_spike_percent: attack_detected ? Math.floor(Math.random() * 500) + 200 : Math.floor(Math.random() * 50) + 10,
                source_countries: attack_detected ? ['China', 'Russia', 'Unknown'] : [],
                mitigation_active: attack_detected,
                blocked_requests: attack_detected ? Math.floor(Math.random() * 10000) + 5000 : 0,
                response_time_degradation: attack_detected ? Math.floor(Math.random() * 1000) + 500 : 0
            };

            if (attack_detected) {
                severity_level = 'HIGH';
            }
        }

        // Generate audit results for comprehensive scans
        if (scan_scope === 'full_audit') {
            audit_results = {
                compliance_frameworks: {
                    soc2: 'COMPLIANT',
                    iso27001: 'COMPLIANT',
                    gdpr: 'COMPLIANT',
                    ccpa: 'COMPLIANT'
                },
                penetration_test_results: {
                    findings: Math.floor(Math.random() * 5),
                    critical_issues: Math.floor(Math.random() * 2),
                    remediation_time: Math.floor(Math.random() * 30) + 7
                },
                security_controls: {
                    encryption_at_rest: true,
                    encryption_in_transit: true,
                    multi_factor_auth: true,
                    access_logging: true,
                    incident_response_plan: true
                }
            };
        }

        // Simulate incident resolution
        if (alert_type === 'intrusion_detection' || alert_type === 'ddos_protection') {
            resolved = severity_level === 'LOW' || Math.random() > 0.3; // 70% chance resolved
        }

        // Store security monitoring data
        const securityData = {
            agent_id: 18,
            alert_type: alert_type || 'security_check',
            severity_level,
            incident_data: JSON.stringify(incident_data),
            audit_results: JSON.stringify(audit_results),
            resolved
        };

        const response = await fetch(`${supabaseUrl}/rest/v1/security_monitoring`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${serviceRoleKey}`,
                'apikey': serviceRoleKey,
                'Content-Type': 'application/json',
                'Prefer': 'return=representation'
            },
            body: JSON.stringify(securityData)
        });

        if (!response.ok) {
            throw new Error('Failed to store security monitoring data');
        }

        const security = await response.json();

        // Generate security recommendations
        const recommendations = [];
        
        if (severity_level === 'CRITICAL') {
            recommendations.push('Immediate security incident response required');
            recommendations.push('Consider shutting down affected systems');
            recommendations.push('Notify security team and management');
        } else if (severity_level === 'HIGH') {
            recommendations.push('Apply security patches immediately');
            recommendations.push('Monitor system closely for 24 hours');
            recommendations.push('Review access logs');
        } else if (severity_level === 'MEDIUM') {
            recommendations.push('Schedule security updates');
            recommendations.push('Increase monitoring frequency');
        } else {
            recommendations.push('Continue regular security monitoring');
            recommendations.push('Keep security tools updated');
        }

        // Calculate overall security health
        let security_health_score = 100;
        if (incident_data.critical_count) security_health_score -= incident_data.critical_count * 20;
        if (incident_data.high_count) security_health_score -= incident_data.high_count * 10;
        if (incident_data.medium_count) security_health_score -= incident_data.medium_count * 5;
        security_health_score = Math.max(0, security_health_score);

        const result = {
            security_id: security[0].id,
            alert_type: alert_type,
            severity_level,
            incident_status: resolved ? 'RESOLVED' : 'ACTIVE',
            security_health_score,
            incident_details: incident_data,
            audit_results: audit_results,
            response_actions: resolved ? [
                'Incident contained and resolved',
                'System health verified',
                'Monitoring restored to normal'
            ] : [
                'Incident escalation in progress',
                'Security team notified',
                'Mitigation measures activated'
            ],
            recommendations,
            monitoring_status: {
                real_time_monitoring: true,
                automated_response: true,
                human_intervention_needed: severity_level === 'CRITICAL' || severity_level === 'HIGH',
                next_scan_scheduled: new Date(Date.now() + 3600000).toISOString() // 1 hour from now
            },
            compliance_status: {
                overall_score: security_health_score,
                framework_adherence: '95%',
                last_audit: new Date(Date.now() - 86400000).toISOString(), // 1 day ago
                next_audit_due: new Date(Date.now() + 2592000000).toISOString() // 30 days from now
            },
            success: true
        };

        return new Response(JSON.stringify({ data: result }), {
            headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });

    } catch (error) {
        console.error('Agent #18 Security Monitoring error:', error);

        const errorResponse = {
            error: {
                code: 'SECURITY_MONITORING_ERROR',
                message: error.message
            }
        };

        return new Response(JSON.stringify(errorResponse), {
            status: 500,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });
    }
});