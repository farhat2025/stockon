// @ts-nocheck
// ============================================================================
// IMPROVEMENT #18: CREATOR ECONOMY PLATFORM - AGENT BUILDER STUDIO
// Frontend component for no-code AI agent creation and monetization
// ============================================================================

import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Sparkles, Plus, Rocket, Code, Users, DollarSign, TrendingUp, 
  Layout, Settings, Play, Eye, Download, Share2, GitBranch,
  CheckCircle, AlertCircle, Clock, Zap, Target, Award, Box,
  FileCode, Save, Search, Filter, Grid, List, BarChart3, Wallet
} from 'lucide-react';

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || 'https://uarsjurrcchaxxrvqgcm.supabase.co';
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY;

interface Template {
  id: string;
  template_name: string;
  category: string;
  description: string;
  difficulty_level: string;
  node_configuration: any;
  default_settings: any;
  required_integrations: string[];
  is_free: boolean;
  price_usd: number;
  usage_count: number;
  average_rating: number;
  estimated_build_time_minutes: number;
  success_rate: number;
  tags: string[];
  is_featured: boolean;
}

interface Project {
  id: string;
  project_name: string;
  creator_id: string;
  template_id?: string;
  node_configuration: any;
  settings: any;
  status: string;
  completion_percentage: number;
  deployed_url?: string;
  deployment_status?: string;
  total_requests: number;
  successful_requests: number;
  total_revenue_usd: number;
  total_installations: number;
  is_marketplace_listed: boolean;
  description?: string;
  tags: string[];
  quality_score?: number;
  created_at: string;
  updated_at: string;
}

interface Earning {
  id: string;
  transaction_type: string;
  creator_share_usd: number;
  gross_amount_usd: number;
  platform_fee_usd: number;
  payment_status: string;
  payout_status: string;
  description: string;
  created_at: string;
}

