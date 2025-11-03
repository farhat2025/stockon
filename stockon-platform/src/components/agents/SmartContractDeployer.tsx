import React, { useState, useEffect } from 'react';
import { 
  Code, Play, Pause, Settings, Upload, Download, Eye, AlertTriangle,
  CheckCircle, XCircle, Clock, Zap, Shield, Globe, Wallet,
  FileText, GitBranch, Terminal, Network, Database, Lock
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

interface Contract {
  id: string;
  name: string;
  version: string;
  status: 'draft' | 'testing' | 'deployed' | 'paused' | 'error';
  network: string;
  deployDate?: string;
  gasUsed?: number;
  contractAddress?: string;
  bytecodeHash?: string;
  verified: boolean;
  auditStatus: 'pending' | 'approved' | 'failed';
  lines: number;
  functions: number;
  lastModified: string;
}

interface DeploymentLog {
  id: string;
  timestamp: string;
  level: 'info' | 'warning' | 'error' | 'success';
  message: string;
  details?: string;
  network: string;
  contractName: string;
}

interface NetworkInfo {
  name: string;
  chainId: number;
  currency: string;
  explorerUrl: string;
  gasPrice: number;
  blockTime: number;
  status: 'active' | 'maintenance' | 'offline';
}

interface AuditResult {
  id: string;
  contractName: string;
  status: 'pass' | 'warning' | 'fail';
  severity: 'critical' | 'high' | 'medium' | 'low';
  category: string;
  description: string;
  recommendation: string;
  lineNumber?: number;
}

const SmartContractDeployer: React.FC = () => {
  const [contracts, setContracts] = useState<Contract[]>([]);
  const [deploymentLogs, setDeploymentLogs] = useState<DeploymentLog[]>([]);
  const [networks, setNetworks] = useState<NetworkInfo[]>([]);
  const [auditResults, setAuditResults] = useState<AuditResult[]>([]);
  const [selectedTab, setSelectedTab] = useState('contracts');
  const [selectedNetwork, setSelectedNetwork] = useState('mainnet');
  const [isDeploying, setIsDeploying] = useState(false);

  useEffect(() => {
    const mockContracts: Contract[] = [
      {
        id: '1',
        name: 'VotingEscrow',
        version: '2.1.0',
        status: 'deployed',
        network: 'mainnet',
        deployDate: '2025-11-01T14:30:00Z',
        gasUsed: 2456789,
        contractAddress: '0x742d35Cc6344Cc0638d5a3b8d5c3a8D5E5F5E5E5',
        bytecodeHash: '0xabc123def456',
        verified: true,
        auditStatus: 'approved',
        lines: 2847,
        functions: 42,
        lastModified: '2025-11-01T10:15:00Z'
      },
      {
        id: '2',
        name: 'GovernanceToken',
        version: '1.3.2',
        status: 'testing',
        network: 'sepolia',
        gasUsed: 1562345,
        verified: false,
        auditStatus: 'pending',
        lines: 1523,
        functions: 23,
        lastModified: '2025-11-03T08:45:00Z'
      },
      {
        id: '3',
        name: 'LiquidityPool',
        version: '0.9.1',
        status: 'error',
        network: 'mainnet',
        deployDate: '2025-10-28T16:20:00Z',
        contractAddress: '0x1234567890abcdef',
        verified: false,
        auditStatus: 'failed',
        lines: 3421,
        functions: 67,
        lastModified: '2025-10-28T12:30:00Z'
      }
    ];

    const mockLogs: DeploymentLog[] = [
      {
        id: '1',
        timestamp: '2025-11-03T11:30:00Z',
        level: 'success',
        message: 'Contract deployed successfully',
        details: 'Transaction: 0x789abcdef123456789',
        network: 'sepolia',
        contractName: 'GovernanceToken'
      },
      {
        id: '2',
        timestamp: '2025-11-03T11:25:00Z',
        level: 'info',
        message: 'Starting deployment process',
        network: 'sepolia',
        contractName: 'GovernanceToken'
      },
      {
        id: '3',
        timestamp: '2025-11-03T11:20:00Z',
        level: 'warning',
        message: 'Gas estimation higher than expected',
        details: 'Estimated: 1.8M gas, Suggested: 2.0M gas',
        network: 'sepolia',
        contractName: 'GovernanceToken'
      }
    ];

    const mockNetworks: NetworkInfo[] = [
      {
        name: 'Ethereum Mainnet',
        chainId: 1,
        currency: 'ETH',
        explorerUrl: 'https://etherscan.io',
        gasPrice: 25,
        blockTime: 12,
        status: 'active'
      },
      {
        name: 'Sepolia Testnet',
        chainId: 11155111,
        currency: 'ETH',
        explorerUrl: 'https://sepolia.etherscan.io',
        gasPrice: 2,
        blockTime: 12,
        status: 'active'
      },
      {
        name: 'Arbitrum One',
        chainId: 42161,
        currency: 'ETH',
        explorerUrl: 'https://arbiscan.io',
        gasPrice: 0.1,
        blockTime: 2,
        status: 'active'
      }
    ];

    const mockAuditResults: AuditResult[] = [
      {
        id: '1',
        contractName: 'VotingEscrow',
        status: 'pass',
        severity: 'low',
        category: 'Code Quality',
        description: 'All functions have proper access modifiers',
        recommendation: 'Consider adding more extensive documentation'
      },
      {
        id: '2',
        contractName: 'GovernanceToken',
        status: 'warning',
        severity: 'medium',
        category: 'Security',
        description: 'Potential integer overflow in balance calculation',
        recommendation: 'Use SafeMath library or Solidity 0.8+',
        lineNumber: 156
      },
      {
        id: '3',
        contractName: 'GovernanceToken',
        status: 'fail',
        severity: 'high',
        category: 'Access Control',
        description: 'Mint function lacks proper access control',
        recommendation: 'Add onlyOwner modifier to mint function',
        lineNumber: 89
      }
    ];

    setContracts(mockContracts);
    setDeploymentLogs(mockLogs);
    setNetworks(mockNetworks);
    setAuditResults(mockAuditResults);
  }, []);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'deployed': case 'active': case 'approved': case 'pass':
        return 'bg-green-100 text-green-800';
      case 'testing': case 'warning': case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'paused':
        return 'bg-blue-100 text-blue-800';
      case 'error': case 'failed': case 'fail': case 'offline':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getLogLevelColor = (level: string) => {
    switch (level) {
      case 'success':
        return 'text-green-600';
      case 'warning':
        return 'text-yellow-600';
      case 'error':
        return 'text-red-600';
      default:
        return 'text-blue-600';
    }
  };

  const getAuditSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical': return 'bg-red-100 text-red-800';
      case 'high': return 'bg-orange-100 text-orange-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      case 'low': return 'bg-blue-100 text-blue-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const handleDeploy = async () => {
    setIsDeploying(true);
    // Simulate deployment process
    setTimeout(() => {
      setIsDeploying(false);
      // Add new deployment log
      const newLog: DeploymentLog = {
        id: Date.now().toString(),
        timestamp: new Date().toISOString(),
        level: 'success',
        message: 'GovernanceToken deployment completed',
        details: 'Transaction: 0x' + Math.random().toString(16).substr(2, 40),
        network: selectedNetwork,
        contractName: 'GovernanceToken'
      };
      setDeploymentLogs(prev => [newLog, ...prev]);
    }, 3000);
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Smart Contract Deployer</h1>
            <p className="text-gray-600 mt-2">Deploy, manage, and monitor smart contracts</p>
          </div>
          <div className="flex items-center space-x-4">
            <select
              value={selectedNetwork}
              onChange={(e) => setSelectedNetwork(e.target.value)}
              className="border border-gray-300 rounded-lg px-3 py-2"
            >
              {networks.map((network) => (
                <option key={network.chainId} value={network.name}>
                  {network.name}
                </option>
              ))}
            </select>
            <Button onClick={handleDeploy} disabled={isDeploying} className="flex items-center">
              {isDeploying ? (
                <>
                  <div className="animate-spin w-4 h-4 mr-2 border-2 border-white border-t-transparent rounded-full" />
                  Deploying...
                </>
              ) : (
                <>
                  <Play className="w-4 h-4 mr-2" />
                  Deploy Contract
                </>
              )}
            </Button>
          </div>
        </div>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Contracts</p>
                <p className="text-2xl font-bold text-blue-600">{contracts.length}</p>
              </div>
              <div className="p-3 rounded-full bg-blue-100">
                <Code className="w-6 h-6 text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Deployed</p>
                <p className="text-2xl font-bold text-green-600">
                  {contracts.filter(c => c.status === 'deployed').length}
                </p>
              </div>
              <div className="p-3 rounded-full bg-green-100">
                <CheckCircle className="w-6 h-6 text-green-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Gas Used (Total)</p>
                <p className="text-2xl font-bold text-purple-600">
                  {(contracts.reduce((sum, c) => sum + (c.gasUsed || 0), 0) / 1000000).toFixed(1)}M
                </p>
              </div>
              <div className="p-3 rounded-full bg-purple-100">
                <Zap className="w-6 h-6 text-purple-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Audits Passed</p>
                <p className="text-2xl font-bold text-orange-600">
                  {auditResults.filter(r => r.status === 'pass').length}
                </p>
              </div>
              <div className="p-3 rounded-full bg-orange-100">
                <Shield className="w-6 h-6 text-orange-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs value={selectedTab} onValueChange={setSelectedTab} className="space-y-6">
        <TabsList>
          <TabsTrigger value="contracts">Contracts</TabsTrigger>
          <TabsTrigger value="deployment">Deployment</TabsTrigger>
          <TabsTrigger value="networks">Networks</TabsTrigger>
          <TabsTrigger value="audit">Security Audit</TabsTrigger>
        </TabsList>

        <TabsContent value="contracts" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {contracts.map((contract) => (
              <Card key={contract.id}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="flex items-center">
                      <Code className="w-5 h-5 mr-2" />
                      {contract.name} v{contract.version}
                    </CardTitle>
                    <Badge className={getStatusColor(contract.status)}>
                      {contract.status.toUpperCase()}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <span className="text-gray-600">Network:</span>
                        <div className="font-medium">{contract.network}</div>
                      </div>
                      <div>
                        <span className="text-gray-600">Lines of Code:</span>
                        <div className="font-medium">{contract.lines.toLocaleString()}</div>
                      </div>
                      <div>
                        <span className="text-gray-600">Functions:</span>
                        <div className="font-medium">{contract.functions}</div>
                      </div>
                      <div>
                        <span className="text-gray-600">Last Modified:</span>
                        <div className="font-medium">{new Date(contract.lastModified).toLocaleDateString()}</div>
                      </div>
                    </div>

                    {contract.contractAddress && (
                      <div>
                        <span className="text-sm text-gray-600">Contract Address:</span>
                        <div className="flex items-center space-x-2 mt-1">
                          <code className="bg-gray-100 px-2 py-1 rounded text-sm font-mono">
                            {contract.contractAddress}
                          </code>
                          <Button variant="outline" size="sm">
                            <Globe className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    )}

                    {contract.gasUsed && (
                      <div>
                        <span className="text-sm text-gray-600">Gas Used:</span>
                        <div className="font-medium">{(contract.gasUsed / 1000000).toFixed(2)}M</div>
                      </div>
                    )}

                    <div className="flex items-center justify-between">
                      <div className="flex space-x-2">
                        <Badge variant={contract.verified ? "default" : "secondary"}>
                          {contract.verified ? "Verified" : "Unverified"}
                        </Badge>
                        <Badge className={getStatusColor(contract.auditStatus)}>
                          Audit: {contract.auditStatus}
                        </Badge>
                      </div>
                      <div className="flex space-x-2">
                        <Button variant="outline" size="sm">
                          <Eye className="w-4 h-4 mr-1" />
                          View
                        </Button>
                        <Button variant="outline" size="sm">
                          <Settings className="w-4 h-4 mr-1" />
                          Manage
                        </Button>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="deployment" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Terminal className="w-5 h-5 mr-2" />
                Deployment Logs
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {deploymentLogs.map((log) => (
                  <div key={log.id} className="border-l-4 border-blue-500 pl-4 py-2">
                    <div className="flex items-center space-x-3 mb-1">
                      <Clock className="w-4 h-4 text-gray-400" />
                      <span className="text-sm text-gray-600">
                        {new Date(log.timestamp).toLocaleString()}
                      </span>
                      <Badge variant="outline">{log.network}</Badge>
                      <Badge variant="outline">{log.contractName}</Badge>
                    </div>
                    <div className={`font-medium ${getLogLevelColor(log.level)}`}>
                      {log.level.toUpperCase()}: {log.message}
                    </div>
                    {log.details && (
                      <div className="text-sm text-gray-600 mt-1 font-mono">
                        {log.details}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Deployment Configuration</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Contract
                    </label>
                    <select className="w-full border border-gray-300 rounded-lg px-3 py-2">
                      <option>GovernanceToken</option>
                      <option>VotingEscrow</option>
                      <option>LiquidityPool</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Network
                    </label>
                    <select className="w-full border border-gray-300 rounded-lg px-3 py-2">
                      {networks.map((network) => (
                        <option key={network.chainId} value={network.name}>
                          {network.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Gas Limit
                    </label>
                    <input
                      type="number"
                      defaultValue="3000000"
                      className="w-full border border-gray-300 rounded-lg px-3 py-2"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Constructor Arguments
                    </label>
                    <textarea
                      className="w-full border border-gray-300 rounded-lg px-3 py-2"
                      rows={3}
                      placeholder='["param1", "param2", 123]'
                    />
                  </div>
                </div>
              </div>
              <div className="flex space-x-4 mt-6">
                <Button className="flex-1">
                  <Play className="w-4 h-4 mr-2" />
                  Estimate Gas
                </Button>
                <Button className="flex-1">
                  <Zap className="w-4 h-4 mr-2" />
                  Deploy Contract
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="networks" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {networks.map((network) => (
              <Card key={network.chainId}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="flex items-center">
                      <Network className="w-5 h-5 mr-2" />
                      {network.name}
                    </CardTitle>
                    <Badge className={getStatusColor(network.status)}>
                      {network.status.toUpperCase()}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <span className="text-gray-600">Chain ID:</span>
                        <div className="font-medium">{network.chainId}</div>
                      </div>
                      <div>
                        <span className="text-gray-600">Currency:</span>
                        <div className="font-medium">{network.currency}</div>
                      </div>
                      <div>
                        <span className="text-gray-600">Gas Price:</span>
                        <div className="font-medium">{network.gasPrice} gwei</div>
                      </div>
                      <div>
                        <span className="text-gray-600">Block Time:</span>
                        <div className="font-medium">{network.blockTime}s</div>
                      </div>
                    </div>
                    <div>
                      <span className="text-sm text-gray-600">Explorer:</span>
                      <div className="flex items-center space-x-2 mt-1">
                        <a 
                          href={network.explorerUrl} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="text-blue-600 hover:underline text-sm"
                        >
                          {network.explorerUrl}
                        </a>
                        <Globe className="w-4 h-4 text-gray-400" />
                      </div>
                    </div>
                    <div className="flex space-x-2">
                      <Button variant="outline" size="sm" className="flex-1">
                        <Settings className="w-4 h-4 mr-1" />
                        Configure
                      </Button>
                      <Button variant="outline" size="sm" className="flex-1">
                        <Database className="w-4 h-4 mr-1" />
                        RPC Status
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="audit" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Shield className="w-5 h-5 mr-2" />
                Security Audit Results
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {auditResults.map((result) => (
                  <div key={result.id} className="border rounded-lg p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-start space-x-4">
                        <div className={`p-2 rounded-full ${
                          result.status === 'pass' ? 'bg-green-100' :
                          result.status === 'warning' ? 'bg-yellow-100' : 'bg-red-100'
                        }`}>
                          {result.status === 'pass' ? 
                            <CheckCircle className="w-5 h-5 text-green-600" /> :
                            <AlertTriangle className={`w-5 h-5 ${
                              result.status === 'warning' ? 'text-yellow-600' : 'text-red-600'
                            }`} />
                          }
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center space-x-3 mb-2">
                            <h3 className="font-semibold text-lg">{result.contractName}</h3>
                            <Badge className={getStatusColor(result.status)}>
                              {result.status.toUpperCase()}
                            </Badge>
                            <Badge className={getAuditSeverityColor(result.severity)}>
                              {result.severity.toUpperCase()}
                            </Badge>
                          </div>
                          <p className="text-gray-700 mb-2">{result.description}</p>
                          <div className="text-sm text-gray-600 mb-2">
                            <strong>Category:</strong> {result.category}
                            {result.lineNumber && <span className="ml-2">• Line {result.lineNumber}</span>}
                          </div>
                          <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                            <p className="text-blue-800 text-sm">
                              <strong>Recommendation:</strong> {result.recommendation}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Audit Summary</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <div className="text-center">
                  <div className="text-2xl font-bold text-green-600">
                    {auditResults.filter(r => r.status === 'pass').length}
                  </div>
                  <div className="text-sm text-gray-600">Passed</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-yellow-600">
                    {auditResults.filter(r => r.status === 'warning').length}
                  </div>
                  <div className="text-sm text-gray-600">Warnings</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-red-600">
                    {auditResults.filter(r => r.status === 'fail').length}
                  </div>
                  <div className="text-sm text-gray-600">Failed</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-purple-600">
                    {auditResults.filter(r => r.severity === 'critical').length}
                  </div>
                  <div className="text-sm text-gray-600">Critical</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default SmartContractDeployer;