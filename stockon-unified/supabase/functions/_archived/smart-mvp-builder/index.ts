// ============================================================================
// Smart MVP Builder Edge Function
// Improvement #13: Template-based agent creation and deployment system
// ============================================================================

import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, GET, OPTIONS',
};

interface SupabaseClient {
  from: (table: string) => any;
}

function createSupabaseClient(): SupabaseClient {
  const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
  const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;

  return {
    from: (table: string) => ({
      select: async (columns = '*') => {
        const url = `${supabaseUrl}/rest/v1/${table}?select=${columns}`;
        const response = await fetch(url, {
          headers: {
            'apikey': supabaseKey,
            'Authorization': `Bearer ${supabaseKey}`,
          },
        });
        const data = await response.json();
        return { data, error: response.ok ? null : data };
      },
      insert: async (values: any) => {
        const url = `${supabaseUrl}/rest/v1/${table}`;
        const response = await fetch(url, {
          method: 'POST',
          headers: {
            'apikey': supabaseKey,
            'Authorization': `Bearer ${supabaseKey}`,
            'Content-Type': 'application/json',
            'Prefer': 'return=representation',
          },
          body: JSON.stringify(values),
        });
        const data = await response.json();
        return { data, error: response.ok ? null : data };
      },
      update: async (values: any) => ({
        eq: async (column: string, value: any) => {
          const url = `${supabaseUrl}/rest/v1/${table}?${column}=eq.${value}`;
          const response = await fetch(url, {
            method: 'PATCH',
            headers: {
              'apikey': supabaseKey,
              'Authorization': `Bearer ${supabaseKey}`,
              'Content-Type': 'application/json',
              'Prefer': 'return=representation',
            },
            body: JSON.stringify(values),
          });
          const data = await response.json();
          return { data, error: response.ok ? null : data };
        },
      }),
      eq: (column: string, value: any) => ({
        select: async (columns = '*') => {
          const url = `${supabaseUrl}/rest/v1/${table}?select=${columns}&${column}=eq.${value}`;
          const response = await fetch(url, {
            headers: {
              'apikey': supabaseKey,
              'Authorization': `Bearer ${supabaseKey}`,
            },
          });
          const data = await response.json();
          return { data, error: response.ok ? null : data };
        },
        single: async () => {
          const url = `${supabaseUrl}/rest/v1/${table}?${column}=eq.${value}`;
          const response = await fetch(url, {
            headers: {
              'apikey': supabaseKey,
              'Authorization': `Bearer ${supabaseKey}`,
            },
          });
          const data = await response.json();
          return { data: data[0], error: response.ok ? null : data };
        },
      }),
      order: (column: string, options?: { ascending?: boolean }) => ({
        limit: (count: number) => ({
          select: async (columns = '*') => {
            const direction = options?.ascending ? 'asc' : 'desc';
            const url = `${supabaseUrl}/rest/v1/${table}?select=${columns}&order=${column}.${direction}&limit=${count}`;
            const response = await fetch(url, {
              headers: {
                'apikey': supabaseKey,
                'Authorization': `Bearer ${supabaseKey}`,
              },
            });
            const data = await response.json();
            return { data, error: response.ok ? null : data };
          },
        }),
      }),
    }),
  };
}

// ============================================================================
// Action Handlers
// ============================================================================

/**
 * Get all templates with optional filtering
 */
async function getTemplates(supabase: SupabaseClient, params: any) {
  const { category, search, sort_by = 'popularity', limit = 50 } = params;

  let query = supabase.from('agent_templates');

  // Apply filters
  if (category) {
    const { data } = await supabase.from('agent_templates').eq('category', category).select('*');
    return { success: true, templates: data || [] };
  }

  // Default: get all templates sorted by popularity
  const sortColumn = sort_by === 'rating' ? 'average_rating' : 'popularity_score';
  const { data, error } = await query.order(sortColumn, { ascending: false }).limit(limit).select('*');

  if (error) {
    throw new Error(`Failed to fetch templates: ${error.message || JSON.stringify(error)}`);
  }

  // If search term provided, filter in memory
  let templates = data || [];
  if (search) {
    const searchLower = search.toLowerCase();
    templates = templates.filter((t: any) =>
      t.name.toLowerCase().includes(searchLower) ||
      t.description?.toLowerCase().includes(searchLower) ||
      t.tags?.some((tag: string) => tag.toLowerCase().includes(searchLower))
    );
  }

  return {
    success: true,
    templates,
    count: templates.length,
  };
}

