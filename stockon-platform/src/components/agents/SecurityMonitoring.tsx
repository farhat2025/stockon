import React, { useState, useEffect } from 'react';
import { 
  Shield, AlertTriangle, Activity, Lock, Unlock, Eye, Search,
  Filter, Bell, Clock, CheckCircle, XCircle, TrendingUp,
  TrendingDown, Wifi, WifiOff, Server, Database, Globe,
  RefreshCw, Download, Settings, MoreVertical
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

interface SecurityAlert {
  id: string;
  type: 'critical' | 'high' | 'medium' | 'low';
  category: 'intrusion' | 'malware' | 'vulnerability' | 'anomaly' | 'compliance';
  title: string;
  description: string;
  timestamp: string;
  status: 'open' | 'investigating' | 'resolved' | 'dismissed';
  source: string;
  affectedSystems: string[];
  severity: number; // 1-10
}

interface SystemHealth {
  id: string;
  name: string;
  status: 'healthy' | 'warning' | 'critical' | 'offline';
  uptime: number;
  lastCheck: string;
  responseTime: number; // ms
  cpu: number;
  memory: number;
  disk: number;
  networkIn: number;
  networkOut: number;
  activeConnections: number;
}

interface Vulnerability {
  id: string;
  title: string;
  severity: 'critical' | 'high' | 'medium' | 'low';
  cve?: string;
  affectedSystem: string;
  discoveredDate: string;
  status: 'open' | 'in_progress' | 'patched' | 'accepted';
  cvss: number;
  description: string;
  remediation: string;
}

interface AuditLog {
  id: string;
  timestamp: string;
  user: string;
  action: string;
  resource: string;
  status: 'success' | 'failure';
  ip: string;
  userAgent: string;
  details: string;
}

interface ComplianceCheck {
  id: string;
  framework: string;
  requirement: string;
  status: 'compliant' | 'non_compliant' | 'partial';
  lastChecked: string;
  score: number;
  findings: string[];
  nextReview: string;
}

const SecurityMonitoring: React.FC = () => {
  const [securityAlerts, setSecurityAlerts] = useState<SecurityAlert[]>([]);
  const [systemHealth, setSystemHealth] = useState<SystemHealth[]>([]);
  const [vulnerabilities, setVulnerabilities] = useState<Vulnerability[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [complianceChecks, setComplianceChecks] = useState<ComplianceCheck[]>([]);
  const [selectedTab, setSelectedTab] = useState('alerts');
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [autoRefresh, setAutoRefresh] = useState(true);

  useEffect(() => {
    const mockSecurityAlerts: SecurityAlert[] = [
      {
        id: '1',
        type: 'critical',
        category: 'intrusion',
        title: 'Multiple Failed Login Attempts',
        description: 'Detected 15 failed login attempts from IP 192.168.1.100 in the last 5 minutes',
        timestamp: '2025-11-03T11:40:00Z',
        status: 'open',
        source: 'Authentication System',
        affectedSystems: ['Web Portal', 'API Gateway'],
        severity: 9
      },
      {
        id: '2',
        type: 'high',
        category: 'vulnerability',
        title: 'SQL Injection Vulnerability Detected',
        description: 'Potential SQL injection attempt detected in user input field',
        timestamp: '2025-11-03T11:35:00Z',
        status: 'investigating',
        source: 'WAF',
        affectedSystems: ['Web Application'],
        severity: 7
      },
      {
        id: '3',
        type: 'medium',
        category: 'anomaly',
        title: 'Unusual Traffic Pattern',
        description: 'Traffic spike detected from suspicious geographic locations',
        timestamp: '2025-11-03T11:30:00Z',
        status: 'open',
        source: 'Network Monitor',
        affectedSystems: ['Load Balancer'],
        severity: 5
      }
    ];

    const mockSystemHealth: SystemHealth[] = [
      {
        id: '1',
        name: 'Web Server 01',
        status: 'healthy',
        uptime: 99.8,
        lastCheck: '2025-11-03T11:45:00Z',
        responseTime: 145,
        cpu: 23,
        memory: 67,
        disk: 45,
        networkIn: 1024,
        networkOut: 2048,
        activeConnections: 127
      },
      {
        id: '2',
        name: 'Database Server',
        status: 'warning',
        uptime: 99.2,
        lastCheck: '2025-11-03T11:44:30Z',
        responseTime: 234,
        cpu: 78,
        memory: 85,
        disk: 67,
        networkIn: 512,
        networkOut: 1024,
        activeConnections: 89
      },
      {
        id: '3',
        name: 'API Gateway',
        status: 'healthy',
        uptime: 99.9,
        lastCheck: '2025-11-03T11:45:15Z',
        responseTime: 98,
        cpu: 34,
        memory: 52,
        disk: 23,
        networkIn: 2048,
        networkOut: 3072,
        activeConnections: 234
      },
      {
        id: '4',
        name: 'Load Balancer',
        status: 'critical',
        uptime: 98.5,
        lastCheck: '2025-11-03T11:44:45Z',
        responseTime: 456,
        cpu: 89,
        memory: 92,
        disk: 34,
        networkIn: 4096,
        networkOut: 6144,
        activeConnections: 456
      }
    ];

    const mockVulnerabilities: Vulnerability[] = [
      {
        id: '1',
        title: 'Outdated OpenSSL Version',
        severity: 'high',
        cve: 'CVE-2023-12345',
        affectedSystem: 'Web Server 01',
        discoveredDate: '2025-11-01T10:00:00Z',
        status: 'in_progress',
        cvss: 7.5,
        description: 'Server is running an outdated version of OpenSSL with known vulnerabilities',
        remediation: 'Update OpenSSL to version 3.0.10 or later'
      },
      {
        id: '2',
        title: 'Missing Security Headers',
        severity: 'medium',
        affectedSystem: 'Web Application',
        discoveredDate: '2025-10-28T14:30:00Z',
        status: 'open',
        cvss: 5.3,
        description: 'Application is missing several important security headers',
        remediation: 'Implement Content Security Policy, X-Frame-Options, and X-XSS-Protection headers'
      },
      {
        id: '3',
        title: 'Weak Password Policy',
        severity: 'low',
        affectedSystem: 'Authentication System',
        discoveredDate: '2025-10-25T09:15:00Z',
        status: 'patched',
        cvss: 3.1,
        description: 'Password policy allows weak passwords with less than 8 characters',
        remediation: 'Update password policy to require minimum 12 characters with complexity requirements'
      }
    ];

    const mockAuditLogs: AuditLog[] = [
      {
        id: '1',
        timestamp: '2025-11-03T11:44:30Z',
        user: 'admin@stockon.com',
        action: 'LOGIN',
        resource: 'Web Portal',
        status: 'success',
        ip: '192.168.1.50',
        userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)',
        details: 'Successful login from trusted location'
      },
      {
        id: '2',
        timestamp: '2025-11-03T11:43:15Z',
        user: 'admin@stockon.com',
        action: 'CONFIG_CHANGE',
        resource: 'Database Configuration',
        status: 'success',
        ip: '192.168.1.50',
        userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)',
        details: 'Modified database connection timeout settings'
      },
      {
        id: '3',
        timestamp: '2025-11-03T11:42:00Z',
        user: 'unknown',
        action: 'LOGIN',
        resource: 'API Gateway',
        status: 'failure',
        ip: '192.168.1.100',
        userAgent: 'curl/7.68.0',
        details: 'Failed login attempt - invalid credentials'
      }
    ];

    const mockComplianceChecks: ComplianceCheck[] = [
      {
        id: '1',
        framework: 'SOC 2',
        requirement: 'Access Control',
        status: 'compliant',
        lastChecked: '2025-11-01T00:00:00Z',
        score: 95,
        findings: [],
        nextReview: '2025-12-01T00:00:00Z'
      },
      {
        id: '2',
        framework: 'GDPR',
        requirement: 'Data Protection',
        status: 'partial',
        lastChecked: '2025-10-28T00:00:00Z',
        score: 78,
        findings: [
          'Missing data encryption at rest for user profiles',
          'Incomplete data retention policy documentation'
        ],
        nextReview: '2025-11-28T00:00:00Z'
      },
      {
        id: '3',
        framework: 'ISO 27001',
        requirement: 'Incident Response',
        status: 'compliant',
        lastChecked: '2025-10-15T00:00:00Z',
        score: 92,
        findings: [],
        nextReview: '2025-11-15T00:00:00Z'
      }
    ];

    setSecurityAlerts(mockSecurityAlerts);
    setSystemHealth(mockSystemHealth);
    setVulnerabilities(mockVulnerabilities);
    setAuditLogs(mockAuditLogs);
    setComplianceChecks(mockComplianceChecks);
  }, []);

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical': return 'bg-red-100 text-red-800';
      case 'high': return 'bg-orange-100 text-orange-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      case 'low': return 'bg-blue-100 text-blue-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'healthy': case 'compliant': case 'resolved': case 'success': case 'patched':
        return 'bg-green-100 text-green-800';
      case 'warning': case 'partial': case 'investigating': case 'in_progress':
        return 'bg-yellow-100 text-yellow-800';
      case 'critical': case 'non_compliant': case 'open': case 'offline': case 'failure':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getSystemStatusColor = (status: string) => {
    switch (status) {
      case 'healthy': return 'text-green-600';
      case 'warning': return 'text-yellow-600';
      case 'critical': return 'text-red-600';
      case 'offline': return 'text-gray-600';
      default: return 'text-gray-600';
    }
  };

  const formatUptime = (uptime: number) => {
    return `${uptime.toFixed(1)}%`;
  };

  const formatBytes = (bytes: number) => {
    const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
    if (bytes === 0) return '0 B';
    const i = Math.floor(Math.log(bytes) / Math.log(1024));
    return Math.round(bytes / Math.pow(1024, i) * 100) / 100 + ' ' + sizes[i];
  };

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await new Promise(resolve => setTimeout(resolve, 2000));
    setIsRefreshing(false);
  };

  const criticalAlerts = securityAlerts.filter(alert => alert.type === 'critical').length;
  const healthySystems = systemHealth.filter(system => system.status === 'healthy').length;
  const openVulnerabilities = vulnerabilities.filter(vuln => vuln.status === 'open').length;

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Security Monitoring</h1>
            <p className="text-gray-600 mt-2">Real-time security monitoring and threat detection</p>
          </div>
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <span className="text-sm text-gray-600">Auto-refresh:</span>
              <Button
                variant={autoRefresh ? "default" : "outline"}
                size="sm"
                onClick={() => setAutoRefresh(!autoRefresh)}
              >
                {autoRefresh ? <Wifi className="w-4 h-4" /> : <WifiOff className="w-4 h-4" />}
              </Button>
            </div>
            <Button
              onClick={handleRefresh}
              disabled={isRefreshing}
              variant="outline"
              className="flex items-center"
            >
              <RefreshCw className={`w-4 h-4 mr-2 ${isRefreshing ? 'animate-spin' : ''}`} />
              Refresh
            </Button>
            <Button className="flex items-center">
              <Settings className="w-4 h-4 mr-2" />
              Configure
            </Button>
          </div>
        </div>
      </div>

      {/* Security Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Critical Alerts</p>
                <p className="text-2xl font-bold text-red-600">{criticalAlerts}</p>
              </div>
              <div className="p-3 rounded-full bg-red-100">
                <AlertTriangle className="w-6 h-6 text-red-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Healthy Systems</p>
                <p className="text-2xl font-bold text-green-600">{healthySystems}/{systemHealth.length}</p>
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
                <p className="text-sm font-medium text-gray-600">Open Vulnerabilities</p>
                <p className="text-2xl font-bold text-orange-600">{openVulnerabilities}</p>
              </div>
              <div className="p-3 rounded-full bg-orange-100">
                <Shield className="w-6 h-6 text-orange-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Compliance Score</p>
                <p className="text-2xl font-bold text-blue-600">
                  {Math.round(complianceChecks.reduce((sum, check) => sum + check.score, 0) / complianceChecks.length)}%
                </p>
              </div>
              <div className="p-3 rounded-full bg-blue-100">
                <Lock className="w-6 h-6 text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs value={selectedTab} onValueChange={setSelectedTab} className="space-y-6">
        <TabsList>
          <TabsTrigger value="alerts">Security Alerts</TabsTrigger>
          <TabsTrigger value="systems">System Health</TabsTrigger>
          <TabsTrigger value="vulnerabilities">Vulnerabilities</TabsTrigger>
          <TabsTrigger value="audit">Audit Logs</TabsTrigger>
          <TabsTrigger value="compliance">Compliance</TabsTrigger>
        </TabsList>

        <TabsContent value="alerts" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <AlertTriangle className="w-5 h-5 mr-2" />
                Active Security Alerts
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {securityAlerts.map((alert) => (
                  <div key={alert.id} className="border rounded-lg p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-start space-x-4">
                        <div className={`p-2 rounded-full ${
                          alert.type === 'critical' ? 'bg-red-100' :
                          alert.type === 'high' ? 'bg-orange-100' :
                          alert.type === 'medium' ? 'bg-yellow-100' : 'bg-blue-100'
                        }`}>
                          <AlertTriangle className={`w-5 h-5 ${
                            alert.type === 'critical' ? 'text-red-600' :
                            alert.type === 'high' ? 'text-orange-600' :
                            alert.type === 'medium' ? 'text-yellow-600' : 'text-blue-600'
                          }`} />
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center space-x-3 mb-2">
                            <h3 className="font-semibold text-lg">{alert.title}</h3>
                            <Badge className={getSeverityColor(alert.type)}>
                              {alert.type.toUpperCase()}
                            </Badge>
                            <Badge variant="outline">{alert.category}</Badge>
                            <Badge className={getStatusColor(alert.status)}>
                              {alert.status.replace('_', ' ').toUpperCase()}
                            </Badge>
                          </div>
                          <p className="text-gray-700 mb-3">{alert.description}</p>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                            <div>
                              <span className="text-gray-600">Source:</span>
                              <span className="ml-2 font-medium">{alert.source}</span>
                            </div>
                            <div>
                              <span className="text-gray-600">Severity Score:</span>
                              <span className="ml-2 font-medium">{alert.severity}/10</span>
                            </div>
                            <div className="md:col-span-2">
                              <span className="text-gray-600">Affected Systems:</span>
                              <div className="flex flex-wrap gap-1 mt-1">
                                {alert.affectedSystems.map((system, index) => (
                                  <span key={index} className="bg-gray-100 text-gray-700 px-2 py-1 rounded text-xs">
                                    {system}
                                  </span>
                                ))}
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                      <div className="flex space-x-2">
                        <Button variant="outline" size="sm">
                          <Eye className="w-4 h-4 mr-1" />
                          Investigate
                        </Button>
                        <Button variant="outline" size="sm">
                          <MoreVertical className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                    <div className="flex items-center justify-between text-sm text-gray-600">
                      <span>Detected: {new Date(alert.timestamp).toLocaleString()}</span>
                      <span>Severity: {alert.severity}/10</span>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="systems" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {systemHealth.map((system) => (
              <Card key={system.id}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="flex items-center">
                      <Server className="w-5 h-5 mr-2" />
                      {system.name}
                    </CardTitle>
                    <Badge className={getStatusColor(system.status)}>
                      {system.status.toUpperCase()}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <span className="text-gray-600">Uptime:</span>
                        <div className="font-semibold">{formatUptime(system.uptime)}</div>
                      </div>
                      <div>
                        <span className="text-gray-600">Response Time:</span>
                        <div className="font-semibold">{system.responseTime}ms</div>
                      </div>
                      <div>
                        <span className="text-gray-600">CPU Usage:</span>
                        <div className="font-semibold">{system.cpu}%</div>
                      </div>
                      <div>
                        <span className="text-gray-600">Memory Usage:</span>
                        <div className="font-semibold">{system.memory}%</div>
                      </div>
                    </div>

                    <div className="space-y-3">
                      <div>
                        <div className="flex justify-between text-sm mb-1">
                          <span>CPU</span>
                          <span>{system.cpu}%</span>
                        </div>
                        <Progress value={system.cpu} className="h-2" />
                      </div>
                      <div>
                        <div className="flex justify-between text-sm mb-1">
                          <span>Memory</span>
                          <span>{system.memory}%</span>
                        </div>
                        <Progress value={system.memory} className="h-2" />
                      </div>
                      <div>
                        <div className="flex justify-between text-sm mb-1">
                          <span>Disk</span>
                          <span>{system.disk}%</span>
                        </div>
                        <Progress value={system.disk} className="h-2" />
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-4 text-sm">
                      <div>
                        <span className="text-gray-600">Network In:</span>
                        <div className="font-medium">{formatBytes(system.networkIn)}/s</div>
                      </div>
                      <div>
                        <span className="text-gray-600">Network Out:</span>
                        <div className="font-medium">{formatBytes(system.networkOut)}/s</div>
                      </div>
                      <div>
                        <span className="text-gray-600">Connections:</span>
                        <div className="font-medium">{system.activeConnections}</div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between text-sm text-gray-600 pt-2 border-t">
                      <span>Last check: {new Date(system.lastCheck).toLocaleTimeString()}</span>
                      <div className="flex space-x-2">
                        <Button variant="outline" size="sm">
                          <Eye className="w-4 h-4 mr-1" />
                          Details
                        </Button>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="vulnerabilities" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Shield className="w-5 h-5 mr-2" />
                Security Vulnerabilities
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {vulnerabilities.map((vuln) => (
                  <div key={vuln.id} className="border rounded-lg p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-start space-x-4">
                        <div className={`p-2 rounded-full ${
                          vuln.severity === 'critical' ? 'bg-red-100' :
                          vuln.severity === 'high' ? 'bg-orange-100' :
                          vuln.severity === 'medium' ? 'bg-yellow-100' : 'bg-blue-100'
                        }`}>
                          <Shield className={`w-5 h-5 ${
                            vuln.severity === 'critical' ? 'text-red-600' :
                            vuln.severity === 'high' ? 'text-orange-600' :
                            vuln.severity === 'medium' ? 'text-yellow-600' : 'text-blue-600'
                          }`} />
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center space-x-3 mb-2">
                            <h3 className="font-semibold text-lg">{vuln.title}</h3>
                            <Badge className={getSeverityColor(vuln.severity)}>
                              {vuln.severity.toUpperCase()}
                            </Badge>
                            {vuln.cve && (
                              <Badge variant="outline">{vuln.cve}</Badge>
                            )}
                            <Badge className={getStatusColor(vuln.status)}>
                              {vuln.status.replace('_', ' ').toUpperCase()}
                            </Badge>
                          </div>
                          <p className="text-gray-700 mb-3">{vuln.description}</p>
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm mb-3">
                            <div>
                              <span className="text-gray-600">Affected System:</span>
                              <div className="font-medium">{vuln.affectedSystem}</div>
                            </div>
                            <div>
                              <span className="text-gray-600">CVSS Score:</span>
                              <div className="font-medium">{vuln.cvss}/10</div>
                            </div>
                            <div>
                              <span className="text-gray-600">Discovered:</span>
                              <div className="font-medium">{new Date(vuln.discoveredDate).toLocaleDateString()}</div>
                            </div>
                          </div>
                          <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                            <h4 className="font-medium text-blue-800 mb-1">Remediation:</h4>
                            <p className="text-blue-700 text-sm">{vuln.remediation}</p>
                          </div>
                        </div>
                      </div>
                      <div className="flex space-x-2">
                        <Button variant="outline" size="sm">
                          <Eye className="w-4 h-4 mr-1" />
                          Details
                        </Button>
                        <Button variant="outline" size="sm">
                          <Settings className="w-4 h-4 mr-1" />
                          Fix
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="audit" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Activity className="w-5 h-5 mr-2" />
                Audit Trail
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {auditLogs.map((log) => (
                  <div key={log.id} className="border-l-4 border-blue-500 pl-4 py-3">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center space-x-3">
                        <span className="font-semibold">{log.action}</span>
                        <Badge className={getStatusColor(log.status)}>
                          {log.status.toUpperCase()}
                        </Badge>
                        <Badge variant="outline">{log.resource}</Badge>
                      </div>
                      <div className="flex items-center space-x-2 text-sm text-gray-600">
                        <Clock className="w-4 h-4" />
                        <span>{new Date(log.timestamp).toLocaleString()}</span>
                      </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm text-gray-600 mb-2">
                      <div>
                        <span className="font-medium">User:</span> {log.user}
                      </div>
                      <div>
                        <span className="font-medium">IP:</span> {log.ip}
                      </div>
                      <div>
                        <span className="font-medium">User Agent:</span> {log.userAgent}
                      </div>
                    </div>
                    <p className="text-sm text-gray-700">{log.details}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="compliance" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Lock className="w-5 h-5 mr-2" />
                Compliance Status
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {complianceChecks.map((check) => (
                  <div key={check.id} className="border rounded-lg p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-start space-x-4">
                        <div className={`p-2 rounded-full ${
                          check.status === 'compliant' ? 'bg-green-100' :
                          check.status === 'partial' ? 'bg-yellow-100' : 'bg-red-100'
                        }`}>
                          {check.status === 'compliant' ? 
                            <CheckCircle className="w-5 h-5 text-green-600" /> :
                            <AlertTriangle className={`w-5 h-5 ${
                              check.status === 'partial' ? 'text-yellow-600' : 'text-red-600'
                            }`} />
                          }
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center space-x-3 mb-2">
                            <h3 className="font-semibold text-lg">{check.framework}</h3>
                            <Badge className={getStatusColor(check.status)}>
                              {check.status.replace('_', ' ').toUpperCase()}
                            </Badge>
                            <Badge variant="outline">{check.requirement}</Badge>
                          </div>
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm mb-3">
                            <div>
                              <span className="text-gray-600">Score:</span>
                              <div className="text-xl font-bold text-blue-600">{check.score}%</div>
                            </div>
                            <div>
                              <span className="text-gray-600">Last Checked:</span>
                              <div className="font-medium">{new Date(check.lastChecked).toLocaleDateString()}</div>
                            </div>
                            <div>
                              <span className="text-gray-600">Next Review:</span>
                              <div className="font-medium">{new Date(check.nextReview).toLocaleDateString()}</div>
                            </div>
                          </div>
                          <div className="space-y-2">
                            <div className="flex justify-between text-sm">
                              <span>Compliance Score</span>
                              <span>{check.score}%</span>
                            </div>
                            <Progress value={check.score} className="h-3" />
                          </div>
                          {check.findings.length > 0 && (
                            <div className="mt-4 bg-yellow-50 border border-yellow-200 rounded-lg p-3">
                              <h4 className="font-medium text-yellow-800 mb-2">Findings:</h4>
                              <ul className="list-disc list-inside space-y-1">
                                {check.findings.map((finding, index) => (
                                  <li key={index} className="text-yellow-700 text-sm">{finding}</li>
                                ))}
                              </ul>
                            </div>
                          )}
                        </div>
                      </div>
                      <div className="flex space-x-2">
                        <Button variant="outline" size="sm">
                          <Eye className="w-4 h-4 mr-1" />
                          Details
                        </Button>
                        <Button variant="outline" size="sm">
                          <Download className="w-4 h-4 mr-1" />
                          Report
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default SecurityMonitoring;