const AgentBuilderStudio: React.FC = () => {
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState<'templates' | 'projects' | 'builder' | 'dashboard' | 'marketplace'>('templates');
  const [templates, setTemplates] = useState<Template[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [earnings, setEarnings] = useState<Earning[]>([]);
  const [selectedTemplate, setSelectedTemplate] = useState<Template | null>(null);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [showNewProjectModal, setShowNewProjectModal] = useState(false);
  
  // Modal state
  const [projectName, setProjectName] = useState('');
  const [projectDescription, setProjectDescription] = useState('');
  
  // Dashboard stats
  const [dashboardStats, setDashboardStats] = useState({
    total_projects: 0,
    deployed_projects: 0,
    total_earnings: 0,
    pending_earnings: 0,
    total_installations: 0,
    total_requests: 0
  });

  const functionUrl = `${SUPABASE_URL}/functions/v1/agent-builder-studio`;
  const mockCreatorId = 'a1234567-89ab-cdef-0123-456789abcdef';

  // ========================================================================
  // DATA FETCHING
  // ========================================================================

  const fetchTemplates = async (category?: string) => {
    setLoading(true);
    try {
      const response = await fetch(functionUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'apikey': SUPABASE_ANON_KEY || ''
        },
        body: JSON.stringify({
          action: 'get_templates',
          category: category !== 'all' ? category : undefined,
          search_term: searchTerm || undefined
        })
      });

      const result = await response.json();
      if (result.success) {
        setTemplates(result.templates || []);
      }
    } catch (error) {
      console.error('Error fetching templates:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchProjects = async () => {
    setLoading(true);
    try {
      const response = await fetch(functionUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'apikey': SUPABASE_ANON_KEY || ''
        },
        body: JSON.stringify({
          action: 'get_projects',
          creator_id: mockCreatorId
        })
      });

      const result = await response.json();
      if (result.success) {
        setProjects(result.projects || []);
      }
    } catch (error) {
      console.error('Error fetching projects:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchDashboard = async () => {
    try {
      const response = await fetch(functionUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'apikey': SUPABASE_ANON_KEY || ''
        },
        body: JSON.stringify({
          action: 'get_creator_dashboard',
          creator_id: mockCreatorId
        })
      });

      const result = await response.json();
      if (result.success && result.dashboard) {
        setDashboardStats(result.dashboard.summary || dashboardStats);
        setEarnings(result.dashboard.recent_earnings || []);
      }
    } catch (error) {
      console.error('Error fetching dashboard:', error);
    }
  };

  const createProject = async (projectName: string, templateId?: string, description?: string) => {
    setLoading(true);
    try {
      const response = await fetch(functionUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'apikey': SUPABASE_ANON_KEY || ''
        },
        body: JSON.stringify({
          action: 'create_project',
          project_name: projectName,
          creator_id: mockCreatorId,
          template_id: templateId,
          description: description,
          tags: []
        })
      });

      const result = await response.json();
      if (result.success) {
        await fetchProjects();
        setShowNewProjectModal(false);
        setActiveTab('builder');
        setSelectedProject(result.project);
      }
    } catch (error) {
      console.error('Error creating project:', error);
    } finally {
      setLoading(false);
    }
  };

  const deployAgent = async (projectId: string) => {
    setLoading(true);
    try {
      const response = await fetch(functionUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'apikey': SUPABASE_ANON_KEY || ''
        },
        body: JSON.stringify({
          action: 'deploy_agent',
          project_id: projectId
        })
      });

      const result = await response.json();
      if (result.success) {
        await fetchProjects();
        alert('Agent deployed successfully! 🚀');
      } else {
        alert(result.message || 'Deployment failed');
      }
    } catch (error) {
      console.error('Error deploying agent:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTemplates(categoryFilter);
  }, [categoryFilter, searchTerm]);

  useEffect(() => {
    if (activeTab === 'projects' || activeTab === 'builder') {
      fetchProjects();
    } else if (activeTab === 'dashboard') {
      fetchDashboard();
      fetchProjects();
    }
  }, [activeTab]);

  // ========================================================================
  // RENDER FUNCTIONS
  // ========================================================================

  const renderTemplateCard = (template: Template) => (
    <div
      key={template.id}
      className={`bg-white rounded-lg shadow-md p-6 hover:shadow-xl transition-all cursor-pointer border-2 ${
        selectedTemplate?.id === template.id ? 'border-blue-500' : 'border-transparent'
      }`}
      onClick={() => setSelectedTemplate(template)}
    >
      {template.is_featured && (
        <div className="mb-3">
          <span className="bg-gradient-to-r from-yellow-400 to-orange-500 text-white text-xs px-3 py-1 rounded-full font-semibold">
            ⭐ FEATURED
          </span>
        </div>
      )}
      
      <div className="flex items-start justify-between mb-3">
        <h3 className="text-lg font-bold text-gray-800">{template.template_name}</h3>
        <div className="flex items-center space-x-2">
          {template.is_free ? (
            <span className="bg-green-100 text-green-800 text-xs px-2 py-1 rounded">FREE</span>
          ) : (
            <span className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded">${template.price_usd}</span>
          )}
        </div>
      </div>

      <p className="text-gray-600 text-sm mb-4 line-clamp-2">{template.description}</p>

      <div className="flex flex-wrap gap-2 mb-4">
        {template.tags.slice(0, 3).map((tag, idx) => (
          <span key={idx} className="bg-gray-100 text-gray-700 text-xs px-2 py-1 rounded">
            #{tag}
          </span>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-3 mb-4 text-sm">
        <div className="flex items-center text-gray-600">
          <Clock className="w-4 h-4 mr-1" />
          {template.estimated_build_time_minutes}m
        </div>
        <div className="flex items-center text-gray-600">
          <Target className="w-4 h-4 mr-1" />
          {template.success_rate}% success
        </div>
        <div className="flex items-center text-gray-600">
          <Users className="w-4 h-4 mr-1" />
          {template.usage_count} uses
        </div>
        <div className="flex items-center text-gray-600">
          <Award className="w-4 h-4 mr-1" />
          {template.average_rating.toFixed(1)} rating
        </div>
      </div>

      <div className="mb-3">
        <span className={`text-xs font-semibold px-2 py-1 rounded ${
          template.difficulty_level === 'beginner' ? 'bg-green-100 text-green-800' :
          template.difficulty_level === 'intermediate' ? 'bg-yellow-100 text-yellow-800' :
          'bg-red-100 text-red-800'
        }`}>
          {template.difficulty_level.toUpperCase()}
        </span>
      </div>

      <button
        className="w-full bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center justify-center font-semibold"
        onClick={(e) => {
          e.stopPropagation();
          setSelectedTemplate(template);
          setShowNewProjectModal(true);
        }}
      >
        <Plus className="w-4 h-4 mr-2" />
        Use Template
      </button>
    </div>
  );

  const renderProjectCard = (project: Project) => (
    <div
      key={project.id}
      className="bg-white rounded-lg shadow-md p-6 hover:shadow-xl transition-all border border-gray-200"
    >
      <div className="flex items-start justify-between mb-3">
        <h3 className="text-lg font-bold text-gray-800">{project.project_name}</h3>
        <span className={`text-xs font-semibold px-3 py-1 rounded-full ${
          project.status === 'deployed' ? 'bg-green-100 text-green-800' :
          project.status === 'testing' ? 'bg-yellow-100 text-yellow-800' :
          project.status === 'failed' ? 'bg-red-100 text-red-800' :
          'bg-gray-100 text-gray-800'
        }`}>
          {project.status.toUpperCase()}
        </span>
      </div>

      <p className="text-gray-600 text-sm mb-4">{project.description || 'No description'}</p>

      {/* Progress bar */}
      <div className="mb-4">
        <div className="flex justify-between text-xs text-gray-600 mb-1">
          <span>Completion</span>
          <span>{project.completion_percentage}%</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div
            className="bg-blue-600 h-2 rounded-full transition-all"
            style={{ width: `${project.completion_percentage}%` }}
          />
        </div>
      </div>

      {project.status === 'deployed' && (
        <div className="grid grid-cols-2 gap-2 mb-4 text-sm">
          <div className="bg-blue-50 p-2 rounded">
            <div className="text-gray-600 text-xs">Installations</div>
            <div className="font-bold text-blue-700">{project.total_installations || 0}</div>
          </div>
          <div className="bg-green-50 p-2 rounded">
            <div className="text-gray-600 text-xs">Revenue</div>
            <div className="font-bold text-green-700">${(project.total_revenue_usd || 0).toFixed(2)}</div>
          </div>
          <div className="bg-purple-50 p-2 rounded">
            <div className="text-gray-600 text-xs">Requests</div>
            <div className="font-bold text-purple-700">{project.total_requests || 0}</div>
          </div>
          <div className="bg-orange-50 p-2 rounded">
            <div className="text-gray-600 text-xs">Quality Score</div>
            <div className="font-bold text-orange-700">{project.quality_score || 0}</div>
          </div>
        </div>
      )}

      <div className="flex space-x-2">
        <button
          className="flex-1 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center justify-center text-sm font-semibold"
          onClick={() => {
            setSelectedProject(project);
            setActiveTab('builder');
          }}
        >
          <Code className="w-4 h-4 mr-1" />
          Edit
        </button>
        
        {project.status !== 'deployed' && project.completion_percentage >= 80 && (
          <button
            className="flex-1 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors flex items-center justify-center text-sm font-semibold"
            onClick={() => deployAgent(project.id)}
            disabled={loading}
          >
            <Rocket className="w-4 h-4 mr-1" />
            Deploy
          </button>
        )}
        
        {project.status === 'deployed' && (
          <button
            className="bg-gray-100 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-200 transition-colors flex items-center justify-center text-sm"
            onClick={() => window.open(project.deployed_url, '_blank')}
          >
            <Eye className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );

  const renderTemplatesTab = () => (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-800 flex items-center">
            <Box className="w-7 h-7 mr-2 text-blue-600" />
            Agent Templates
          </h2>
          <p className="text-gray-600 mt-1">Choose a template to start building your AI agent</p>
        </div>
        <div className="flex items-center space-x-3">
          <button
            onClick={() => setViewMode('grid')}
            className={`p-2 rounded ${viewMode === 'grid' ? 'bg-blue-100 text-blue-600' : 'bg-gray-100 text-gray-600'}`}
          >
            <Grid className="w-5 h-5" />
          </button>
          <button
            onClick={() => setViewMode('list')}
            className={`p-2 rounded ${viewMode === 'list' ? 'bg-blue-100 text-blue-600' : 'bg-gray-100 text-gray-600'}`}
          >
            <List className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg shadow-md p-4 space-y-4">
        <div className="flex flex-wrap gap-4">
          <div className="flex-1 min-w-[200px]">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Search templates..."
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>
          
          <select
            className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
          >
            <option value="all">All Categories</option>
            <option value="customer-service">Customer Service</option>
            <option value="data-analysis">Data Analysis</option>
            <option value="content-creation">Content Creation</option>
            <option value="automation">Automation</option>
            <option value="research">Research</option>
            <option value="sales">Sales</option>
          </select>
        </div>
      </div>

      {/* Templates Grid */}
      {loading ? (
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      ) : (
        <div className={`grid ${viewMode === 'grid' ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3' : 'grid-cols-1'} gap-6`}>
          {templates.map(renderTemplateCard)}
        </div>
      )}

      {templates.length === 0 && !loading && (
        <div className="text-center py-12 bg-white rounded-lg shadow-md">
          <Box className="w-16 h-16 mx-auto text-gray-400 mb-4" />
          <p className="text-gray-600 text-lg">No templates found</p>
          <p className="text-gray-500 text-sm mt-2">Try adjusting your filters</p>
        </div>
      )}
    </div>
  );

  const renderProjectsTab = () => (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-800 flex items-center">
            <FileCode className="w-7 h-7 mr-2 text-blue-600" />
            My Projects
          </h2>
          <p className="text-gray-600 mt-1">Manage your agent building projects</p>
        </div>
        <button
          className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors flex items-center font-semibold"
          onClick={() => {
            setSelectedTemplate(null);
            setShowNewProjectModal(true);
          }}
        >
          <Plus className="w-5 h-5 mr-2" />
          New Project
        </button>
      </div>

      {/* Projects Grid */}
      {loading ? (
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {projects.map(renderProjectCard)}
        </div>
      )}

      {projects.length === 0 && !loading && (
        <div className="text-center py-12 bg-white rounded-lg shadow-md">
          <FileCode className="w-16 h-16 mx-auto text-gray-400 mb-4" />
          <p className="text-gray-600 text-lg">No projects yet</p>
          <p className="text-gray-500 text-sm mt-2">Create your first agent project to get started</p>
          <button
            className="mt-4 bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors inline-flex items-center"
            onClick={() => setShowNewProjectModal(true)}
          >
            <Plus className="w-5 h-5 mr-2" />
            Create Project
          </button>
        </div>
      )}
    </div>
  );

  const renderBuilderTab = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-800 flex items-center">
            <Layout className="w-7 h-7 mr-2 text-blue-600" />
            Visual Agent Builder
          </h2>
          <p className="text-gray-600 mt-1">
            {selectedProject ? `Editing: ${selectedProject.project_name}` : 'Select a project to start building'}
          </p>
        </div>
        {selectedProject && (
          <div className="flex space-x-3">
            <button className="bg-gray-100 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-200 transition-colors flex items-center">
              <Save className="w-4 h-4 mr-2" />
              Save
            </button>
            <button className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center">
              <Play className="w-4 h-4 mr-2" />
              Test
            </button>
            <button
              className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors flex items-center"
              onClick={() => selectedProject && deployAgent(selectedProject.id)}
              disabled={!selectedProject || selectedProject.completion_percentage < 80}
            >
              <Rocket className="w-4 h-4 mr-2" />
              Deploy
            </button>
          </div>
        )}
      </div>

      {selectedProject ? (
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Node Palette */}
          <div className="lg:col-span-1 bg-white rounded-lg shadow-md p-4">
            <h3 className="font-bold text-gray-800 mb-4 flex items-center">
              <Box className="w-5 h-5 mr-2" />
              Components
            </h3>
            <div className="space-y-2">
              {['Trigger', 'AI Response', 'Data Processor', 'Action', 'Decision', 'Output'].map((node) => (
                <div
                  key={node}
                  className="bg-gradient-to-r from-blue-50 to-blue-100 p-3 rounded-lg cursor-move hover:shadow-md transition-all border border-blue-200"
                >
                  <div className="font-semibold text-blue-900 text-sm">{node}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Canvas */}
          <div className="lg:col-span-2 bg-white rounded-lg shadow-md p-6 min-h-[600px] relative">
            <div className="absolute inset-0 bg-gray-50 m-6 rounded border-2 border-dashed border-gray-300 flex items-center justify-center">
              <div className="text-center">
                <Layout className="w-16 h-16 mx-auto text-gray-400 mb-4" />
                <p className="text-gray-600 font-semibold">Visual Builder Canvas</p>
                <p className="text-gray-500 text-sm mt-2">Drag components here to build your agent</p>
                <p className="text-gray-400 text-xs mt-4">Completion: {selectedProject.completion_percentage}%</p>
              </div>
            </div>
          </div>

          {/* Properties Panel */}
          <div className="lg:col-span-1 bg-white rounded-lg shadow-md p-4">
            <h3 className="font-bold text-gray-800 mb-4 flex items-center">
              <Settings className="w-5 h-5 mr-2" />
              Properties
            </h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Project Name</label>
                <input
                  type="text"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                  value={selectedProject.project_name}
                  readOnly
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Status</label>
                <select className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm">
                  <option value={selectedProject.status}>{selectedProject.status}</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Version</label>
                <div className="text-sm text-gray-600">v{selectedProject.version || 1}</div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="text-center py-12 bg-white rounded-lg shadow-md">
          <Layout className="w-16 h-16 mx-auto text-gray-400 mb-4" />
          <p className="text-gray-600 text-lg">No project selected</p>
          <p className="text-gray-500 text-sm mt-2">Select a project from the Projects tab to start building</p>
        </div>
      )}
    </div>
  );

  const renderDashboardTab = () => (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-gray-800 flex items-center">
          <BarChart3 className="w-7 h-7 mr-2 text-blue-600" />
          Creator Dashboard
        </h2>
        <p className="text-gray-600 mt-1">Track your earnings, projects, and performance</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg shadow-lg p-6 text-white">
          <div className="flex items-center justify-between mb-2">
            <FileCode className="w-8 h-8 opacity-80" />
            <span className="text-2xl font-bold">{dashboardStats.total_projects}</span>
          </div>
          <div className="text-blue-100 text-sm">Total Projects</div>
          <div className="mt-2 text-xs opacity-80">{dashboardStats.deployed_projects} deployed</div>
        </div>

        <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-lg shadow-lg p-6 text-white">
          <div className="flex items-center justify-between mb-2">
            <DollarSign className="w-8 h-8 opacity-80" />
            <span className="text-2xl font-bold">${(dashboardStats.total_earnings || 0).toFixed(0)}</span>
          </div>
          <div className="text-green-100 text-sm">Total Earnings</div>
          <div className="mt-2 text-xs opacity-80">${(dashboardStats.pending_earnings || 0).toFixed(2)} pending</div>
        </div>

        <div className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-lg shadow-lg p-6 text-white">
          <div className="flex items-center justify-between mb-2">
            <Users className="w-8 h-8 opacity-80" />
            <span className="text-2xl font-bold">{dashboardStats.total_installations || 0}</span>
          </div>
          <div className="text-purple-100 text-sm">Total Installations</div>
          <div className="mt-2 text-xs opacity-80">Across all agents</div>
        </div>

        <div className="bg-gradient-to-br from-orange-500 to-orange-600 rounded-lg shadow-lg p-6 text-white">
          <div className="flex items-center justify-between mb-2">
            <Zap className="w-8 h-8 opacity-80" />
            <span className="text-2xl font-bold">{(dashboardStats.total_requests || 0).toLocaleString()}</span>
          </div>
          <div className="text-orange-100 text-sm">API Requests</div>
          <div className="mt-2 text-xs opacity-80">Last 30 days</div>
        </div>
      </div>

      {/* Recent Projects */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center">
          <TrendingUp className="w-5 h-5 mr-2 text-blue-600" />
          Recent Projects
        </h3>
        <div className="space-y-3">
          {projects.slice(0, 5).map((project) => (
            <div key={project.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
              <div className="flex-1">
                <div className="font-semibold text-gray-800">{project.project_name}</div>
                <div className="text-sm text-gray-600">
                  {project.status} • {project.completion_percentage}% complete
                </div>
              </div>
              <div className="text-right">
                <div className="font-bold text-green-600">${(project.total_revenue_usd || 0).toFixed(2)}</div>
                <div className="text-xs text-gray-500">{project.total_installations || 0} installs</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Recent Earnings */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center">
          <Wallet className="w-5 h-5 mr-2 text-green-600" />
          Recent Earnings
        </h3>
        <div className="space-y-3">
          {earnings.map((earning) => (
            <div key={earning.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
              <div className="flex-1">
                <div className="font-semibold text-gray-800">{earning.description}</div>
                <div className="text-sm text-gray-600">
                  {earning.transaction_type} • {new Date(earning.created_at).toLocaleDateString()}
                </div>
              </div>
              <div className="text-right">
                <div className="font-bold text-green-600">+${parseFloat(earning.creator_share_usd.toString()).toFixed(2)}</div>
                <div className={`text-xs ${
                  earning.payout_status === 'paid' ? 'text-green-600' : 'text-yellow-600'
                }`}>
                  {earning.payout_status}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  // ========================================================================
  // NEW PROJECT MODAL
  // ========================================================================

  const handleCreateProject = async () => {
    await createProject(projectName, selectedTemplate?.id, projectDescription);
    // Clear modal state after successful creation
    setProjectName('');
    setProjectDescription('');
  };

  const closeModal = () => {
    setShowNewProjectModal(false);
    setSelectedTemplate(null);
    setProjectName('');
    setProjectDescription('');
  };

  const renderNewProjectModal = () => {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-white rounded-lg shadow-2xl p-8 max-w-lg w-full mx-4">
          <h3 className="text-2xl font-bold text-gray-800 mb-6">Create New Project</h3>
          
          <div className="space-y-4 mb-6">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Project Name
              </label>
              <input
                type="text"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="My Awesome Agent"
                value={projectName}
                onChange={(e) => setProjectName(e.target.value)}
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Description (optional)
              </label>
              <textarea
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Describe what your agent does..."
                rows={3}
                value={projectDescription}
                onChange={(e) => setProjectDescription(e.target.value)}
              />
            </div>

            {selectedTemplate && (
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <div className="text-sm font-semibold text-blue-900 mb-1">Using Template:</div>
                <div className="text-sm text-blue-700">{selectedTemplate.template_name}</div>
              </div>
            )}
          </div>

          <div className="flex space-x-3">
            <button
              className="flex-1 bg-gray-200 text-gray-700 px-6 py-3 rounded-lg hover:bg-gray-300 transition-colors font-semibold"
              onClick={closeModal}
            >
              Cancel
            </button>
            <button
              className="flex-1 bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors font-semibold disabled:opacity-50"
              onClick={handleCreateProject}
              disabled={!projectName.trim() || loading}
            >
              {loading ? 'Creating...' : 'Create Project'}
            </button>
          </div>
        </div>
      </div>
    );
  };

  // ========================================================================
  // MAIN RENDER
  // ========================================================================

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-6">
      {/* Header */}
      <div className="max-w-7xl mx-auto mb-8">
        <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg shadow-2xl p-8 text-white">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-4xl font-bold mb-2 flex items-center">
                <Sparkles className="w-10 h-10 mr-3" />
                Agent Builder Studio
              </h1>
              <p className="text-blue-100 text-lg">
                Create, deploy, and monetize AI agents without coding
              </p>
            </div>
            <div className="text-right">
              <div className="text-3xl font-bold">${(dashboardStats.total_earnings || 0).toFixed(0)}</div>
              <div className="text-blue-100 text-sm">Total Earnings</div>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="max-w-7xl mx-auto mb-6">
        <div className="bg-white rounded-lg shadow-md p-2 flex space-x-2">
          {[
            { id: 'templates', label: 'Templates', icon: Box },
            { id: 'projects', label: 'My Projects', icon: FileCode },
            { id: 'builder', label: 'Builder', icon: Layout },
            { id: 'dashboard', label: 'Dashboard', icon: BarChart3 },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex-1 flex items-center justify-center px-6 py-3 rounded-lg transition-all font-semibold ${
                activeTab === tab.id
                  ? 'bg-blue-600 text-white shadow-lg'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              <tab.icon className="w-5 h-5 mr-2" />
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto">
        {activeTab === 'templates' && renderTemplatesTab()}
        {activeTab === 'projects' && renderProjectsTab()}
        {activeTab === 'builder' && renderBuilderTab()}
        {activeTab === 'dashboard' && renderDashboardTab()}
      </div>

      {/* Modals */}
      {showNewProjectModal && renderNewProjectModal()}
    </div>
  );
};

export default AgentBuilderStudio;