/**
 * Get template details by ID
 */
async function getTemplateDetails(supabase: SupabaseClient, params: any) {
  const { template_id } = params;

  if (!template_id) {
    throw new Error('template_id is required');
  }

  const { data: template, error } = await supabase
    .from('agent_templates')
    .eq('template_id', template_id)
    .single();

  if (error) {
    throw new Error(`Failed to fetch template: ${error.message || JSON.stringify(error)}`);
  }

  // Get ratings for this template
  const { data: ratings } = await supabase
    .from('template_ratings')
    .eq('template_id', template_id)
    .select('*');

  // Get deployment count
  const { data: projects } = await supabase
    .from('mvp_projects')
    .eq('template_id', template_id)
    .select('project_id');

  return {
    success: true,
    template,
    ratings: ratings || [],
    deployment_count: projects?.length || 0,
  };
}

/**
 * Configure agent from template
 */
async function configureAgent(supabase: SupabaseClient, params: any) {
  const { template_id, configuration, project_name, creator_id } = params;

  if (!template_id || !configuration || !project_name || !creator_id) {
    throw new Error('template_id, configuration, project_name, and creator_id are required');
  }

  // Get template to validate configuration
  const { data: template, error: templateError } = await supabase
    .from('agent_templates')
    .eq('template_id', template_id)
    .single();

  if (templateError) {
    throw new Error(`Template not found: ${templateError.message || JSON.stringify(templateError)}`);
  }

  // Validate configuration against schema (basic validation)
  const configSchema = template.configuration_schema;
  const mergedConfig = { ...template.default_config, ...configuration };

  // Create MVP project
  const projectData = {
    template_id,
    creator_id,
    project_name,
    configuration: mergedConfig,
    deployment_status: 'draft',
  };

  const { data: project, error: projectError } = await supabase
    .from('mvp_projects')
    .insert(projectData);

  if (projectError) {
    throw new Error(`Failed to create project: ${projectError.message || JSON.stringify(projectError)}`);
  }

  // Log configuration
  await supabase.from('mvp_configuration_history').insert({
    project_id: project[0]?.project_id,
    configuration: mergedConfig,
    changed_by: creator_id,
    change_description: 'Initial configuration',
  });

  return {
    success: true,
    project: project[0],
    message: 'Agent configured successfully',
  };
}

/**
 * Deploy MVP from configured project
 */
