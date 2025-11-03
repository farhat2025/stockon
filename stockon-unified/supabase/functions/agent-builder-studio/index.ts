// ============================================================================
// IMPROVEMENT #18: CREATOR ECONOMY PLATFORM - AGENT BUILDER STUDIO
// Edge Function for no-code AI agent creation and deployment
// ============================================================================

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.39.3';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, GET, OPTIONS, PUT, DELETE',
};

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

function generateAgentCode(nodeConfiguration: any, settings: any): string {
  // Generate deployment-ready code from visual builder configuration
  const nodes = nodeConfiguration.nodes || [];
  const edges = nodeConfiguration.edges || [];
  
  let code = `// Auto-generated agent code\n`;
  code += `// Generated: ${new Date().toISOString()}\n\n`;
  code += `const corsHeaders = {\n`;
  code += `  'Access-Control-Allow-Origin': '*',\n`;
  code += `  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',\n`;
  code += `};\n\n`;
  code += `Deno.serve(async (req) => {\n`;
  code += `  if (req.method === 'OPTIONS') return new Response(null, { headers: corsHeaders });\n\n`;
  code += `  try {\n`;
  code += `    const { action, data } = await req.json();\n\n`;
  
  // Generate logic based on nodes
  for (const node of nodes) {
    if (node.type === 'ai-response' || node.type === 'ai-generator') {
      code += `    // AI processing node\n`;
      code += `    const aiResponse = await processAI(data, ${JSON.stringify(settings)});\n`;
    } else if (node.type === 'data-processor') {
      code += `    // Data processing node\n`;
      code += `    const processedData = await processData(data);\n`;
    }
  }
  
  code += `\n    return new Response(JSON.stringify({ success: true, result: data }), {\n`;
  code += `      headers: { ...corsHeaders, 'Content-Type': 'application/json' }\n`;
  code += `    });\n`;
  code += `  } catch (error) {\n`;
  code += `    return new Response(JSON.stringify({ error: error.message }), {\n`;
  code += `      status: 500,\n`;
  code += `      headers: { ...corsHeaders, 'Content-Type': 'application/json' }\n`;
  code += `    });\n`;
  code += `  }\n`;
  code += `});\n`;
  
  return code;
}

function calculateProjectScore(project: any): number {
  // Score project based on completeness, quality, and potential
  let score = 0;
  
  // Completion score (0-40 points)
  score += (project.completion_percentage || 0) * 0.4;
  
  // Configuration complexity (0-20 points)
  const nodeCount = (project.node_configuration?.nodes || []).length;
  score += Math.min(20, nodeCount * 2);
  
  // Integration score (0-20 points)
  const integrationCount = (project.integrations || []).length;
  score += Math.min(20, integrationCount * 5);
  
  // Deployment score (0-20 points)
  if (project.status === 'deployed') score += 20;
  else if (project.status === 'testing') score += 10;
  
  return Math.round(score);
}

function generateDeploymentConfig(project: any): any {
  return {
    memory_mb: 256,
    timeout_seconds: 30,
    max_concurrent_requests: 100,
    auto_scaling: true,
    min_instances: 1,
    max_instances: 5,
    rate_limit_per_minute: 60,
    requires_authentication: true,
    enable_monitoring: true,
    alert_on_failure: true,
  };
}

function validateNodeConfiguration(config: any): { valid: boolean; errors: string[] } {
  const errors: string[] = [];
  
  if (!config.nodes || !Array.isArray(config.nodes)) {
    errors.push('Node configuration must have nodes array');
  }
  
  if (!config.edges || !Array.isArray(config.edges)) {
    errors.push('Node configuration must have edges array');
  }
  
  // Validate node types
  const validNodeTypes = ['trigger', 'input', 'ai-response', 'ai-generator', 'ai-analyzer', 
                          'data-processor', 'action', 'output', 'decision', 'database', 
                          'api-call', 'email', 'visualization', 'formatter'];
  
  if (config.nodes) {
    for (const node of config.nodes) {
      if (!validNodeTypes.includes(node.type)) {
        errors.push(`Invalid node type: ${node.type}`);
      }
    }
  }
  
  return {
    valid: errors.length === 0,
    errors
  };
}

// ============================================================================
// MAIN HANDLER
// ============================================================================

