import React, { useState, useEffect } from 'react';
import { 
  FileText, Shield, Scale, Clock, AlertTriangle, CheckCircle, 
  XCircle, Eye, Download, Upload, Search, Filter, Plus,
  Calendar, User, Building, Flag, Gavel, BookOpen
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

interface LegalDocument {
  id: string;
  title: string;
  type: 'contract' | 'policy' | 'agreement' | 'compliance_report' | 'legal_opinion';
  status: 'draft' | 'review' | 'approved' | 'signed' | 'expired' | 'rejected';
  author: string;
  lastModified: string;
  expirationDate?: string;
  parties?: string[];
  compliance: {
    level: 'compliant' | 'non_compliant' | 'partial' | 'under_review';
    framework: string[];
    lastAudit?: string;
  };
  tags: string[];
  priority: 'high' | 'medium' | 'low';
  metadata?: {
    jurisdiction?: string;
    documentVersion?: string;
    wordCount?: number;
    reviewCount?: number;
  };
}

interface ComplianceCheck {
  id: string;
  framework: string;
  regulation: string;
  status: 'pass' | 'fail' | 'warning' | 'pending';
  lastChecked: string;
  nextDue: string;
  score: number;
  issues: string[];
  owner: string;
}

interface LegalAlert {
  id: string;
  type: 'deadline' | 'regulatory_change' | 'breach' | 'renewal' | 'audit';
  severity: 'critical' | 'high' | 'medium' | 'low';
  title: string;
  description: string;
  dueDate?: string;
  assignedTo: string;
  status: 'open' | 'in_progress' | 'resolved' | 'dismissed';
  createdAt: string;
}

const LegalComplianceCenter: React.FC = () => {
  const [documents, setDocuments] = useState<LegalDocument[]>([]);
  const [complianceChecks, setComplianceChecks] = useState<ComplianceCheck[]>([]);
  const [alerts, setAlerts] = useState<LegalAlert[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedTab, setSelectedTab] = useState('documents');
  const [statusFilter, setStatusFilter] = useState('all');

  useEffect(() => {
    const mockDocuments: LegalDocument[] = [
      {
        id: '1',
        title: 'Master Service Agreement v2.1',
        type: 'contract',
        status: 'approved',
        author: 'Legal Team',
        lastModified: '2025-11-01T14:30:00Z',
        expirationDate: '2026-11-01T00:00:00Z',
        parties: ['Company Inc', 'Tech Solutions LLC'],
        compliance: {
          level: 'compliant',
          framework: ['GDPR', 'SOX', 'ISO27001'],
          lastAudit: '2025-10-15T00:00:00Z'
        },
        tags: ['MSA', 'services', 'master'],
        priority: 'high',
        metadata: {
          jurisdiction: 'Delaware, USA',
          documentVersion: '2.1',
          wordCount: 4523,
          reviewCount: 3
        }
      },
      {
        id: '2',
        title: 'Data Processing Agreement',
        type: 'agreement',
        status: 'review',
        author: 'Privacy Team',
        lastModified: '2025-10-30T16:45:00Z',
        compliance: {
          level: 'partial',
          framework: ['GDPR', 'CCPA'],
          lastAudit: '2025-10-20T00:00:00Z'
        },
        tags: ['privacy', 'data', 'processing'],
        priority: 'medium',
        metadata: {
          jurisdiction: 'EU',
          documentVersion: '1.3',
          wordCount: 2147,
          reviewCount: 2
        }
      },
      {
        id: '3',
        title: 'Terms of Service Update',
        type: 'policy',
        status: 'draft',
        author: 'Legal Team',
        lastModified: '2025-11-02T09:15:00Z',
        compliance: {
          level: 'under_review',
          framework: ['GDPR', 'CCPA', 'COPPA'],
          lastAudit: '2025-09-30T00:00:00Z'
        },
        tags: ['terms', 'service', 'user_agreement'],
        priority: 'high',
        metadata: {
          jurisdiction: 'Global',
          documentVersion: '3.0',
          wordCount: 3256,
          reviewCount: 1
        }
      }
    ];

    const mockComplianceChecks: ComplianceCheck[] = [
      {
        id: '1',
        framework: 'GDPR',
        regulation: 'Article 32 - Security of Processing',
        status: 'pass',
        lastChecked: '2025-11-01T00:00:00Z',
        nextDue: '2026-02-01T00:00:00Z',
        score: 95,
        issues: [],
        owner: 'Privacy Officer'
      },
      {
        id: '2',
        framework: 'SOX',
        regulation: 'Section 404 - Internal Controls',
        status: 'warning',
        lastChecked: '2025-10-28T00:00:00Z',
        nextDue: '2025-12-31T00:00:00Z',
        score: 78,
        issues: ['Documentation gaps in control testing', 'Reviewer signatures missing'],
        owner: 'Compliance Manager'
      },
      {
        id: '3',
        framework: 'ISO27001',
        regulation: 'A.12.6.1 - Management of Technical Vulnerabilities',
        status: 'fail',
        lastChecked: '2025-10-25T00:00:00Z',
        nextDue: '2025-11-25T00:00:00Z',
        score: 65,
        issues: ['Patch management process incomplete', 'Vulnerability assessment overdue'],
        owner: 'Security Team'
      }
    ];

    const mockAlerts: LegalAlert[] = [
      {
        id: '1',
        type: 'deadline',
        severity: 'high',
        title: 'GDPR Audit Due',
        description: 'Annual GDPR compliance audit is due in 30 days',
        dueDate: '2025-12-03T00:00:00Z',
        assignedTo: 'Privacy Officer',
        status: 'open',
        createdAt: '2025-11-03T08:00:00Z'
      },
      {
        id: '2',
        type: 'regulatory_change',
        severity: 'medium',
        title: 'New Privacy Regulations',
        description: 'EU AI Act requirements may affect our data processing activities',
        assignedTo: 'Legal Team',
        status: 'in_progress',
        createdAt: '2025-11-02T15:30:00Z'
      },
      {
        id: '3',
        type: 'breach',
        severity: 'critical',
        title: 'SOX Compliance Gap',
        description: 'Internal control testing revealed significant gaps in financial reporting',
        dueDate: '2025-11-10T00:00:00Z',
        assignedTo: 'CFO',
        status: 'open',
        createdAt: '2025-11-03T10:15:00Z'
      }
    ];

    setDocuments(mockDocuments);
    setComplianceChecks(mockComplianceChecks);
    setAlerts(mockAlerts);
  }, []);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'approved': case 'compliant': case 'pass': case 'signed':
        return 'bg-green-100 text-green-800';
      case 'review': case 'under_review': case 'pending': case 'in_progress':
        return 'bg-yellow-100 text-yellow-800';
      case 'draft': case 'partial': case 'warning':
        return 'bg-blue-100 text-blue-800';
      case 'rejected': case 'fail': case 'expired': case 'non_compliant':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical': return 'bg-red-100 text-red-800';
      case 'high': return 'bg-orange-100 text-orange-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      case 'low': return 'bg-blue-100 text-blue-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getDocumentIcon = (type: string) => {
    switch (type) {
      case 'contract': return <FileText className="w-5 h-5 text-blue-600" />;
      case 'policy': return <Shield className="w-5 h-5 text-green-600" />;
      case 'agreement': return <Scale className="w-5 h-5 text-purple-600" />;
      case 'compliance_report': return <CheckCircle className="w-5 h-5 text-orange-600" />;
      case 'legal_opinion': return <Gavel className="w-5 h-5 text-red-600" />;
      default: return <FileText className="w-5 h-5 text-gray-600" />;
    }
  };

  const filteredDocuments = documents.filter(doc => {
    const matchesSearch = doc.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         doc.author.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         doc.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesStatus = statusFilter === 'all' || doc.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const complianceScore = complianceChecks.length > 0 
    ? Math.round(complianceChecks.reduce((sum, check) => sum + check.score, 0) / complianceChecks.length)
    : 0;

  const urgentAlerts = alerts.filter(alert => 
    alert.severity === 'critical' && alert.status === 'open'
  ).length;

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Legal & Compliance Center</h1>
            <p className="text-gray-600 mt-2">Document management and regulatory compliance tracking</p>
          </div>
          <div className="flex items-center space-x-4">
            <Button>
              <Plus className="w-4 h-4 mr-2" />
              New Document
            </Button>
            <Button variant="outline">
              <Upload className="w-4 h-4 mr-2" />
              Upload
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
                <p className="text-sm font-medium text-gray-600">Total Documents</p>
                <p className="text-2xl font-bold text-blue-600">{documents.length}</p>
              </div>
              <div className="p-3 rounded-full bg-blue-100">
                <FileText className="w-6 h-6 text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Compliance Score</p>
                <p className="text-2xl font-bold text-green-600">{complianceScore}%</p>
              </div>
              <div className="p-3 rounded-full bg-green-100">
                <Shield className="w-6 h-6 text-green-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Active Alerts</p>
                <p className="text-2xl font-bold text-yellow-600">{alerts.length}</p>
              </div>
              <div className="p-3 rounded-full bg-yellow-100">
                <AlertTriangle className="w-6 h-6 text-yellow-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Urgent Items</p>
                <p className="text-2xl font-bold text-red-600">{urgentAlerts}</p>
              </div>
              <div className="p-3 rounded-full bg-red-100">
                <Clock className="w-6 h-6 text-red-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs value={selectedTab} onValueChange={setSelectedTab} className="space-y-6">
        <TabsList>
          <TabsTrigger value="documents">Documents</TabsTrigger>
          <TabsTrigger value="compliance">Compliance</TabsTrigger>
          <TabsTrigger value="alerts">Alerts</TabsTrigger>
          <TabsTrigger value="templates">Templates</TabsTrigger>
        </TabsList>

        <TabsContent value="documents" className="space-y-6">
          {/* Search and Filters */}
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center space-x-4">
                <div className="flex-1">
                  <div className="relative">
                    <Search className="w-4 h-4 absolute left-3 top-3 text-gray-400" />
                    <input
                      type="text"
                      placeholder="Search documents, authors, or tags..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg"
                    />
                  </div>
                </div>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="border border-gray-300 rounded-lg px-3 py-2"
                >
                  <option value="all">All Status</option>
                  <option value="draft">Draft</option>
                  <option value="review">Under Review</option>
                  <option value="approved">Approved</option>
                  <option value="signed">Signed</option>
                  <option value="expired">Expired</option>
                </select>
                <Button variant="outline" className="flex items-center">
                  <Filter className="w-4 h-4 mr-2" />
                  More Filters
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Documents List */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {filteredDocuments.map((doc) => (
              <Card key={doc.id} className="hover:shadow-lg transition-shadow">
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div className="flex items-start space-x-3">
                      <div className="p-2 bg-gray-100 rounded-lg">
                        {getDocumentIcon(doc.type)}
                      </div>
                      <div className="flex-1">
                        <CardTitle className="text-lg">{doc.title}</CardTitle>
                        <div className="flex items-center space-x-2 mt-1">
                          <Badge className={getStatusColor(doc.status)}>
                            {doc.status.replace('_', ' ').toUpperCase()}
                          </Badge>
                          <Badge variant="outline" className="text-xs">
                            {doc.type.replace('_', ' ').toUpperCase()}
                          </Badge>
                          <Badge className={
                            doc.priority === 'high' ? 'bg-red-100 text-red-800' :
                            doc.priority === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                            'bg-blue-100 text-blue-800'
                          }>
                            {doc.priority.toUpperCase()}
                          </Badge>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <span className="text-gray-600">Author:</span>
                        <span className="ml-2 font-medium">{doc.author}</span>
                      </div>
                      <div>
                        <span className="text-gray-600">Version:</span>
                        <span className="ml-2 font-medium">{doc.metadata?.documentVersion}</span>
                      </div>
                      <div>
                        <span className="text-gray-600">Modified:</span>
                        <span className="ml-2 font-medium">
                          {new Date(doc.lastModified).toLocaleDateString()}
                        </span>
                      </div>
                      <div>
                        <span className="text-gray-600">Words:</span>
                        <span className="ml-2 font-medium">{doc.metadata?.wordCount?.toLocaleString()}</span>
                      </div>
                    </div>

                    <div>
                      <div className="text-sm text-gray-600 mb-2">Compliance Frameworks:</div>
                      <div className="flex flex-wrap gap-1">
                        {doc.compliance.framework.map((framework, index) => (
                          <Badge key={index} variant="outline" className="text-xs">
                            {framework}
                          </Badge>
                        ))}
                      </div>
                    </div>

                    <div>
                      <div className="text-sm text-gray-600 mb-2">Tags:</div>
                      <div className="flex flex-wrap gap-1">
                        {doc.tags.map((tag, index) => (
                          <span key={index} className="bg-gray-100 text-gray-700 px-2 py-1 rounded text-xs">
                            #{tag}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="flex justify-between items-center pt-4 border-t">
                      <div className="flex space-x-2">
                        <Button variant="outline" size="sm">
                          <Eye className="w-4 h-4 mr-1" />
                          View
                        </Button>
                        <Button variant="outline" size="sm">
                          <Download className="w-4 h-4 mr-1" />
                          Download
                        </Button>
                      </div>
                      <div className="text-xs text-gray-500">
                        Reviews: {doc.metadata?.reviewCount}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="compliance" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Shield className="w-5 h-5 mr-2" />
                Compliance Framework Status
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {complianceChecks.map((check) => (
                  <div key={check.id} className="border rounded-lg p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-start space-x-4">
                        <div className={`p-2 rounded-full ${
                          check.status === 'pass' ? 'bg-green-100' :
                          check.status === 'warning' ? 'bg-yellow-100' :
                          check.status === 'fail' ? 'bg-red-100' : 'bg-gray-100'
                        }`}>
                          {check.status === 'pass' ? 
                            <CheckCircle className="w-5 h-5 text-green-600" /> :
                            check.status === 'warning' ?
                            <AlertTriangle className="w-5 h-5 text-yellow-600" /> :
                            <XCircle className="w-5 h-5 text-red-600" />
                          }
                        </div>
                        <div>
                          <h3 className="font-semibold text-lg">{check.framework}</h3>
                          <p className="text-gray-600">{check.regulation}</p>
                          <div className="flex items-center space-x-4 mt-2 text-sm text-gray-500">
                            <span>Owner: {check.owner}</span>
                            <span>•</span>
                            <span>Score: {check.score}%</span>
                            <span>•</span>
                            <span>Next due: {new Date(check.nextDue).toLocaleDateString()}</span>
                          </div>
                        </div>
                      </div>
                      <Badge className={getStatusColor(check.status)}>
                        {check.status.toUpperCase()}
                      </Badge>
                    </div>
                    
                    {check.issues.length > 0 && (
                      <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                        <h4 className="font-medium text-red-800 mb-2">Issues Found:</h4>
                        <ul className="list-disc list-inside space-y-1">
                          {check.issues.map((issue, index) => (
                            <li key={index} className="text-red-700 text-sm">{issue}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="alerts" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <AlertTriangle className="w-5 h-5 mr-2" />
                Legal & Compliance Alerts
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {alerts.map((alert) => (
                  <div key={alert.id} className="border rounded-lg p-6">
                    <div className="flex items-start justify-between">
                      <div className="flex items-start space-x-4">
                        <div className={`p-2 rounded-full ${
                          alert.severity === 'critical' ? 'bg-red-100' :
                          alert.severity === 'high' ? 'bg-orange-100' :
                          alert.severity === 'medium' ? 'bg-yellow-100' : 'bg-blue-100'
                        }`}>
                          <AlertTriangle className={`w-5 h-5 ${
                            alert.severity === 'critical' ? 'text-red-600' :
                            alert.severity === 'high' ? 'text-orange-600' :
                            alert.severity === 'medium' ? 'text-yellow-600' : 'text-blue-600'
                          }`} />
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center space-x-2 mb-2">
                            <h3 className="font-semibold text-lg">{alert.title}</h3>
                            <Badge className={getSeverityColor(alert.severity)}>
                              {alert.severity.toUpperCase()}
                            </Badge>
                            <Badge variant="outline">{alert.type.replace('_', ' ')}</Badge>
                          </div>
                          <p className="text-gray-700 mb-2">{alert.description}</p>
                          <div className="flex items-center space-x-4 text-sm text-gray-600">
                            <span>Assigned to: {alert.assignedTo}</span>
                            <span>•</span>
                            <span>{new Date(alert.createdAt).toLocaleString()}</span>
                            {alert.dueDate && (
                              <>
                                <span>•</span>
                                <span className={alert.severity === 'critical' ? 'text-red-600 font-medium' : ''}>
                                  Due: {new Date(alert.dueDate).toLocaleDateString()}
                                </span>
                              </>
                            )}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Badge variant={alert.status === 'open' ? 'destructive' : 'default'}>
                          {alert.status.replace('_', ' ').toUpperCase()}
                        </Badge>
                        <Button size="sm" variant="outline">View</Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="templates" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              'Master Service Agreement',
              'Non-Disclosure Agreement',
              'Employment Contract',
              'Privacy Policy',
              'Terms of Service',
              'Data Processing Agreement'
            ].map((template, index) => (
              <Card key={index} className="hover:shadow-lg transition-shadow cursor-pointer">
                <CardContent className="p-6">
                  <div className="flex items-start space-x-3">
                    <div className="p-2 bg-blue-100 rounded-lg">
                      <BookOpen className="w-5 h-5 text-blue-600" />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-semibold">{template}</h3>
                      <p className="text-gray-600 text-sm mt-1">
                        Standard legal template with customizable clauses
                      </p>
                      <div className="flex items-center space-x-2 mt-4">
                        <Button size="sm" variant="outline" className="flex-1">
                          Preview
                        </Button>
                        <Button size="sm" className="flex-1">
                          Use Template
                        </Button>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default LegalComplianceCenter;