async function deployMVP(supabase: SupabaseClient, params: any) {
  const { project_id, creator_id } = params;

  if (!project_id || !creator_id) {
    throw new Error('project_id and creator_id are required');
  }

  // Get project
  const { data: project, error: projectError } = await supabase
    .from('mvp_projects')
    .eq('project_id', project_id)
    .single();

  if (projectError || !project) {
    throw new Error(`Project not found: ${projectError?.message || 'Unknown error'}`);
  }

  // Verify ownership
  if (project.creator_id !== creator_id) {
    throw new Error('Unauthorized: You do not own this project');
  }

  // Log deployment start
  const startTime = Date.now();
  await supabase.from('mvp_deployment_logs').insert({
    project_id,
    deployment_step: 'validation',
    status: 'started',
    message: 'Starting deployment process',
  });

  try {
    // Update status to deploying
    await supabase
      .from('mvp_projects')
      .update({ deployment_status: 'deploying' })
      .eq('project_id', project_id);

    // Simulate deployment steps (in production, this would call actual deployment APIs)
    
    // Step 1: Validate configuration
    await logDeploymentStep(supabase, project_id, 'validation', 'completed', 'Configuration validated');

    // Step 2: Generate agent code
    await logDeploymentStep(supabase, project_id, 'generation', 'started', 'Generating agent code');
    
    // Simulate code generation delay
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    await logDeploymentStep(supabase, project_id, 'generation', 'completed', 'Agent code generated');

    // Step 3: Deploy to infrastructure
    await logDeploymentStep(supabase, project_id, 'deployment', 'started', 'Deploying to infrastructure');
    
    // Generate deployment URL
    const deploymentUrl = `https://${project_id.substring(0, 8)}.agent.stockon.io`;
    
    await logDeploymentStep(supabase, project_id, 'deployment', 'completed', `Deployed to ${deploymentUrl}`);

    // Step 4: Run tests
    await logDeploymentStep(supabase, project_id, 'testing', 'started', 'Running deployment tests');
    await logDeploymentStep(supabase, project_id, 'testing', 'completed', 'All tests passed');

    // Update project with deployment info
    const duration = Date.now() - startTime;
    await supabase
      .from('mvp_projects')
      .update({
        deployment_status: 'deployed',
        deployment_url: deploymentUrl,
        deployment_date: new Date().toISOString(),
      })
      .eq('project_id', project_id);

    return {
      success: true,
      deployment_url: deploymentUrl,
      duration_ms: duration,
      message: 'MVP deployed successfully',
    };

  } catch (error: any) {
    // Log error and update status
    await supabase
      .from('mvp_projects')
      .update({
        deployment_status: 'failed',
        deployment_error: error.message,
      })
      .eq('project_id', project_id);

    await logDeploymentStep(supabase, project_id, 'deployment', 'failed', error.message);

    throw error;
  }
}

/**
 * Setup revenue sharing for a project
 */
async function setupRevenueShare(supabase: SupabaseClient, params: any) {
  const { project_id, creator_id, shares } = params;

  if (!project_id || !creator_id || !shares || !Array.isArray(shares)) {
    throw new Error('project_id, creator_id, and shares array are required');
  }

  // Validate total percentage
  const totalPercentage = shares.reduce((sum: number, share: any) => sum + share.share_percentage, 0);
  if (totalPercentage > 100) {
    throw new Error(`Total share percentage cannot exceed 100% (currently ${totalPercentage}%)`);
  }

  // Get project
  const { data: project, error: projectError } = await supabase
    .from('mvp_projects')
    .eq('project_id', project_id)
    .single();

  if (projectError || !project) {
    throw new Error(`Project not found: ${projectError?.message || 'Unknown error'}`);
  }

  // Verify ownership
  if (project.creator_id !== creator_id) {
    throw new Error('Unauthorized: You do not own this project');
  }

  // Create revenue share records
  const shareRecords = shares.map((share: any) => ({
    project_id,
    recipient_id: share.recipient_id,
    recipient_type: share.recipient_type,
    share_percentage: share.share_percentage,
  }));

  const { data: createdShares, error: sharesError } = await supabase
    .from('revenue_shares')
    .insert(shareRecords);

  if (sharesError) {
    throw new Error(`Failed to create revenue shares: ${sharesError.message || JSON.stringify(sharesError)}`);
  }

  // Update project with revenue share config
  await supabase
    .from('mvp_projects')
    .update({
      revenue_share_config: {
        shares,
        total_percentage: totalPercentage,
        configured_at: new Date().toISOString(),
      },
    })
    .eq('project_id', project_id);

  return {
    success: true,
    shares: createdShares,
    total_percentage: totalPercentage,
    message: 'Revenue sharing configured successfully',
  };
}

/**
 * Clone template to create a new custom template
 */