Deno.serve(async (req) => {
  // Handle CORS
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    const { action, ...params } = await req.json();

    // ========================================================================
    // ACTION: GET_TEMPLATES
    // Fetch agent templates with filtering
    // ========================================================================
    if (action === 'get_templates') {
      const { category, difficulty_level, is_free, search_term } = params;
      
      let query = supabase
        .from('agent_templates')
        .select('*')
        .eq('is_published', true)
        .order('is_featured', { ascending: false })
        .order('usage_count', { ascending: false });
      
      if (category) query = query.eq('category', category);
      if (difficulty_level) query = query.eq('difficulty_level', difficulty_level);
      if (is_free !== undefined) query = query.eq('is_free', is_free);
      if (search_term) {
        query = query.or(`template_name.ilike.%${search_term}%,description.ilike.%${search_term}%`);
      }
      
      const { data, error } = await query;
      
      if (error) throw error;
      
      return new Response(JSON.stringify({ 
        success: true, 
        templates: data,
        total: data.length
      }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      });
    }

    // ========================================================================
    // ACTION: CREATE_PROJECT
    // Create new agent builder project
    // ========================================================================
    if (action === 'create_project') {
      const { project_name, creator_id, template_id, description, tags } = params;
      
      // Get template if specified
      let nodeConfiguration = { nodes: [], edges: [] };
      let settings = {};
      
      if (template_id) {
        const { data: template } = await supabase
          .from('agent_templates')
          .select('*')
          .eq('id', template_id)
          .single();
        
        if (template) {
          nodeConfiguration = template.node_configuration;
          settings = template.default_settings;
        }
      }
      
      const { data, error } = await supabase
        .from('studio_projects')
        .insert({
          project_name,
          creator_id,
          template_id,
          node_configuration: nodeConfiguration,
          settings,
          description,
          tags,
          status: 'draft',
          completion_percentage: template_id ? 30 : 0
        })
        .select()
        .single();
      
      if (error) throw error;
      
      return new Response(JSON.stringify({ 
        success: true, 
        project: data,
        message: 'Project created successfully'
      }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      });
    }

    // ========================================================================
    // ACTION: UPDATE_PROJECT
    // Update project configuration and settings
    // ========================================================================
    if (action === 'update_project') {
      const { project_id, node_configuration, settings, status, description, tags } = params;
      
      // Validate node configuration if provided
      if (node_configuration) {
        const validation = validateNodeConfiguration(node_configuration);
        if (!validation.valid) {
          return new Response(JSON.stringify({
            success: false,
            errors: validation.errors
          }), {
            status: 400,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' }
          });
        }
      }
      
      const updateData: any = { updated_at: new Date().toISOString() };
      if (node_configuration) updateData.node_configuration = node_configuration;
      if (settings) updateData.settings = settings;
      if (status) updateData.status = status;
      if (description) updateData.description = description;
      if (tags) updateData.tags = tags;
      
      const { data, error } = await supabase
        .from('studio_projects')
        .update(updateData)
        .eq('id', project_id)
        .select()
        .single();
      
      if (error) throw error;
      
      return new Response(JSON.stringify({ 
        success: true, 
        project: data,
        message: 'Project updated successfully'
      }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      });
    }

    // ========================================================================
    // ACTION: GET_PROJECTS
    // Get user's projects with filtering
    // ========================================================================
    if (action === 'get_projects') {
      const { creator_id, status, is_public } = params;
      
      let query = supabase
        .from('studio_projects')
        .select('*')
        .order('last_opened_at', { ascending: false });
      
      if (creator_id) query = query.eq('creator_id', creator_id);
      if (status) query = query.eq('status', status);
      if (is_public !== undefined) query = query.eq('is_public', is_public);
      
      const { data, error } = await query;
      
      if (error) throw error;
      
      // Calculate scores for each project
      const projectsWithScores = data.map(project => ({
        ...project,
        quality_score: calculateProjectScore(project)
      }));
      
      return new Response(JSON.stringify({ 
        success: true, 
        projects: projectsWithScores,
        total: projectsWithScores.length
      }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      });
    }

    // ========================================================================
    // ACTION: GENERATE_CODE
    // Generate deployment code from visual configuration
    // ========================================================================
    if (action === 'generate_code') {
      const { project_id } = params;
      
      const { data: project, error } = await supabase
        .from('studio_projects')
        .select('*')
        .eq('id', project_id)
        .single();
      
      if (error) throw error;
      
      const generatedCode = generateAgentCode(
        project.node_configuration,
        project.settings
      );
      
      return new Response(JSON.stringify({ 
        success: true, 
        code: generatedCode,
        language: 'typescript',
        message: 'Code generated successfully'
      }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      });
    }

    // ========================================================================
    // ACTION: DEPLOY_AGENT
    // Deploy agent to production (simulated)
    // ========================================================================
    if (action === 'deploy_agent') {
      const { project_id } = params;
      
      const { data: project, error: projectError } = await supabase
        .from('studio_projects')
        .select('*')
        .eq('id', project_id)
        .single();
      
      if (projectError) throw projectError;
      
      // Validate project is ready for deployment
      if (project.completion_percentage < 80) {
        return new Response(JSON.stringify({
          success: false,
          message: 'Project must be at least 80% complete to deploy'
        }), {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });
      }
      
      // Generate deployment URL (simulated)
      const deploymentId = crypto.randomUUID();
      const deployedUrl = `https://agents.example.com/${project_id}`;
      
      // Create deployment config
      const deployConfig = generateDeploymentConfig(project);
      
      const { error: configError } = await supabase
        .from('deployment_configs')
        .insert({
          project_id,
          config_name: 'Production',
          environment: 'production',
          deployment_type: 'edge-function',
          ...deployConfig
        });
      
      if (configError) console.error('Config creation error:', configError);
      
      // Update project with deployment info
      const { data: updatedProject, error: updateError } = await supabase
        .from('studio_projects')
        .update({
          status: 'deployed',
          deployment_status: 'active',
          deployed_url: deployedUrl,
          deployment_id: deploymentId,
          last_deployed_at: new Date().toISOString(),
          completion_percentage: 100
        })
        .eq('id', project_id)
        .select()
        .single();
      
      if (updateError) throw updateError;
      
      return new Response(JSON.stringify({ 
        success: true, 
        project: updatedProject,
        deployment: {
          url: deployedUrl,
          id: deploymentId,
          status: 'active'
        },
        message: 'Agent deployed successfully'
      }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      });
    }

    // ========================================================================
    // ACTION: CREATE_COLLABORATION
    // Start collaboration session
    // ========================================================================
    if (action === 'create_collaboration') {
      const { project_id, owner_id, session_name, invited_users } = params;
      
      const { data, error } = await supabase
        .from('collaboration_sessions')
        .insert({
          project_id,
          owner_id,
          session_name,
          invited_users: invited_users || [],
          is_active: true
        })
        .select()
        .single();
      
      if (error) throw error;
      
      return new Response(JSON.stringify({ 
        success: true, 
        session: data,
        message: 'Collaboration session created'
      }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      });
    }

    // ========================================================================
    // ACTION: GET_CREATOR_DASHBOARD
    // Get comprehensive creator analytics
    // ========================================================================
    if (action === 'get_creator_dashboard') {
      const { creator_id } = params;
      
      // Get dashboard summary
      const { data: summary, error: summaryError } = await supabase
        .from('creator_dashboard_summary')
        .select('*')
        .eq('creator_id', creator_id)
        .single();
      
      if (summaryError && summaryError.code !== 'PGRST116') {
        console.error('Summary error:', summaryError);
      }
      
      // Get recent projects
      const { data: projects } = await supabase
        .from('studio_projects')
        .select('*')
        .eq('creator_id', creator_id)
        .order('updated_at', { ascending: false })
        .limit(5);
      
      // Get recent earnings
      const { data: earnings } = await supabase
        .from('creator_earnings')
        .select('*')
        .eq('creator_id', creator_id)
        .order('created_at', { ascending: false })
        .limit(10);
      
      // Calculate growth metrics
      const currentMonth = new Date().getMonth();
      const lastMonthEarnings = earnings?.filter(e => 
        new Date(e.created_at).getMonth() === currentMonth - 1
      ).reduce((sum, e) => sum + parseFloat(e.creator_share_usd || '0'), 0) || 0;
      
      const currentMonthEarnings = earnings?.filter(e => 
        new Date(e.created_at).getMonth() === currentMonth
      ).reduce((sum, e) => sum + parseFloat(e.creator_share_usd || '0'), 0) || 0;
      
      const growthRate = lastMonthEarnings > 0 
        ? ((currentMonthEarnings - lastMonthEarnings) / lastMonthEarnings * 100)
        : 0;
      
      return new Response(JSON.stringify({ 
        success: true,
        dashboard: {
          summary: summary || {
            total_projects: projects?.length || 0,
            deployed_projects: projects?.filter(p => p.status === 'deployed').length || 0,
            total_earnings: earnings?.reduce((sum, e) => sum + parseFloat(e.creator_share_usd || '0'), 0) || 0,
            pending_earnings: earnings?.filter(e => e.payout_status === 'pending')
              .reduce((sum, e) => sum + parseFloat(e.creator_share_usd || '0'), 0) || 0
          },
          projects: projects || [],
          recent_earnings: earnings || [],
          growth_metrics: {
            current_month: currentMonthEarnings,
            last_month: lastMonthEarnings,
            growth_rate: growthRate
          }
        }
      }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      });
    }

    // ========================================================================
    // ACTION: TRACK_EARNINGS
    // Record earnings transaction
    // ========================================================================
    if (action === 'track_earnings') {
      const { 
        creator_id, 
        project_id, 
        transaction_type, 
        gross_amount_usd,
        customer_id,
        description 
      } = params;
      
      const { data, error } = await supabase
        .from('creator_earnings')
        .insert({
          creator_id,
          project_id,
          transaction_type,
          gross_amount_usd,
          platform_fee_percentage: 30.0, // 30% platform fee
          customer_id,
          description,
          payment_status: 'completed',
          payout_status: 'pending'
        })
        .select()
        .single();
      
      if (error) throw error;
      
      // Update project revenue
      if (project_id) {
        await supabase.rpc('increment', {
          table_name: 'studio_projects',
          id: project_id,
          column_name: 'total_revenue_usd',
          amount: parseFloat(data.creator_share_usd)
        }).catch(err => console.error('Revenue update error:', err));
      }
      
      return new Response(JSON.stringify({ 
        success: true, 
        earning: data,
        message: 'Earnings recorded successfully'
      }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      });
    }

    // ========================================================================
    // ACTION: GET_MARKETPLACE_LISTINGS
    // Get agents listed on marketplace
    // ========================================================================
    if (action === 'get_marketplace_listings') {
      const { category, search_term, sort_by } = params;
      
      let query = supabase
        .from('studio_projects')
        .select('*')
        .eq('is_marketplace_listed', true)
        .eq('deployment_status', 'active');
      
      if (category) query = query.contains('tags', [category]);
      if (search_term) {
        query = query.or(`project_name.ilike.%${search_term}%,description.ilike.%${search_term}%`);
      }
      
      if (sort_by === 'popular') {
        query = query.order('total_installations', { ascending: false });
      } else if (sort_by === 'revenue') {
        query = query.order('total_revenue_usd', { ascending: false });
      } else {
        query = query.order('created_at', { ascending: false });
      }
      
      const { data, error } = await query;
      
      if (error) throw error;
      
      return new Response(JSON.stringify({ 
        success: true, 
        listings: data,
        total: data.length
      }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      });
    }

    // ========================================================================
    // ACTION: GET_ANALYTICS
    // Get performance analytics for deployed agent
    // ========================================================================
    if (action === 'get_analytics') {
      const { project_id, time_range } = params;
      
      const { data: project, error } = await supabase
        .from('studio_projects')
        .select('*')
        .eq('id', project_id)
        .single();
      
      if (error) throw error;
      
      // Calculate metrics
      const successRate = project.total_requests > 0 
        ? (project.successful_requests / project.total_requests * 100) 
        : 0;
      
      const analytics = {
        total_requests: project.total_requests || 0,
        successful_requests: project.successful_requests || 0,
        failed_requests: project.failed_requests || 0,
        success_rate: successRate.toFixed(2),
        average_response_time_ms: project.average_response_time_ms || 0,
        uptime_percentage: project.uptime_percentage || 0,
        total_installations: project.total_installations || 0,
        total_revenue_usd: project.total_revenue_usd || 0,
        status: project.deployment_status || 'unknown'
      };
      
      return new Response(JSON.stringify({ 
        success: true, 
        analytics
      }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      });
    }

    // ========================================================================
    // DEFAULT: Invalid action
    // ========================================================================
    return new Response(JSON.stringify({
      success: false,
      error: 'Invalid action',
      available_actions: [
        'get_templates',
        'create_project',
        'update_project',
        'get_projects',
        'generate_code',
        'deploy_agent',
        'create_collaboration',
        'get_creator_dashboard',
        'track_earnings',
        'get_marketplace_listings',
        'get_analytics'
      ]
    }), {
      status: 400,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    });

  } catch (error) {
    console.error('Error:', error);
    return new Response(JSON.stringify({
      success: false,
      error: error.message
    }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    });
  }
});
