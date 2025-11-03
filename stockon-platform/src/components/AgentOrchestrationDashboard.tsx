import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Progress } from './ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { 
  Activity, 
  TrendingUp, 
  Users, 
  DollarSign, 
  Shield, 
  Zap, 
  Brain,
  Globe,
  BarChart3,
  MessageSquare,
  Network,
  Settings,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Clock,
  RefreshCw
} from 'lucide-react';
import { Agent, AgentStatus, AgentTier } from '../types/agents.types';
import { AGENTS } from '../data/agentsData';

// Define 17 key agents for orchestration
const ORCHESTRATION_AGENTS: Agent[] = [
  AGENTS.find(a => a.id === 1)!, // AI Venture Validator
  AGENTS.find(a => a.id === 2)!, // Smart Contract Custodian
  AGENTS.find(a => a.id === 72)!, // Financial Analyzer
  AGENTS.find(a => a.id === 4)!, // DAO Governance Engine
  AGENTS.find(a => a.id === 5)!, // Market Maker Agent
  AGENTS.find(a => a.id === 6)!, // KYC/AML Compliance Agent
  AGENTS.find(a => a.id === 7)!, // Analytics & Insights Agent
  AGENTS.find(a => a.id === 8)!, // Legal & Compliance Agent
  AGENTS.find(a => a.id === 9)!, // Token Economics Agent
  AGENTS.find(a => a.id === 10)!, // Project Onboarding Agent
  AGENTS.find(a => a.id === 11)!, // Community Manager Agent
  AGENTS.find(a => a.id === 12)!, // Smart Contract Deployer
  AGENTS.find(a => a.id === 15)!, // Marketing & Growth Agent
  AGENTS.find(a => a.id === 16)!, // Investment Advisor
  AGENTS.find(a => a.id === 17)!, // Oracle Data Agent
  AGENTS.find(a => a.id === 18)!, // Security & Monitoring Agent
  AGENTS.find(a => a.id === 20)!, // AI Assistant Agent
].filter(Boolean); // Remove any undefined entries

// Interdependency relationships
const AGENT_DEPENDENCIES = {
  1: [7, 9], // Venture Validator depends on Analytics and Token Economics
  2: [12, 18], // Contract Custodian depends on Deployer and Security
  72: [7, 17], // Financial Analyzer depends on Analytics and Oracle
  4: [6, 8], // DAO Governance depends on KYC and Legal
  5: [17, 72], // Market Maker depends on Oracle and Financial Analyzer
  10: [11, 18], // Project Onboarding depends on Community Manager and Security
  15: [11, 7], // Marketing depends on Community Manager and Analytics
  16: [72, 9], // Investment Advisor depends on Financial Analyzer and Token Economics
};

// Communication patterns
const COMMUNICATION_PATTERNS = {
  1: { sends: [7, 9], receives: [7, 9] },
  2: { sends: [12, 18], receives: [12, 18] },
  72: { sends: [16], receives: [7, 17] },
  4: { sends: [6, 8], receives: [6, 8] },
  5: { sends: [], receives: [17, 72] },
  6: { sends: [4, 10], receives: [4, 10] },
  7: { sends: [1, 72], receives: [1, 15, 72] },
  8: { sends: [4], receives: [4] },
  9: { sends: [1, 16], receives: [1, 16] },
  10: { sends: [11], receives: [11, 6] },
  11: { sends: [15, 10], receives: [10, 15] },
  12: { sends: [2], receives: [2] },
  15: { sends: [7], receives: [7] },
  16: { sends: [72], receives: [72, 9] },
  17: { sends: [72], receives: [5, 72] },
  18: { sends: [2, 10], receives: [2, 10] },
  20: { sends: [], receives: [] }, // AI Assistant communicates with all
};

const getStatusIcon = (status: AgentStatus) => {
  switch (status) {
    case 'LIVE':
      return <CheckCircle className="w-4 h-4 text-green-500" />;
    case 'BETA':
      return <Clock className="w-4 h-4 text-yellow-500" />;
    case 'Q1_2026':
    case 'Q2_2026':
      return <RefreshCw className="w-4 h-4 text-blue-500" />;
    case 'NEEDED':
      return <AlertTriangle className="w-4 h-4 text-red-500" />;
    default:
      return <XCircle className="w-4 h-4 text-gray-500" />;
  }
};

