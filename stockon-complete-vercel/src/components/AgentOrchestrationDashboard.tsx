import React, { useState, useEffect } from 'react';
import { Activity, CheckCircle, AlertCircle, TrendingUp, Clock, BarChart3 } from 'lucide-react';

interface AgentStatus {
  id: number;
  name: string;
  type: string;
  status: 'online' | 'offline' | 'processing';
  current_tasks: number;
  total_processed: number;
  success_rate: number;
  avg_response_time: number;
  last_activity: string;
}

interface AgentMetrics {
  agent_id: number;
  agent_name: string;
  requests_today: number;
  requests_week: number;
  avg_response_time: number;
  success_rate: number;
  user_satisfaction: number;
  revenue_generated: number;
}

interface SystemHealth {
  total_agents: number;
  agents_online: number;
  active_tasks: number;
  total_processed_today: number;
  system_uptime: string;
  overall_success_rate: number;
}

const AgentOrchestrationDashboard: React.FC = () => {
  const [agentStatuses, setAgentStatuses] = useState<AgentStatus[]>([]);
  const [agentMetrics, setAgentMetrics] = useState<AgentMetrics[]>([]);
  const [systemHealth, setSystemHealth] = useState<SystemHealth>({
    total_agents: 4,
    agents_online: 4,
    active_tasks: 18,
    total_processed_today: 1247,
    system_uptime: '99.9%',
    overall_success_rate: 99.8
  });
  const [selectedAgent, setSelectedAgent] = useState<number | null>(null);

  useEffect(() => {
    loadAgentStatuses();
    loadAgentMetrics();
    
    // Real-time updates every 30 seconds
    const interval = setInterval(() => {
      loadAgentStatuses();
    }, 30000);
    
    return () => clearInterval(interval);
  }, []);

  const loadAgentStatuses = () => {
    // Simulate real-time agent status monitoring
    setAgentStatuses([
      {
        id: 1,
        name: 'AI Project Validator',
        type: 'VALIDATION',
        status: 'online',
        current_tasks: 5,
        total_processed: 1247,
        success_rate: 98.5,
        avg_response_time: 2.3,
        last_activity: '2 minutes ago'
      },
      {
        id: 2,
        name: 'Smart Contract Custodian',
        type: 'FINANCIAL',
        status: 'online',
        current_tasks: 3,
        total_processed: 892,
        success_rate: 99.9,
        avg_response_time: 1.8,
        last_activity: '5 minutes ago'
      },
      {
        id: 13,
        name: 'Risk Score Agent',
        type: 'ANALYSIS',
        status: 'online',
        current_tasks: 2,
        total_processed: 654,
        success_rate: 97.2,
        avg_response_time: 1.5,
        last_activity: '1 minute ago'
      },
      {
        id: 14,
        name: 'Marketplace Manager',
        type: 'DISCOVERY',
        status: 'online',
        current_tasks: 8,
        total_processed: 3400,
        success_rate: 99.1,
        avg_response_time: 0.9,
        last_activity: '30 seconds ago'
      }
    ]);
  };

  const loadAgentMetrics = () => {
    setAgentMetrics([
      {
        agent_id: 1,
        agent_name: 'AI Project Validator',
        requests_today: 342,
        requests_week: 1247,
        avg_response_time: 2.3,
        success_rate: 98.5,
        user_satisfaction: 4.7,
        revenue_generated: 5301.50
      },
      {
        agent_id: 2,
        agent_name: 'Smart Contract Custodian',
        requests_today: 215,
        requests_week: 892,
        avg_response_time: 1.8,
        success_rate: 99.9,
        user_satisfaction: 4.9,
        revenue_generated: 22300.00
      },
      {
        agent_id: 13,
        agent_name: 'Risk Score Agent',
        requests_today: 189,
        requests_week: 654,
        avg_response_time: 1.5,
        success_rate: 97.2,
        user_satisfaction: 4.6,
        revenue_generated: 3270.00
      },
      {
        agent_id: 14,
        agent_name: 'Marketplace Manager',
        requests_today: 987,
        requests_week: 3400,
        avg_response_time: 0.9,
        success_rate: 99.1,
        user_satisfaction: 4.8,
        revenue_generated: 9860.00
      }
    ]);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'online': return 'text-green-500';
      case 'processing': return 'text-yellow-500';
      case 'offline': return 'text-red-500';
      default: return 'text-gray-500';
    }
  };

  const getStatusBgColor = (status: string) => {
    switch (status) {
      case 'online': return 'bg-green-500';
      case 'processing': return 'bg-yellow-500';
      case 'offline': return 'bg-red-500';
      default: return 'bg-gray-500';
    }
  };

  const renderAgentStatusCard = (agent: AgentStatus) => {
    const isSelected = selectedAgent === agent.id;
    
    return (
      <div 
        key={agent.id} 
        className={`bg-white rounded-lg shadow-md p-6 cursor-pointer transition-all hover:shadow-lg ${
          isSelected ? 'ring-2 ring-blue-500' : ''
        }`}
        onClick={() => setSelectedAgent(isSelected ? null : agent.id)}
      >
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-lg font-semibold text-gray-900">{agent.name}</h3>
            <p className="text-sm text-gray-500">{agent.type}</p>
          </div>
          <div className={`w-3 h-3 rounded-full ${getStatusBgColor(agent.status)} animate-pulse`}></div>
        </div>
        
        <div className="grid grid-cols-2 gap-4 text-sm mb-4">
          <div>
            <p className="text-gray-500">Current Tasks</p>
            <p className="text-2xl font-bold text-blue-600">{agent.current_tasks}</p>
          </div>
          <div>
            <p className="text-gray-500">Total Processed</p>
            <p className="text-2xl font-bold text-purple-600">{agent.total_processed.toLocaleString()}</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 text-sm border-t border-gray-200 pt-4">
          <div>
            <p className="text-gray-500">Success Rate</p>
            <p className="text-lg font-semibold text-green-600">{agent.success_rate}%</p>
          </div>
          <div>
            <p className="text-gray-500">Avg Response</p>
            <p className="text-lg font-semibold text-orange-600">{agent.avg_response_time}s</p>
          </div>
        </div>
        
        <div className="mt-4 pt-4 border-t border-gray-200">
          <div className="flex items-center gap-2 text-xs text-gray-400">
            <Clock className="w-3 h-3" />
            <span>Last activity: {agent.last_activity}</span>
          </div>
        </div>
      </div>
    );
  };

  const renderAgentMetrics = () => {
    if (!selectedAgent) return null;
    
    const metrics = agentMetrics.find(m => m.agent_id === selectedAgent);
    if (!metrics) return null;

    return (
      <div className="bg-white rounded-lg shadow-md p-6 mt-6">
        <h2 className="text-2xl font-semibold mb-6 text-gray-900">
          Detailed Metrics: {metrics.agent_name}
        </h2>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-blue-50 rounded-lg p-4">
            <div className="flex items-center gap-3 mb-2">
              <Activity className="w-5 h-5 text-blue-600" />
              <h3 className="font-semibold text-blue-900">Activity</h3>
            </div>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Today:</span>
                <span className="font-semibold">{metrics.requests_today}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">This Week:</span>
                <span className="font-semibold">{metrics.requests_week}</span>
              </div>
            </div>
          </div>

          <div className="bg-green-50 rounded-lg p-4">
            <div className="flex items-center gap-3 mb-2">
              <CheckCircle className="w-5 h-5 text-green-600" />
              <h3 className="font-semibold text-green-900">Performance</h3>
            </div>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Success Rate:</span>
                <span className="font-semibold">{metrics.success_rate}%</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Satisfaction:</span>
                <span className="font-semibold">{metrics.user_satisfaction}/5.0</span>
              </div>
            </div>
          </div>

          <div className="bg-purple-50 rounded-lg p-4">
            <div className="flex items-center gap-3 mb-2">
              <TrendingUp className="w-5 h-5 text-purple-600" />
              <h3 className="font-semibold text-purple-900">Revenue</h3>
            </div>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Generated:</span>
                <span className="font-semibold">${metrics.revenue_generated.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Avg/Request:</span>
                <span className="font-semibold">${(metrics.revenue_generated / metrics.requests_week).toFixed(2)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Agent Orchestration Dashboard</h1>
          <p className="text-xl text-gray-600">Monitor and control all principal agents</p>
        </div>

        {/* System Health Overview */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-8">
          <h2 className="text-2xl font-semibold mb-4 text-gray-900 flex items-center gap-2">
            <BarChart3 className="w-6 h-6 text-blue-600" />
            System Health
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-6 gap-4">
            <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-lg p-4 text-center">
              <p className="text-3xl font-bold text-green-600">{systemHealth.agents_online}/{systemHealth.total_agents}</p>
              <p className="text-sm text-gray-700 mt-1">Agents Online</p>
            </div>
            <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg p-4 text-center">
              <p className="text-3xl font-bold text-blue-600">{systemHealth.active_tasks}</p>
              <p className="text-sm text-gray-700 mt-1">Active Tasks</p>
            </div>
            <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-lg p-4 text-center">
              <p className="text-3xl font-bold text-purple-600">{systemHealth.total_processed_today.toLocaleString()}</p>
              <p className="text-sm text-gray-700 mt-1">Processed Today</p>
            </div>
            <div className="bg-gradient-to-br from-yellow-50 to-yellow-100 rounded-lg p-4 text-center">
              <p className="text-3xl font-bold text-yellow-600">{systemHealth.overall_success_rate}%</p>
              <p className="text-sm text-gray-700 mt-1">Success Rate</p>
            </div>
            <div className="bg-gradient-to-br from-orange-50 to-orange-100 rounded-lg p-4 text-center">
              <p className="text-3xl font-bold text-orange-600">{systemHealth.system_uptime}</p>
              <p className="text-sm text-gray-700 mt-1">Uptime</p>
            </div>
            <div className="bg-gradient-to-br from-pink-50 to-pink-100 rounded-lg p-4 text-center">
              <p className="text-3xl font-bold text-pink-600">$40.7K</p>
              <p className="text-sm text-gray-700 mt-1">Total Revenue</p>
            </div>
          </div>
        </div>

        {/* Agent Status Grid */}
        <div className="mb-8">
          <h2 className="text-2xl font-semibold mb-4 text-gray-900 flex items-center gap-2">
            <Activity className="w-6 h-6 text-blue-600" />
            Agent Status
            <span className="text-sm font-normal text-gray-500 ml-2">(Click for details)</span>
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {agentStatuses.map(renderAgentStatusCard)}
          </div>
        </div>

        {/* Detailed Metrics */}
        {renderAgentMetrics()}

        {/* Live Activity Feed */}
        <div className="bg-white rounded-lg shadow-md p-6 mt-8">
          <h2 className="text-2xl font-semibold mb-4 text-gray-900 flex items-center gap-2">
            <AlertCircle className="w-6 h-6 text-blue-600" />
            Live Activity Feed
          </h2>
          <div className="space-y-3">
            <div className="flex items-start gap-3 p-3 bg-green-50 rounded-lg border-l-4 border-green-500">
              <CheckCircle className="w-5 h-5 text-green-600 mt-0.5" />
              <div>
                <p className="font-medium text-gray-900">Agent #1: Project Validation Complete</p>
                <p className="text-sm text-gray-600">Processed new project validation (2 seconds ago)</p>
              </div>
            </div>
            <div className="flex items-start gap-3 p-3 bg-blue-50 rounded-lg border-l-4 border-blue-500">
              <CheckCircle className="w-5 h-5 text-blue-600 mt-0.5" />
              <div>
                <p className="font-medium text-gray-900">Agent #2: Transaction Completed</p>
                <p className="text-sm text-gray-600">Investment transaction processed successfully (5 seconds ago)</p>
              </div>
            </div>
            <div className="flex items-start gap-3 p-3 bg-purple-50 rounded-lg border-l-4 border-purple-500">
              <CheckCircle className="w-5 h-5 text-purple-600 mt-0.5" />
              <div>
                <p className="font-medium text-gray-900">Agent #14: Recommendations Generated</p>
                <p className="text-sm text-gray-600">Generated personalized agent recommendations (1 minute ago)</p>
              </div>
            </div>
            <div className="flex items-start gap-3 p-3 bg-yellow-50 rounded-lg border-l-4 border-yellow-500">
              <AlertCircle className="w-5 h-5 text-yellow-600 mt-0.5" />
              <div>
                <p className="font-medium text-gray-900">Agent #13: Risk Assessment Complete</p>
                <p className="text-sm text-gray-600">Assessed risk level for new project (2 minutes ago)</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AgentOrchestrationDashboard;
