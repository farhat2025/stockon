import React, { useState, useEffect } from 'react';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';
const supabase = createClient(supabaseUrl, supabaseKey);

interface Template {
  template_id: string;
  name: string;
  category: string;
  description: string;
  configuration_schema: any;
  default_config: any;
  popularity_score: number;
  total_deployments: number;
  average_rating: number;
  tags: string[];
  preview_image_url?: string;
  is_verified: boolean;
}

interface Project {
  project_id: string;
  project_name: string;
  template_id: string;
  configuration: any;
  deployment_status: string;
  deployment_url?: string;
  total_revenue: number;
  monthly_revenue: number;
  active_users: number;
  created_at: string;
}

interface RevenueShare {
  recipient_id: string;
  recipient_type: string;
  share_percentage: number;
}

const SmartMVPBuilder: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'gallery' | 'projects' | 'configure' | 'deploy'>('gallery');
  const [templates, setTemplates] = useState<Template[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [selectedTemplate, setSelectedTemplate] = useState<Template | null>(null);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'popularity' | 'rating'>('popularity');

  // Configuration state
  const [projectName, setProjectName] = useState('');
  const [configuration, setConfiguration] = useState<any>({});
  const [currentProject, setCurrentProject] = useState<Project | null>(null);

  // Revenue share state
  const [revenueShares, setRevenueShares] = useState<RevenueShare[]>([
    { recipient_id: '', recipient_type: 'creator', share_percentage: 70 },
    { recipient_id: '', recipient_type: 'platform', share_percentage: 20 },
    { recipient_id: '', recipient_type: 'template_author', share_percentage: 10 },
  ]);

  const categories = ['all', 'E-commerce', 'SaaS', 'Content', 'Analytics', 'Marketing'];

  useEffect(() => {
    loadTemplates();
    loadUserProjects();
  }, []);

  useEffect(() => {
    loadTemplates();
  }, [categoryFilter, sortBy]);

  const loadTemplates = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${supabaseUrl}/functions/v1/smart-mvp-builder`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${supabaseKey}`,
        },
        body: JSON.stringify({
          action: 'get_templates',
          category: categoryFilter === 'all' ? undefined : categoryFilter,
          sort_by: sortBy,
        }),
      });

      const result = await response.json();
      if (result.success) {
        setTemplates(result.templates);
      }
    } catch (error) {
      console.error('Failed to load templates:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadUserProjects = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const response = await fetch(`${supabaseUrl}/functions/v1/smart-mvp-builder`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${supabaseKey}`,
        },
        body: JSON.stringify({
          action: 'get_user_projects',
          creator_id: user.id,
        }),
      });

      const result = await response.json();
      if (result.success) {
        setProjects(result.projects);
      }
    } catch (error) {
      console.error('Failed to load projects:', error);
    }
  };

  const handleTemplateSelect = (template: Template) => {
    setSelectedTemplate(template);
    setConfiguration(template.default_config);
    setActiveTab('configure');
  };

  const handleConfigureAgent = async () => {
    if (!selectedTemplate || !projectName) {
      alert('Please provide a project name');
      return;
    }

    setLoading(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        alert('Please sign in to create a project');
        return;
      }

      const response = await fetch(`${supabaseUrl}/functions/v1/smart-mvp-builder`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${supabaseKey}`,
        },
        body: JSON.stringify({
          action: 'configure_agent',
          template_id: selectedTemplate.template_id,
          configuration,
          project_name: projectName,
          creator_id: user.id,
        }),
      });

      const result = await response.json();
      if (result.success) {
        setCurrentProject(result.project);
        setActiveTab('deploy');
        await loadUserProjects();
        alert('Agent configured successfully!');
      }
    } catch (error) {
      console.error('Failed to configure agent:', error);
      alert('Failed to configure agent');
    } finally {
      setLoading(false);
    }
  };

  const handleDeployMVP = async () => {
    if (!currentProject) return;

    setLoading(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const response = await fetch(`${supabaseUrl}/functions/v1/smart-mvp-builder`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${supabaseKey}`,
        },
        body: JSON.stringify({
          action: 'deploy_mvp',
          project_id: currentProject.project_id,
          creator_id: user.id,
        }),
      });

      const result = await response.json();
      if (result.success) {
        alert(`MVP deployed successfully! URL: ${result.deployment_url}`);
        await loadUserProjects();
      }
    } catch (error) {
      console.error('Failed to deploy MVP:', error);
      alert('Failed to deploy MVP');
    } finally {
      setLoading(false);
    }
  };

  const handleSetupRevenueShare = async () => {
    if (!currentProject) return;

    setLoading(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      // Add user IDs to shares
      const sharesWithIds = revenueShares.map(share => ({
        ...share,
        recipient_id: share.recipient_type === 'creator' ? user.id : share.recipient_id || 'platform',
      }));

      const response = await fetch(`${supabaseUrl}/functions/v1/smart-mvp-builder`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${supabaseKey}`,
        },
        body: JSON.stringify({
          action: 'setup_revenue_share',
          project_id: currentProject.project_id,
          creator_id: user.id,
          shares: sharesWithIds,
        }),
      });

      const result = await response.json();
      if (result.success) {
        alert('Revenue sharing configured successfully!');
      }
    } catch (error) {
      console.error('Failed to setup revenue share:', error);
      alert('Failed to setup revenue share');
    } finally {
      setLoading(false);
    }
  };

  const filteredTemplates = templates.filter(t =>
    t.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    t.description.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const renderStars = (rating: number) => {
    return (
      <div className="flex items-center">
        {[1, 2, 3, 4, 5].map(star => (
          <svg
            key={star}
            className={`w-4 h-4 ${star <= rating ? 'text-yellow-400' : 'text-gray-300'}`}
            fill="currentColor"
            viewBox="0 0 20 20"
          >
            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
          </svg>
        ))}
        <span className="ml-2 text-sm text-gray-600">{rating.toFixed(1)}</span>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Smart MVP Builder</h1>
          <p className="text-gray-600">Build and deploy AI agents in minutes with pre-built templates</p>
        </div>

        {/* Tabs */}
        <div className="bg-white rounded-lg shadow mb-6">
          <div className="border-b border-gray-200">
            <nav className="flex -mb-px">
              {['gallery', 'projects', 'configure', 'deploy'].map(tab => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab as any)}
                  className={`px-6 py-3 border-b-2 font-medium text-sm ${
                    activeTab === tab
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  {tab.charAt(0).toUpperCase() + tab.slice(1)}
                </button>
              ))}
            </nav>
          </div>
        </div>

        {/* Gallery Tab */}
        {activeTab === 'gallery' && (
          <div>
            {/* Filters */}
            <div className="bg-white rounded-lg shadow p-4 mb-6">
              <div className="flex flex-wrap gap-4">
                <input
                  type="text"
                  placeholder="Search templates..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="flex-1 min-w-[200px] px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
                <select
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  {categories.map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as any)}
                  className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="popularity">Most Popular</option>
                  <option value="rating">Highest Rated</option>
                </select>
              </div>
            </div>

            {/* Template Grid */}
            {loading ? (
              <div className="text-center py-12">
                <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
                <p className="mt-4 text-gray-600">Loading templates...</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredTemplates.map(template => (
                  <div
                    key={template.template_id}
                    className="bg-white rounded-lg shadow hover:shadow-xl transition-shadow cursor-pointer"
                    onClick={() => handleTemplateSelect(template)}
                  >
                    {/* Preview Image */}
                    <div className="h-48 bg-gradient-to-br from-blue-500 to-purple-600 rounded-t-lg flex items-center justify-center">
                      <div className="text-white text-6xl">🤖</div>
                    </div>

                    {/* Content */}
                    <div className="p-6">
                      <div className="flex items-start justify-between mb-2">
                        <h3 className="text-lg font-semibold text-gray-900">{template.name}</h3>
                        {template.is_verified && (
                          <span className="inline-flex items-center px-2 py-1 rounded text-xs font-medium bg-blue-100 text-blue-800">
                            ✓ Verified
                          </span>
                        )}
                      </div>

                      <p className="text-sm text-gray-600 mb-4 line-clamp-2">{template.description}</p>

                      <div className="flex items-center justify-between mb-3">
                        {renderStars(template.average_rating)}
                        <span className="text-sm text-gray-500">{template.total_deployments} deployments</span>
                      </div>

                      <div className="flex flex-wrap gap-2 mb-4">
                        <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                          {template.category}
                        </span>
                        {template.tags?.slice(0, 2).map(tag => (
                          <span
                            key={tag}
                            className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-purple-100 text-purple-800"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>

                      <button className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition-colors">
                        Use Template
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Projects Tab */}
        {activeTab === 'projects' && (
          <div>
            <div className="bg-white rounded-lg shadow">
              <div className="p-6">
                <h2 className="text-2xl font-bold text-gray-900 mb-4">Your Projects</h2>
                {projects.length === 0 ? (
                  <p className="text-gray-600 text-center py-8">No projects yet. Create one from a template!</p>
                ) : (
                  <div className="space-y-4">
                    {projects.map(project => (
                      <div key={project.project_id} className="border border-gray-200 rounded-lg p-4 hover:border-blue-300 transition-colors">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <h3 className="text-lg font-semibold text-gray-900">{project.project_name}</h3>
                            <div className="mt-2 flex items-center gap-4 text-sm">
                              <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                                project.deployment_status === 'deployed' ? 'bg-green-100 text-green-800' :
                                project.deployment_status === 'deploying' ? 'bg-yellow-100 text-yellow-800' :
                                project.deployment_status === 'failed' ? 'bg-red-100 text-red-800' :
                                'bg-gray-100 text-gray-800'
                              }`}>
                                {project.deployment_status}
                              </span>
                              {project.deployment_url && (
                                <a
                                  href={project.deployment_url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-blue-600 hover:underline"
                                >
                                  View Live →
                                </a>
                              )}
                            </div>
                            <div className="mt-3 grid grid-cols-3 gap-4 text-sm">
                              <div>
                                <span className="text-gray-500">Revenue:</span>
                                <span className="ml-2 font-semibold text-gray-900">${project.total_revenue.toFixed(2)}</span>
                              </div>
                              <div>
                                <span className="text-gray-500">Monthly:</span>
                                <span className="ml-2 font-semibold text-gray-900">${project.monthly_revenue.toFixed(2)}</span>
                              </div>
                              <div>
                                <span className="text-gray-500">Users:</span>
                                <span className="ml-2 font-semibold text-gray-900">{project.active_users}</span>
                              </div>
                            </div>
                          </div>
                          <div className="ml-4">
                            {project.deployment_status === 'draft' && (
                              <button
                                onClick={() => {
                                  setCurrentProject(project);
                                  setActiveTab('deploy');
                                }}
                                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                              >
                                Deploy
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Configure Tab */}
        {activeTab === 'configure' && selectedTemplate && (
          <div>
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Configure Your Agent</h2>
              <p className="text-gray-600 mb-6">Template: {selectedTemplate.name}</p>

              <div className="space-y-6">
                {/* Project Name */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Project Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={projectName}
                    onChange={(e) => setProjectName(e.target.value)}
                    placeholder="My Awesome Agent"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>

                {/* Dynamic Configuration Fields */}
                {selectedTemplate.configuration_schema?.properties && 
                  Object.entries(selectedTemplate.configuration_schema.properties).map(([key, schema]: [string, any]) => (
                    <div key={key}>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        {schema.title || key}
                      </label>
                      {schema.type === 'string' && !schema.enum ? (
                        <input
                          type="text"
                          value={configuration[key] || ''}
                          onChange={(e) => setConfiguration({ ...configuration, [key]: e.target.value })}
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        />
                      ) : schema.enum ? (
                        <select
                          value={configuration[key] || ''}
                          onChange={(e) => setConfiguration({ ...configuration, [key]: e.target.value })}
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        >
                          {schema.enum.map((option: string) => (
                            <option key={option} value={option}>{option}</option>
                          ))}
                        </select>
                      ) : schema.type === 'boolean' ? (
                        <input
                          type="checkbox"
                          checked={configuration[key] || false}
                          onChange={(e) => setConfiguration({ ...configuration, [key]: e.target.checked })}
                          className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                        />
                      ) : (
                        <textarea
                          value={JSON.stringify(configuration[key] || '')}
                          onChange={(e) => {
                            try {
                              setConfiguration({ ...configuration, [key]: JSON.parse(e.target.value) });
                            } catch {
                              setConfiguration({ ...configuration, [key]: e.target.value });
                            }
                          }}
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          rows={3}
                        />
                      )}
                    </div>
                  ))}

                {/* Actions */}
                <div className="flex gap-4 pt-4">
                  <button
                    onClick={handleConfigureAgent}
                    disabled={loading || !projectName}
                    className="flex-1 bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors font-medium"
                  >
                    {loading ? 'Configuring...' : 'Save Configuration'}
                  </button>
                  <button
                    onClick={() => {
                      setSelectedTemplate(null);
                      setActiveTab('gallery');
                    }}
                    className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Deploy Tab */}
        {activeTab === 'deploy' && currentProject && (
          <div className="space-y-6">
            {/* Project Overview */}
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Deploy Your Agent</h2>
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
                <h3 className="font-semibold text-blue-900 mb-2">{currentProject.project_name}</h3>
                <p className="text-sm text-blue-700">Status: {currentProject.deployment_status}</p>
              </div>

              {/* Deployment Steps */}
              <div className="space-y-4 mb-6">
                {['Validation', 'Code Generation', 'Deployment', 'Testing'].map((step, index) => (
                  <div key={step} className="flex items-center">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white font-bold ${
                      currentProject.deployment_status === 'deployed' ? 'bg-green-500' :
                      currentProject.deployment_status === 'deploying' && index === 0 ? 'bg-blue-500' :
                      'bg-gray-300'
                    }`}>
                      {currentProject.deployment_status === 'deployed' ? '✓' : index + 1}
                    </div>
                    <span className="ml-3 text-gray-700">{step}</span>
                  </div>
                ))}
              </div>

              <button
                onClick={handleDeployMVP}
                disabled={loading || currentProject.deployment_status === 'deployed'}
                className="w-full bg-green-600 text-white py-3 rounded-lg hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors font-medium text-lg"
              >
                {loading ? 'Deploying...' : 
                 currentProject.deployment_status === 'deployed' ? 'Already Deployed' :
                 'Deploy to Production'}
              </button>

              {currentProject.deployment_url && (
                <div className="mt-4 p-4 bg-green-50 border border-green-200 rounded-lg">
                  <p className="text-sm text-green-700 mb-2">Your agent is live at:</p>
                  <a
                    href={currentProject.deployment_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-600 hover:underline font-medium"
                  >
                    {currentProject.deployment_url}
                  </a>
                </div>
              )}
            </div>

            {/* Revenue Sharing */}
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-xl font-bold text-gray-900 mb-4">Revenue Sharing Setup</h3>
              <p className="text-sm text-gray-600 mb-6">Configure how revenue is distributed among stakeholders</p>

              <div className="space-y-4">
                {revenueShares.map((share, index) => (
                  <div key={index} className="flex items-center gap-4">
                    <div className="flex-1">
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        {share.recipient_type.charAt(0).toUpperCase() + share.recipient_type.slice(1)}
                      </label>
                      <div className="flex items-center gap-2">
                        <input
                          type="number"
                          min="0"
                          max="100"
                          value={share.share_percentage}
                          onChange={(e) => {
                            const newShares = [...revenueShares];
                            newShares[index].share_percentage = parseFloat(e.target.value) || 0;
                            setRevenueShares(newShares);
                          }}
                          className="w-24 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        />
                        <span className="text-gray-700">%</span>
                        <div className="flex-1 bg-gray-200 rounded-full h-3">
                          <div
                            className="bg-blue-600 h-3 rounded-full transition-all"
                            style={{ width: `${share.share_percentage}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                ))}

                <div className="pt-4 border-t border-gray-200">
                  <div className="flex justify-between items-center">
                    <span className="font-medium text-gray-900">Total:</span>
                    <span className={`text-xl font-bold ${
                      revenueShares.reduce((sum, s) => sum + s.share_percentage, 0) === 100
                        ? 'text-green-600'
                        : 'text-red-600'
                    }`}>
                      {revenueShares.reduce((sum, s) => sum + s.share_percentage, 0)}%
                    </span>
                  </div>
                </div>

                <button
                  onClick={handleSetupRevenueShare}
                  disabled={loading || revenueShares.reduce((sum, s) => sum + s.share_percentage, 0) !== 100}
                  className="w-full bg-purple-600 text-white py-3 rounded-lg hover:bg-purple-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors font-medium"
                >
                  {loading ? 'Setting up...' : 'Configure Revenue Share'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default SmartMVPBuilder;