const getTierColor = (tier: AgentTier) => {
  switch (tier) {
    case 'CORE':
      return 'bg-red-100 text-red-800';
    case 'ORCHESTRATOR':
      return 'bg-purple-100 text-purple-800';
    case 'SPECIALIZED':
      return 'bg-blue-100 text-blue-800';
    default:
      return 'bg-gray-100 text-gray-800';
  }
};

const SystemHealthMetrics = ({ agents }: { agents: Agent[] }) => {
  const liveAgents = agents.filter(a => a.status === 'LIVE');
  const avgUptime = liveAgents.reduce((acc, agent) => acc + (agent.metrics?.uptime || 0), 0) / liveAgents.length;
  const totalRevenue = liveAgents.reduce((acc, agent) => acc + (agent.metrics?.revenue || 0), 0);
  const totalUsers = liveAgents.reduce((acc, agent) => acc + (agent.metrics?.activeUsers || 0), 0);
  const avgROI = liveAgents.reduce((acc, agent) => acc + (agent.metrics?.roi || 0), 0) / liveAgents.length;

  return (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center">
            <Activity className="h-8 w-8 text-green-600" />
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">System Uptime</p>
              <p className="text-2xl font-bold">{avgUptime.toFixed(1)}%</p>
            </div>
          </div>
        </CardContent>
      </Card>
      
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center">
            <DollarSign className="h-8 w-8 text-blue-600" />
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Revenue</p>
              <p className="text-2xl font-bold">${(totalRevenue / 1000).toFixed(0)}K</p>
            </div>
          </div>
        </CardContent>
      </Card>
      
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center">
            <Users className="h-8 w-8 text-purple-600" />
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Active Users</p>
              <p className="text-2xl font-bold">{(totalUsers / 1000).toFixed(1)}K</p>
            </div>
          </div>
        </CardContent>
      </Card>
      
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center">
            <TrendingUp className="h-8 w-8 text-green-600" />
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Average ROI</p>
              <p className="text-2xl font-bold">{avgROI.toFixed(0)}%</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

const AgentStatusGrid = ({ agents }: { agents: Agent[] }) => (
  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
    {agents.map((agent) => (
      <Card key={agent.id} className="hover:shadow-lg transition-shadow">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <span className="text-2xl">{agent.icon}</span>
              <div>
                <CardTitle className="text-sm font-medium">{agent.name}</CardTitle>
                <Badge variant="outline" className="text-xs mt-1">
                  {agent.category.replace('_', ' ')}
                </Badge>
              </div>
            </div>
            {getStatusIcon(agent.status)}
          </div>
        </CardHeader>
        
        <CardContent className="pt-0">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs text-gray-500">Status</span>
              <Badge className={getTierColor(agent.tier)}>{agent.tier}</Badge>
            </div>
            
            {agent.metrics && (
              <>
                <div className="space-y-2">
                  <div className="flex justify-between text-xs">
                    <span>Uptime</span>
                    <span>{agent.metrics.uptime}%</span>
                  </div>
                  <Progress value={agent.metrics.uptime} className="h-1" />
                </div>
                
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div>
                    <span className="text-gray-500">Revenue</span>
                    <p className="font-medium">${agent.metrics.revenue?.toLocaleString()}</p>
                  </div>
                  <div>
                    <span className="text-gray-500">ROI</span>
                    <p className="font-medium">{agent.metrics.roi}%</p>
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div>
                    <span className="text-gray-500">Users</span>
                    <p className="font-medium">{agent.metrics.activeUsers?.toLocaleString()}</p>
                  </div>
                  <div>
                    <span className="text-gray-500">Growth</span>
                    <p className="font-medium text-green-600">+{agent.metrics.growthRate}%</p>
                  </div>
                </div>
              </>
            )}
          </div>
        </CardContent>
      </Card>
    ))}
  </div>
);

const DependencyMapping = ({ agents }: { agents: Agent[] }) => {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">Agent Interdependency Network</h3>
        <Badge variant="outline">{agents.length} Active Agents</Badge>
      </div>
      
      <div className="relative bg-gray-50 p-6 rounded-lg min-h-96">
        {/* Dependency Visualization */}
        <div className="grid grid-cols-4 gap-8">
          {agents.map((agent, index) => {
            const dependencies = AGENT_DEPENDENCIES[agent.id as keyof typeof AGENT_DEPENDENCIES] || [];
            const dependents = agents.filter(a => 
              AGENT_DEPENDENCIES[a.id as keyof typeof AGENT_DEPENDENCIES]?.includes(agent.id)
            );
            
            return (
              <div key={agent.id} className="relative">
                <Card className="p-3">
                  <div className="text-center">
                    <span className="text-lg">{agent.icon}</span>
                    <p className="text-xs font-medium mt-1">{agent.name}</p>
                    <Badge variant="outline" className="text-xs mt-1">
                      ID: {agent.id}
                    </Badge>
                  </div>
                  
                  {/* Dependencies */}
                  {dependencies.length > 0 && (
                    <div className="mt-2">
                      <p className="text-xs text-gray-500 mb-1">Depends on:</p>
                      <div className="flex flex-wrap gap-1">
                        {dependencies.map(depId => {
                          const depAgent = agents.find(a => a.id === depId);
                          return depAgent ? (
                            <Badge key={depId} variant="secondary" className="text-xs">
                              {depAgent.icon} {depId}
                            </Badge>
                          ) : null;
                        })}
                      </div>
                    </div>
                  )}
                  
                  {/* Dependents */}
                  {dependents.length > 0 && (
                    <div className="mt-2">
                      <p className="text-xs text-gray-500 mb-1">Required by:</p>
                      <div className="flex flex-wrap gap-1">
                        {dependents.map(dep => (
                          <Badge key={dep.id} variant="outline" className="text-xs">
                            {dep.icon} {dep.id}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}
                </Card>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

const CommunicationView = ({ agents }: { agents: Agent[] }) => {
  const getCommunicationStats = (agent: Agent) => {
    const pattern = COMMUNICATION_PATTERNS[agent.id as keyof typeof COMMUNICATION_PATTERNS];
    if (!pattern) return { sends: 0, receives: 0 };
    
    return {
      sends: pattern.sends.length,
      receives: pattern.receives.length,
    };
  };

  return (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold">Agent Communication Matrix</h3>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Communication Patterns</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3 max-h-96 overflow-y-auto">
              {agents.map((agent) => {
                const stats = getCommunicationStats(agent);
                return (
                  <div key={agent.id} className="flex items-center justify-between p-2 hover:bg-gray-50 rounded">
                    <div className="flex items-center space-x-3">
                      <span className="text-lg">{agent.icon}</span>
                      <div>
                        <p className="text-sm font-medium">{agent.name}</p>
                        <p className="text-xs text-gray-500">ID: {agent.id}</p>
                      </div>
                    </div>
                    <div className="flex space-x-4 text-xs">
                      <div className="text-center">
                        <p className="font-medium text-green-600">{stats.sends}</p>
                        <p className="text-gray-500">Sends</p>
                      </div>
                      <div className="text-center">
                        <p className="font-medium text-blue-600">{stats.receives}</p>
                        <p className="text-gray-500">Receives</p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Network Activity</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="text-center p-4 bg-green-50 rounded-lg">
                  <MessageSquare className="h-6 w-6 text-green-600 mx-auto mb-2" />
                  <p className="text-lg font-bold">24/7</p>
                  <p className="text-xs text-gray-600">Active Communication</p>
                </div>
                <div className="text-center p-4 bg-blue-50 rounded-lg">
                  <Network className="h-6 w-6 text-blue-600 mx-auto mb-2" />
                  <p className="text-lg font-bold">156</p>
                  <p className="text-xs text-gray-600">Daily Exchanges</p>
                </div>
              </div>
              
              <div className="space-y-2">
                <h4 className="text-sm font-medium">Top Communicators</h4>
                {agents
                  .map(agent => ({ agent, stats: getCommunicationStats(agent) }))
                  .sort((a, b) => (b.stats.sends + b.stats.receives) - (a.stats.sends + a.stats.receives))
                  .slice(0, 5)
                  .map(({ agent, stats }) => (
                    <div key={agent.id} className="flex items-center justify-between text-sm">
                      <div className="flex items-center space-x-2">
                        <span>{agent.icon}</span>
                        <span>{agent.name}</span>
                      </div>
                      <Badge variant="outline">
                        {stats.sends + stats.receives} messages
                      </Badge>
                    </div>
                  ))}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

const AdvancedAnalytics = ({ agents }: { agents: Agent[] }) => {
  const liveAgents = agents.filter(a => a.status === 'LIVE');
  const analytics = {
    totalRevenue: liveAgents.reduce((acc, agent) => acc + (agent.metrics?.revenue || 0), 0),
    avgROI: liveAgents.reduce((acc, agent) => acc + (agent.metrics?.roi || 0), 0) / liveAgents.length,
    totalUsers: liveAgents.reduce((acc, agent) => acc + (agent.metrics?.activeUsers || 0), 0),
    topPerformers: liveAgents
      .sort((a, b) => (b.metrics?.revenue || 0) - (a.metrics?.revenue || 0))
      .slice(0, 5),
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <BarChart3 className="h-5 w-5" />
              <span>Revenue Analytics</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-gray-500">Total Revenue</p>
                  <p className="text-2xl font-bold">${(analytics.totalRevenue / 1000).toFixed(0)}K</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Average ROI</p>
                  <p className="text-2xl font-bold">{analytics.avgROI.toFixed(0)}%</p>
                </div>
              </div>
              
              <div>
                <h4 className="text-sm font-medium mb-2">Top Revenue Generators</h4>
                <div className="space-y-2">
                  {analytics.topPerformers.map((agent, index) => (
                    <div key={agent.id} className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <span className="text-lg">{agent.icon}</span>
                        <span className="text-sm">{agent.name}</span>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-medium">${agent.metrics?.revenue?.toLocaleString()}</p>
                        <p className="text-xs text-gray-500">ROI: {agent.metrics?.roi}%</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Users className="h-5 w-5" />
              <span>User Engagement</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-gray-500">Total Users</p>
                  <p className="text-2xl font-bold">{(analytics.totalUsers / 1000).toFixed(1)}K</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Avg per Agent</p>
                  <p className="text-2xl font-bold">{Math.round(analytics.totalUsers / liveAgents.length)}</p>
                </div>
              </div>
              
              <div>
                <h4 className="text-sm font-medium mb-2">User Growth Leaders</h4>
                <div className="space-y-2">
                  {liveAgents
                    .sort((a, b) => (b.metrics?.growthRate || 0) - (a.metrics?.growthRate || 0))
                    .slice(0, 5)
                    .map((agent) => (
                      <div key={agent.id} className="flex items-center justify-between">
                        <div className="flex items-center space-x-2">
                          <span className="text-lg">{agent.icon}</span>
                          <span className="text-sm">{agent.name}</span>
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-medium text-green-600">+{agent.metrics?.growthRate}%</p>
                          <p className="text-xs text-gray-500">{agent.metrics?.activeUsers?.toLocaleString()} users</p>
                        </div>
                      </div>
                    ))}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
      
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Globe className="h-5 w-5" />
            <span>Performance by Category</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
            {Array.from(new Set(agents.map(a => a.category))).map(category => {
              const categoryAgents = liveAgents.filter(a => a.category === category);
              const avgRevenue = categoryAgents.reduce((acc, agent) => acc + (agent.metrics?.revenue || 0), 0) / categoryAgents.length;
              const avgUsers = categoryAgents.reduce((acc, agent) => acc + (agent.metrics?.activeUsers || 0), 0) / categoryAgents.length;
              
              return (
                <div key={category} className="p-4 border rounded-lg">
                  <h4 className="font-medium text-sm mb-2">{category.replace('_', ' ')}</h4>
                  <div className="space-y-1 text-xs">
                    <div className="flex justify-between">
                      <span>Agents:</span>
                      <span>{categoryAgents.length}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Avg Revenue:</span>
                      <span>${Math.round(avgRevenue).toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Avg Users:</span>
                      <span>{Math.round(avgUsers).toLocaleString()}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

const AgentOrchestrationDashboard: React.FC = () => {
  const [agents] = useState<Agent[]>(ORCHESTRATION_AGENTS);
  const [refreshTime, setRefreshTime] = useState(new Date());

  useEffect(() => {
    const interval = setInterval(() => {
      setRefreshTime(new Date());
    }, 30000); // Refresh every 30 seconds

    return () => clearInterval(interval);
  }, []);

  const handleRefresh = () => {
    setRefreshTime(new Date());
    // In a real implementation, this would fetch fresh data
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Agent Orchestration Dashboard</h1>
            <p className="text-gray-600 mt-1">
              Real-time monitoring and coordination of {agents.length} AI agents
            </p>
          </div>
          <div className="flex items-center space-x-4">
            <Badge variant="outline" className="flex items-center space-x-1">
              <Activity className="w-3 h-3" />
              <span>Live</span>
            </Badge>
            <Button onClick={handleRefresh} variant="outline" size="sm">
              <RefreshCw className="w-4 h-4 mr-2" />
              Refresh
            </Button>
          </div>
        </div>

        {/* System Health Metrics */}
        <SystemHealthMetrics agents={agents} />

        {/* Main Dashboard Tabs */}
        <Tabs defaultValue="monitoring" className="space-y-6">
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="monitoring">Real-time Monitoring</TabsTrigger>
            <TabsTrigger value="health">System Health</TabsTrigger>
            <TabsTrigger value="dependencies">Dependencies</TabsTrigger>
            <TabsTrigger value="communication">Communication</TabsTrigger>
            <TabsTrigger value="analytics">Analytics</TabsTrigger>
          </TabsList>

          <TabsContent value="monitoring" className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold">Agent Status Overview</h2>
              <Badge variant="secondary">
                Last updated: {refreshTime.toLocaleTimeString()}
              </Badge>
            </div>
            <AgentStatusGrid agents={agents} />
          </TabsContent>

          <TabsContent value="health" className="space-y-6">
            <div className="space-y-6">
              <h2 className="text-xl font-semibold">System Health & Performance</h2>
              
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center space-x-2">
                      <Shield className="h-5 w-5" />
                      <span>Security Status</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-sm">Threat Detection</span>
                        <Badge className="bg-green-100 text-green-800">Active</Badge>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm">Vulnerability Scanning</span>
                        <Badge className="bg-green-100 text-green-800">Active</Badge>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm">Access Control</span>
                        <Badge className="bg-green-100 text-green-800">Active</Badge>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm">Audit Logging</span>
                        <Badge className="bg-green-100 text-green-800">Active</Badge>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center space-x-2">
                      <Zap className="h-5 w-5" />
                      <span>Performance Metrics</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div>
                        <div className="flex justify-between text-sm mb-1">
                          <span>CPU Usage</span>
                          <span>23%</span>
                        </div>
                        <Progress value={23} />
                      </div>
                      <div>
                        <div className="flex justify-between text-sm mb-1">
                          <span>Memory Usage</span>
                          <span>67%</span>
                        </div>
                        <Progress value={67} />
                      </div>
                      <div>
                        <div className="flex justify-between text-sm mb-1">
                          <span>Network I/O</span>
                          <span>45%</span>
                        </div>
                        <Progress value={45} />
                      </div>
                      <div>
                        <div className="flex justify-between text-sm mb-1">
                          <span>Response Time</span>
                          <span>156ms</span>
                        </div>
                        <Progress value={75} />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="dependencies" className="space-y-6">
            <DependencyMapping agents={agents} />
          </TabsContent>

          <TabsContent value="communication" className="space-y-6">
            <CommunicationView agents={agents} />
          </TabsContent>

          <TabsContent value="analytics" className="space-y-6">
            <AdvancedAnalytics agents={agents} />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default AgentOrchestrationDashboard;