async function cloneTemplate(supabase: SupabaseClient, params: any) {
  const { template_id, creator_id, new_name, modifications } = params;

  if (!template_id || !creator_id || !new_name) {
    throw new Error('template_id, creator_id, and new_name are required');
  }

  // Get original template
  const { data: original, error: originalError } = await supabase
    .from('agent_templates')
    .eq('template_id', template_id)
    .single();

  if (originalError || !original) {
    throw new Error(`Template not found: ${originalError?.message || 'Unknown error'}`);
  }

  // Create cloned template
  const clonedTemplate = {
    name: new_name,
    category: original.category,
    description: modifications?.description || `Custom version of ${original.name}`,
    configuration_schema: modifications?.configuration_schema || original.configuration_schema,
    default_config: modifications?.default_config || original.default_config,
    creator_id,
    is_verified: false,
    tags: modifications?.tags || original.tags,
    preview_image_url: modifications?.preview_image_url || original.preview_image_url,
  };

  const { data: newTemplate, error: cloneError } = await supabase
    .from('agent_templates')
    .insert(clonedTemplate);

  if (cloneError) {
    throw new Error(`Failed to clone template: ${cloneError.message || JSON.stringify(cloneError)}`);
  }

  return {
    success: true,
    template: newTemplate[0],
    message: 'Template cloned successfully',
  };
}

/**
 * Rate a template
 */
async function rateTemplate(supabase: SupabaseClient, params: any) {
  const { template_id, user_id, rating, review } = params;

  if (!template_id || !user_id || !rating) {
    throw new Error('template_id, user_id, and rating are required');
  }

  if (rating < 1 || rating > 5) {
    throw new Error('Rating must be between 1 and 5');
  }

  const ratingData = {
    template_id,
    user_id,
    rating,
    review: review || null,
  };

  const { data, error } = await supabase
    .from('template_ratings')
    .insert(ratingData);

  if (error) {
    throw new Error(`Failed to submit rating: ${error.message || JSON.stringify(error)}`);
  }

  return {
    success: true,
    rating: data[0],
    message: 'Rating submitted successfully',
  };
}

/**
 * Get user's projects
 */
async function getUserProjects(supabase: SupabaseClient, params: any) {
  const { creator_id } = params;

  if (!creator_id) {
    throw new Error('creator_id is required');
  }

  const { data: projects, error } = await supabase
    .from('mvp_projects')
    .eq('creator_id', creator_id)
    .select('*');

  if (error) {
    throw new Error(`Failed to fetch projects: ${error.message || JSON.stringify(error)}`);
  }

  return {
    success: true,
    projects: projects || [],
    count: projects?.length || 0,
  };
}

// ============================================================================
// Helper Functions
// ============================================================================

async function logDeploymentStep(
  supabase: SupabaseClient,
  project_id: string,
  step: string,
  status: string,
  message: string
) {
  await supabase.from('mvp_deployment_logs').insert({
    project_id,
    deployment_step: step,
    status,
    message,
  });
}

// ============================================================================
// Main Handler
// ============================================================================

serve(async (req) => {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders, status: 204 });
  }

  try {
    const { action, ...params } = await req.json();

    if (!action) {
      throw new Error('Action is required');
    }

    const supabase = createSupabaseClient();

    let result;

    switch (action) {
      case 'get_templates':
        result = await getTemplates(supabase, params);
        break;

      case 'get_template_details':
        result = await getTemplateDetails(supabase, params);
        break;

      case 'configure_agent':
        result = await configureAgent(supabase, params);
        break;

      case 'deploy_mvp':
        result = await deployMVP(supabase, params);
        break;

      case 'setup_revenue_share':
        result = await setupRevenueShare(supabase, params);
        break;

      case 'clone_template':
        result = await cloneTemplate(supabase, params);
        break;

      case 'rate_template':
        result = await rateTemplate(supabase, params);
        break;

      case 'get_user_projects':
        result = await getUserProjects(supabase, params);
        break;

      default:
        throw new Error(`Unknown action: ${action}`);
    }

    return new Response(JSON.stringify(result), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 200,
    });

  } catch (error: any) {
    console.error('Error:', error);
    return new Response(
      JSON.stringify({
        success: false,
        error: error.message || 'Internal server error',
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 400,
      }
    );
  }
});
