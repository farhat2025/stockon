import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { 
  ArrowRight, 
  GitBranch, 
  Users, 
  Shield, 
  Database,
  Network,
  Settings,
  CheckCircle,
  Clock,
  AlertTriangle,
  Zap,
  BarChart3,
  DollarSign,
  Globe,
  MessageSquare,
  RefreshCw,
  ArrowDown,
  ArrowUp,
  Target,
  Workflow
} from 'lucide-react';
import { AGENTS } from '../data/agentsData';

// Define workflow interfaces
interface WorkflowStep {
  id: number;
  agentId: number;
  agentName: string;
  agentIcon: string;
  action: string;
  input?: string;
  output: string;
  status: 'completed' | 'active' | 'pending';
  duration?: string;
  nextSteps: number[];
}

interface Workflow {
  id: string;
  name: string;
  description: string;
  category: string;
  priority: 'HIGH' | 'MEDIUM' | 'LOW';
  steps: WorkflowStep[];
  kpis: {
    efficiency: number;
    accuracy: number;
    throughput: number;
  };
  status: 'ACTIVE' | 'IDLE' | 'ERROR';
}

// Define the integration workflows
const INTEGRATION_WORKFLOWS: Workflow[] = [
  // Workflow 1: KYC → Risk → Custodian
  {
    id: 'kyc-risk-custodian',
    name: 'KYC Risk Assessment to Custody',
    description: 'Complete KYC verification, risk assessment, and secure custody setup',
    category: 'Compliance & Security',
    priority: 'HIGH',
    status: 'ACTIVE',
    steps: [
      {
        id: 1,
        agentId: 6,
        agentName: 'KYC/AML Compliance Agent',
        agentIcon: '🛡️',
        action: 'Verify user identity and conduct AML screening',
        input: 'User documents and personal data',
        output: 'Verified identity + AML clearance',
        status: 'completed',
        duration: '< 2 min',
        nextSteps: [2]
      },
      {
        id: 2,
        agentId: 13,
        agentName: 'Risk Assessment Agent',
        agentIcon: '⚖️',
        action: 'Analyze investment risk profile',
        input: 'Verified identity + financial data',
        output: 'Risk score + compliance status',
        status: 'completed',
        duration: '< 30 sec',
        nextSteps: [3]
      },
      {
        id: 3,
        agentId: 2,
        agentName: 'Smart Contract Custodian',
        agentIcon: '🔒',
        action: 'Initialize secure custody account',
        input: 'Risk score + user approval',
        output: 'Secure custody account',
        status: 'active',
        duration: '< 10 sec',
        nextSteps: []
      }
    ],
    kpis: {
      efficiency: 98.5,
      accuracy: 99.2,
      throughput: 156
    }
  },

  // Workflow 2: Market Maker → Token Economics → Custodian
  {
    id: 'marketmaker-tokenomics-custodian',
    name: 'Token Trading to Custody',
    description: 'Market making operations with token economics and custody integration',
    category: 'Trading & Economics',
    priority: 'HIGH',
    status: 'ACTIVE',
    steps: [
      {
        id: 1,
        agentId: 5,
        agentName: 'Market Maker Agent',
        agentIcon: '💱',
        action: 'Execute market making strategies',
        input: 'Market conditions + user orders',
        output: 'Trade execution + liquidity provision',
        status: 'completed',
        duration: '< 100ms',
        nextSteps: [2]
      },
      {
        id: 2,
        agentId: 9,
        agentName: 'Token Economics Agent',
        agentIcon: '💰',
        action: 'Calculate tokenomics impact',
        input: 'Trade details + market data',
        output: 'Token economics analysis',
        status: 'completed',
        duration: '< 500ms',
        nextSteps: [3]
      },
      {
        id: 3,
        agentId: 2,
        agentName: 'Smart Contract Custodian',
        agentIcon: '🔒',
        action: 'Settle trades and update custody',
        input: 'Trade confirmation + economics analysis',
        output: 'Settled trades + updated balances',
        status: 'active',
        duration: '< 1 sec',
        nextSteps: []
      }
    ],
    kpis: {
      efficiency: 99.1,
      accuracy: 99.8,
      throughput: 2340
    }
  },

  // Workflow 3: Onboarding → Validator → Risk
  {
    id: 'onboarding-validator-risk',
    name: 'Project Onboarding with Validation',
    description: 'Project onboarding, validation, and risk assessment workflow',
    category: 'Project Management',
    priority: 'MEDIUM',
    status: 'ACTIVE',
    steps: [
      {
        id: 1,
        agentId: 10,
        agentName: 'Project Onboarding Agent',
        agentIcon: '🚀',
        action: 'Gather project requirements and documentation',
        input: 'Project proposal + team details',
        output: 'Complete project profile',
        status: 'completed',
        duration: '< 5 min',
        nextSteps: [2]
      },
      {
        id: 2,
        agentId: 1,
        agentName: 'AI Venture Validator',
        agentIcon: '🎯',
        action: 'Validate business model and market opportunity',
        input: 'Project profile + market data',
        output: 'Validation report + recommendations',
        status: 'completed',
        duration: '< 3 min',
        nextSteps: [3]
      },
      {
        id: 3,
        agentId: 13,
        agentName: 'Risk Assessment Agent',
        agentIcon: '⚖️',
        action: 'Assess project investment risk',
        input: 'Validation report + financial projections',
        output: 'Risk assessment + investment approval',
        status: 'active',
        duration: '< 1 min',
        nextSteps: []
      }
    ],
    kpis: {
      efficiency: 94.2,
      accuracy: 96.8,
      throughput: 45
    }
  },

  // Workflow 4: Analytics → Marketplace → WebSocket
  {
    id: 'analytics-marketplace-websocket',
    name: 'Analytics to Marketplace Integration',
    description: 'Market analytics feeding marketplace and real-time updates',
    category: 'Analytics & Market',
    priority: 'MEDIUM',
    status: 'ACTIVE',
    steps: [
      {
        id: 1,
        agentId: 7,
        agentName: 'Analytics & Insights Agent',
        agentIcon: '📊',
        action: 'Generate market analytics and insights',
        input: 'Market data + historical trends',
        output: 'Analytics reports + predictions',
        status: 'completed',
        duration: '< 2 min',
        nextSteps: [2]
      },
      {
        id: 2,
        agentId: 14,
        agentName: 'Marketplace Agent',
        agentIcon: '🏪',
        action: 'Update marketplace based on analytics',
        input: 'Analytics + current listings',
        output: 'Updated marketplace data',
        status: 'completed',
        duration: '< 30 sec',
        nextSteps: [3]
      },
      {
        id: 3,
        agentId: 72,
        agentName: 'WebSocket Agent',
        agentIcon: '📡',
        action: 'Broadcast real-time updates',
        input: 'Marketplace updates',
        output: 'Live data streams',
        status: 'active',
        duration: 'Continuous',
        nextSteps: []
      }
    ],
    kpis: {
      efficiency: 97.8,
      accuracy: 98.5,
      throughput: 892
    }
  },

  // Workflow 5: Legal → DAO Governance → Custodian
  {
    id: 'legal-dao-custodian',
    name: 'Legal Compliance to DAO Governance',
    description: 'Legal compliance review and DAO governance integration',
    category: 'Legal & Governance',
    priority: 'HIGH',
    status: 'ACTIVE',
    steps: [
      {
        id: 1,
        agentId: 8,
        agentName: 'Legal & Compliance Agent',
        agentIcon: '⚖️',
        action: 'Review legal compliance and contracts',
        input: 'Contract proposals + regulatory requirements',
        output: 'Legal compliance assessment',
        status: 'completed',
        duration: '< 10 min',
        nextSteps: [2]
      },
      {
        id: 2,
        agentId: 4,
        agentName: 'DAO Governance Engine',
        agentIcon: '🏛️',
        action: 'Process governance decisions',
        input: 'Legal assessment + community votes',
        output: 'Governance decisions + proposals',
        status: 'completed',
        duration: '< 5 min',
        nextSteps: [3]
      },
      {
        id: 3,
        agentId: 2,
        agentName: 'Smart Contract Custodian',
        agentIcon: '🔒',
        action: 'Execute approved governance decisions',
        input: 'Governance decisions + legal compliance',
        output: 'Implemented governance actions',
        status: 'active',
        duration: '< 2 min',
        nextSteps: []
      }
    ],
    kpis: {
      efficiency: 96.3,
      accuracy: 99.1,
      throughput: 23
    }
  }
];

// Security monitoring workflow (special case)
const SECURITY_MONITORING: Workflow = {
  id: 'security-monitoring',
  name: 'Security & Monitoring',
  description: 'Continuous security monitoring across all agents',
  category: 'Security',
  priority: 'HIGH',
  status: 'ACTIVE',
  steps: [
    {
      id: 1,
      agentId: 18,
      agentName: 'Security & Monitoring Agent',
      agentIcon: '🛡️',
      action: 'Monitor all agent activities',
      input: 'System-wide telemetry data',
      output: 'Security alerts + system health',
      status: 'active',
      duration: '24/7',
      nextSteps: []
    }
  ],
  kpis: {
    efficiency: 99.9,
    accuracy: 99.7,
    throughput: 50000
  }
};

const WorkflowVisualization = ({ workflow }: { workflow: Workflow }) => {
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'text-green-500';
      case 'active': return 'text-blue-500';
      case 'pending': return 'text-gray-400';
      default: return 'text-gray-500';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed': return <CheckCircle className="w-4 h-4 text-green-500" />;
      case 'active': return <Zap className="w-4 h-4 text-blue-500" />;
      case 'pending': return <Clock className="w-4 h-4 text-gray-400" />;
      default: return <Clock className="w-4 h-4 text-gray-500" />;
    }
  };

  return (
    <Card className="mb-6">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-lg">{workflow.name}</CardTitle>
            <p className="text-sm text-gray-600 mt-1">{workflow.description}</p>
          </div>
          <div className="flex items-center space-x-2">
            <Badge variant={workflow.priority === 'HIGH' ? 'destructive' : workflow.priority === 'MEDIUM' ? 'default' : 'secondary'}>
              {workflow.priority}
            </Badge>
            <Badge variant="outline">{workflow.category}</Badge>
          </div>
        </div>
      </CardHeader>
      
      <CardContent>
        <div className="space-y-4">
          {/* Workflow Steps */}
          <div className="space-y-3">
            {workflow.steps.map((step, index) => (
              <div key={step.id} className="relative">
                <div className="flex items-center space-x-4 p-4 border rounded-lg bg-gray-50">
                  <div className="flex items-center space-x-2">
                    {getStatusIcon(step.status)}
                    <span className="text-2xl">{step.agentIcon}</span>
                  </div>
                  
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <h4 className="font-medium">{step.agentName}</h4>
                      <Badge variant="outline" className="text-xs">
                        ID: {step.agentId}
                      </Badge>
                    </div>
                    <p className="text-sm text-gray-600 mt-1">{step.action}</p>
                    <div className="flex items-center space-x-4 mt-2 text-xs text-gray-500">
                      {step.input && (
                        <div>
                          <span className="font-medium">Input:</span> {step.input}
                        </div>
                      )}
                      <div>
                        <span className="font-medium">Output:</span> {step.output}
                      </div>
                      {step.duration && (
                        <div>
                          <span className="font-medium">Duration:</span> {step.duration}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
                
                {index < workflow.steps.length - 1 && (
                  <div className="flex justify-center my-2">
                    <ArrowDown className="w-5 h-5 text-gray-400" />
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* KPIs */}
          <div className="grid grid-cols-3 gap-4 pt-4 border-t">
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">{workflow.kpis.efficiency}%</div>
              <div className="text-xs text-gray-500">Efficiency</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">{workflow.kpis.accuracy}%</div>
              <div className="text-xs text-gray-500">Accuracy</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-purple-600">{workflow.kpis.throughput}</div>
              <div className="text-xs text-gray-500">Throughput/hr</div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

const CrossAgentDataFlow = () => {
  const dataFlows = [
    {
      from: 'Analytics Agent (#7)',
      to: 'Marketplace Agent (#14)',
      data: 'Market insights, price predictions',
      frequency: 'Real-time',
      protocol: 'WebSocket'
    },
    {
      from: 'KYC Agent (#6)',
      to: 'Risk Agent (#13)',
      data: 'Identity verification, AML results',
      frequency: 'Per transaction',
      protocol: 'REST API'
    },
    {
      from: 'Market Maker (#5)',
      to: 'Token Economics (#9)',
      data: 'Trading volume, liquidity metrics',
      frequency: 'Every 5 minutes',
      protocol: 'Message Queue'
    },
    {
      from: 'All Agents',
      to: 'Security Agent (#18)',
      data: 'Telemetry, logs, anomalies',
      frequency: 'Continuous',
      protocol: 'Event Stream'
    },
    {
      from: 'Legal Agent (#8)',
      to: 'DAO Governance (#4)',
      data: 'Compliance assessments, proposals',
      frequency: 'On demand',
      protocol: 'Smart Contract'
    }
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <Network className="h-5 w-5" />
          <span>Cross-Agent Data Flows</span>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {dataFlows.map((flow, index) => (
            <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
              <div className="flex items-center space-x-3">
                <div className="flex items-center space-x-2">
                  <Database className="w-4 h-4 text-blue-500" />
                  <span className="text-sm font-medium">{flow.from}</span>
                </div>
                <ArrowRight className="w-4 h-4 text-gray-400" />
                <div className="flex items-center space-x-2">
                  <span className="text-sm font-medium">{flow.to}</span>
                </div>
              </div>
              <div className="flex items-center space-x-4 text-xs text-gray-500">
                <span>{flow.data}</span>
                <Badge variant="outline" className="text-xs">{flow.frequency}</Badge>
                <Badge variant="secondary" className="text-xs">{flow.protocol}</Badge>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};

const IntegrationOverview = () => {
  const integrationStats = {
    totalWorkflows: INTEGRATION_WORKFLOWS.length + 1, // +1 for security monitoring
    activeWorkflows: INTEGRATION_WORKFLOWS.filter(w => w.status === 'ACTIVE').length + 1,
    avgEfficiency: (INTEGRATION_WORKFLOWS.reduce((acc, w) => acc + w.kpis.efficiency, 0) / INTEGRATION_WORKFLOWS.length).toFixed(1),
    totalThroughput: INTEGRATION_WORKFLOWS.reduce((acc, w) => acc + w.kpis.throughput, 0) + SECURITY_MONITORING.kpis.throughput
  };

  const workflowCategories = Array.from(new Set([...INTEGRATION_WORKFLOWS.map(w => w.category), 'Security']));

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center">
            <Workflow className="h-8 w-8 text-blue-600" />
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Workflows</p>
              <p className="text-2xl font-bold">{integrationStats.totalWorkflows}</p>
            </div>
          </div>
        </CardContent>
      </Card>
      
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center">
            <CheckCircle className="h-8 w-8 text-green-600" />
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Active Workflows</p>
              <p className="text-2xl font-bold">{integrationStats.activeWorkflows}</p>
            </div>
          </div>
        </CardContent>
      </Card>
      
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center">
            <Zap className="h-8 w-8 text-purple-600" />
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Avg Efficiency</p>
              <p className="text-2xl font-bold">{integrationStats.avgEfficiency}%</p>
            </div>
          </div>
        </CardContent>
      </Card>
      
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center">
            <BarChart3 className="h-8 w-8 text-orange-600" />
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Throughput</p>
              <p className="text-2xl font-bold">{(integrationStats.totalThroughput / 1000).toFixed(1)}K</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

const AgentWorkflows: React.FC = () => {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  
  const filteredWorkflows = selectedCategory === 'all' 
    ? INTEGRATION_WORKFLOWS 
    : INTEGRATION_WORKFLOWS.filter(w => w.category.toLowerCase().includes(selectedCategory.toLowerCase()));

  const categories = ['all', ...Array.from(new Set(INTEGRATION_WORKFLOWS.map(w => w.category.toLowerCase())))];

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Agent Integration Workflows</h1>
            <p className="text-gray-600 mt-1">
              Visual workflow diagrams and integration documentation for {INTEGRATION_WORKFLOWS.length} key workflows
            </p>
          </div>
          <div className="flex items-center space-x-4">
            <Badge variant="outline" className="flex items-center space-x-1">
              <Network className="w-3 h-3" />
              <span>Integration Hub</span>
            </Badge>
          </div>
        </div>

        {/* Integration Overview */}
        <IntegrationOverview />

        {/* Main Content */}
        <Tabs defaultValue="workflows" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="workflows">Workflow Visualizations</TabsTrigger>
            <TabsTrigger value="security">Security Monitoring</TabsTrigger>
            <TabsTrigger value="dataflow">Data Flow</TabsTrigger>
            <TabsTrigger value="documentation">Documentation</TabsTrigger>
          </TabsList>

          <TabsContent value="workflows" className="space-y-6">
            <div className="flex items-center space-x-4 mb-6">
              <span className="text-sm font-medium">Filter by category:</span>
              <div className="flex space-x-2">
                {categories.map(category => (
                  <Button
                    key={category}
                    variant={selectedCategory === category ? "default" : "outline"}
                    size="sm"
                    onClick={() => setSelectedCategory(category)}
                  >
                    {category === 'all' ? 'All Categories' : category}
                  </Button>
                ))}
              </div>
            </div>

            {filteredWorkflows.map(workflow => (
              <WorkflowVisualization key={workflow.id} workflow={workflow} />
            ))}
          </TabsContent>

          <TabsContent value="security" className="space-y-6">
            <WorkflowVisualization workflow={SECURITY_MONITORING} />
            
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Shield className="h-5 w-5" />
                  <span>Security Monitoring Details</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <h4 className="font-medium mb-3">Monitored Agents</h4>
                    <div className="space-y-2">
                      {AGENTS.filter(agent => agent.status === 'LIVE').map(agent => (
                        <div key={agent.id} className="flex items-center space-x-2 text-sm">
                          <span>{agent.icon}</span>
                          <span>{agent.name}</span>
                          <Badge variant="outline" className="text-xs ml-auto">ID: {agent.id}</Badge>
                        </div>
                      ))}
                    </div>
                  </div>
                  
                  <div>
                    <h4 className="font-medium mb-3">Security Metrics</h4>
                    <div className="space-y-3">
                      <div className="flex justify-between">
                        <span className="text-sm">Threats Detected</span>
                        <span className="text-sm font-medium text-green-600">0 (24h)</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm">Anomalies Flagged</span>
                        <span className="text-sm font-medium text-yellow-600">3 (Auto-resolved)</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm">System Uptime</span>
                        <span className="text-sm font-medium text-green-600">99.99%</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm">Response Time</span>
                        <span className="text-sm font-medium text-blue-600">{'<'} 100ms</span>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="dataflow" className="space-y-6">
            <CrossAgentDataFlow />
            
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Database className="h-5 w-5" />
                  <span>Coordination Patterns</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <h4 className="font-medium mb-3">Event-Driven Coordination</h4>
                    <div className="space-y-2 text-sm">
                      <div className="p-3 bg-blue-50 rounded">
                        <div className="font-medium">KYC Completion Event</div>
                        <div className="text-gray-600">Triggers Risk Assessment → Custody Setup</div>
                      </div>
                      <div className="p-3 bg-green-50 rounded">
                        <div className="font-medium">Trade Execution Event</div>
                        <div className="text-gray-600">Triggers Token Economics → Settlement</div>
                      </div>
                      <div className="p-3 bg-purple-50 rounded">
                        <div className="font-medium">Governance Vote Event</div>
                        <div className="text-gray-600">Triggers Legal Review → Implementation</div>
                      </div>
                    </div>
                  </div>
                  
                  <div>
                    <h4 className="font-medium mb-3">Data Synchronization</h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span>Real-time Sync</span>
                        <Badge variant="outline">WebSocket</Badge>
                      </div>
                      <div className="flex justify-between">
                        <span>Batch Processing</span>
                        <Badge variant="outline">Message Queue</Badge>
                      </div>
                      <div className="flex justify-between">
                        <span>Event Streaming</span>
                        <Badge variant="outline">Event Bus</Badge>
                      </div>
                      <div className="flex justify-between">
                        <span>Smart Contracts</span>
                        <Badge variant="outline">Blockchain</Badge>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="documentation" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Integration Architecture</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  <div>
                    <h4 className="font-medium mb-3">Agent Communication Protocols</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="p-4 border rounded-lg">
                        <h5 className="font-medium text-sm mb-2">Synchronous Communication</h5>
                        <p className="text-xs text-gray-600 mb-2">Direct API calls for immediate responses</p>
                        <Badge variant="outline" className="text-xs">REST APIs</Badge>
                        <Badge variant="outline" className="text-xs ml-2">GraphQL</Badge>
                      </div>
                      <div className="p-4 border rounded-lg">
                        <h5 className="font-medium text-sm mb-2">Asynchronous Communication</h5>
                        <p className="text-xs text-gray-600 mb-2">Event-driven messaging for decoupled systems</p>
                        <Badge variant="outline" className="text-xs">Message Queues</Badge>
                        <Badge variant="outline" className="text-xs ml-2">Event Streams</Badge>
                      </div>
                    </div>
                  </div>

                  <div>
                    <h4 className="font-medium mb-3">Error Handling & Resilience</h4>
                    <div className="space-y-3">
                      <div className="flex items-center space-x-3">
                        <CheckCircle className="w-4 h-4 text-green-500" />
                        <span className="text-sm">Circuit breaker patterns for fault tolerance</span>
                      </div>
                      <div className="flex items-center space-x-3">
                        <CheckCircle className="w-4 h-4 text-green-500" />
                        <span className="text-sm">Retry mechanisms with exponential backoff</span>
                      </div>
                      <div className="flex items-center space-x-3">
                        <CheckCircle className="w-4 h-4 text-green-500" />
                        <span className="text-sm">Dead letter queues for failed messages</span>
                      </div>
                      <div className="flex items-center space-x-3">
                        <CheckCircle className="w-4 h-4 text-green-500" />
                        <span className="text-sm">Distributed tracing for debugging</span>
                      </div>
                    </div>
                  </div>

                  <div>
                    <h4 className="font-medium mb-3">Security & Compliance</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <div className="flex items-center space-x-2">
                          <Shield className="w-4 h-4 text-blue-500" />
                          <span className="text-sm">End-to-end encryption</span>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Shield className="w-4 h-4 text-blue-500" />
                          <span className="text-sm">Mutual TLS authentication</span>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Shield className="w-4 h-4 text-blue-500" />
                          <span className="text-sm">API rate limiting</span>
                        </div>
                      </div>
                      <div className="space-y-2">
                        <div className="flex items-center space-x-2">
                          <Shield className="w-4 h-4 text-blue-500" />
                          <span className="text-sm">GDPR compliance</span>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Shield className="w-4 h-4 text-blue-500" />
                          <span className="text-sm">Audit logging</span>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Shield className="w-4 h-4 text-blue-500" />
                          <span className="text-sm">Data retention policies</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default AgentWorkflows;