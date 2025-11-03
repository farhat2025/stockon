import React, { useState, useEffect } from 'react';
import { 
  Shield, User, FileText, CheckCircle, XCircle, AlertTriangle, 
  Clock, Upload, Eye, Download, Filter, Search, MoreVertical,
  IdCard, Camera, Phone, Mail, MapPin, CreditCard
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

interface KYCApplication {
  id: string;
  userId: string;
  userName: string;
  email: string;
  status: 'pending' | 'approved' | 'rejected' | 'under_review';
  submissionDate: string;
  verificationLevel: 'basic' | 'intermediate' | 'advanced';
  documents: {
    governmentId: boolean;
    proofOfAddress: boolean;
    bankStatement: boolean;
    selfie: boolean;
  };
  riskScore: number;
  notes?: string;
}

interface ComplianceAlert {
  id: string;
  type: 'high_risk' | 'aml_flag' | 'duplicate' | 'expired_document';
  severity: 'low' | 'medium' | 'high';
  userName: string;
  description: string;
  timestamp: string;
  status: 'open' | 'resolved' | 'dismissed';
}

interface VerificationStats {
  totalApplications: number;
  pendingReview: number;
  approved: number;
  rejected: number;
  averageProcessingTime: number; // in hours
  complianceScore: number; // percentage
}

const KYCCompliancePanel: React.FC = () => {
  const [applications, setApplications] = useState<KYCApplication[]>([]);
  const [alerts, setAlerts] = useState<ComplianceAlert[]>([]);
  const [stats, setStats] = useState<VerificationStats | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [selectedApp, setSelectedApp] = useState<KYCApplication | null>(null);

  useEffect(() => {
    const mockApplications: KYCApplication[] = [
      {
        id: '1',
        userId: 'user_123',
        userName: 'John Doe',
        email: 'john.doe@email.com',
        status: 'pending',
        submissionDate: '2025-11-02T14:30:00Z',
        verificationLevel: 'advanced',
        documents: {
          governmentId: true,
          proofOfAddress: true,
          bankStatement: true,
          selfie: true
        },
        riskScore: 25,
        notes: 'Customer appears to be a high-net-worth individual based on income verification'
      },
      {
        id: '2',
        userId: 'user_456',
        userName: 'Sarah Johnson',
        email: 'sarah.j@email.com',
        status: 'under_review',
        submissionDate: '2025-11-01T09:15:00Z',
        verificationLevel: 'intermediate',
        documents: {
          governmentId: true,
          proofOfAddress: true,
          bankStatement: false,
          selfie: true
        },
        riskScore: 15,
        notes: 'Missing bank statement, follow up required'
      },
      {
        id: '3',
        userId: 'user_789',
        userName: 'Michael Chen',
        email: 'm.chen@email.com',
        status: 'approved',
        submissionDate: '2025-10-30T16:45:00Z',
        verificationLevel: 'basic',
        documents: {
          governmentId: true,
          proofOfAddress: true,
          bankStatement: false,
          selfie: true
        },
        riskScore: 5,
        notes: 'Standard verification completed successfully'
      }
    ];

    const mockAlerts: ComplianceAlert[] = [
      {
        id: '1',
        type: 'high_risk',
        severity: 'high',
        userName: 'John Doe',
        description: 'Transaction pattern indicates potential money laundering activity',
        timestamp: '2025-11-03T08:15:00Z',
        status: 'open'
      },
      {
        id: '2',
        type: 'aml_flag',
        severity: 'medium',
        userName: 'Sarah Johnson',
        description: 'Multiple large transactions above threshold within 24 hours',
        timestamp: '2025-11-02T20:30:00Z',
        status: 'open'
      },
      {
        id: '3',
        type: 'expired_document',
        severity: 'low',
        userName: 'Michael Chen',
        description: 'Government ID expires in 30 days',
        timestamp: '2025-11-01T12:00:00Z',
        status: 'resolved'
      }
    ];

    const mockStats: VerificationStats = {
      totalApplications: 1247,
      pendingReview: 23,
      approved: 1156,
      rejected: 68,
      averageProcessingTime: 4.2,
      complianceScore: 94.2
    };

    setApplications(mockApplications);
    setAlerts(mockAlerts);
    setStats(mockStats);
  }, []);

  const filteredApplications = applications.filter(app => {
    const matchesSearch = app.userName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         app.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || app.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'approved': return 'bg-green-100 text-green-800';
      case 'rejected': return 'bg-red-100 text-red-800';
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'under_review': return 'bg-blue-100 text-blue-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getRiskColor = (score: number) => {
    if (score < 15) return 'text-green-600';
    if (score < 30) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'high': return 'bg-red-100 text-red-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      case 'low': return 'bg-blue-100 text-blue-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">KYC & Compliance Panel</h1>
        <p className="text-gray-600 mt-2">Identity verification and anti-money laundering compliance</p>
      </div>

      {/* Stats Overview */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Total Applications</p>
                  <p className="text-2xl font-bold text-blue-600">{stats.totalApplications.toLocaleString()}</p>
                </div>
                <div className="p-3 rounded-full bg-blue-100">
                  <User className="w-6 h-6 text-blue-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Pending Review</p>
                  <p className="text-2xl font-bold text-yellow-600">{stats.pendingReview}</p>
                </div>
                <div className="p-3 rounded-full bg-yellow-100">
                  <Clock className="w-6 h-6 text-yellow-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Approved Rate</p>
                  <p className="text-2xl font-bold text-green-600">
                    {((stats.approved / stats.totalApplications) * 100).toFixed(1)}%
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
                  <p className="text-sm font-medium text-gray-600">Compliance Score</p>
                  <p className="text-2xl font-bold text-purple-600">{stats.complianceScore}%</p>
                </div>
                <div className="p-3 rounded-full bg-purple-100">
                  <Shield className="w-6 h-6 text-purple-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      <Tabs defaultValue="applications" className="space-y-6">
        <TabsList>
          <TabsTrigger value="applications">Applications</TabsTrigger>
          <TabsTrigger value="alerts">Compliance Alerts</TabsTrigger>
          <TabsTrigger value="reports">Reports</TabsTrigger>
        </TabsList>

        <TabsContent value="applications" className="space-y-6">
          {/* Search and Filters */}
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center space-x-4">
                <div className="flex-1">
                  <div className="relative">
                    <Search className="w-4 h-4 absolute left-3 top-3 text-gray-400" />
                    <input
                      type="text"
                      placeholder="Search by name or email..."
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
                  <option value="pending">Pending</option>
                  <option value="under_review">Under Review</option>
                  <option value="approved">Approved</option>
                  <option value="rejected">Rejected</option>
                </select>
                <Button variant="outline" className="flex items-center">
                  <Filter className="w-4 h-4 mr-2" />
                  More Filters
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Applications List */}
          <Card>
            <CardHeader>
              <CardTitle>Pending Applications</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {filteredApplications.map((app) => (
                  <div key={app.id} className="border rounded-lg p-6 hover:bg-gray-50">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4">
                        <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                          <User className="w-6 h-6 text-blue-600" />
                        </div>
                        <div>
                          <h3 className="font-semibold text-lg">{app.userName}</h3>
                          <p className="text-gray-600">{app.email}</p>
                          <div className="flex items-center space-x-4 mt-1">
                            <Badge className={getStatusColor(app.status)}>
                              {app.status.replace('_', ' ').toUpperCase()}
                            </Badge>
                            <Badge variant="outline">{app.verificationLevel.toUpperCase()}</Badge>
                            <span className={`text-sm font-medium ${getRiskColor(app.riskScore)}`}>
                              Risk Score: {app.riskScore}
                            </span>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setSelectedApp(app)}
                        >
                          <Eye className="w-4 h-4 mr-1" />
                          Review
                        </Button>
                        <Button size="sm">
                          <MoreVertical className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                    
                    <div className="mt-4 grid grid-cols-4 gap-4">
                      <div className="text-center">
                        <div className={`w-8 h-8 rounded-full mx-auto flex items-center justify-center ${
                          app.documents.governmentId ? 'bg-green-100' : 'bg-red-100'
                        }`}>
                          {app.documents.governmentId ? 
                            <CheckCircle className="w-4 h-4 text-green-600" /> :
                            <XCircle className="w-4 h-4 text-red-600" />
                          }
                        </div>
                        <p className="text-xs mt-1">Government ID</p>
                      </div>
                      <div className="text-center">
                        <div className={`w-8 h-8 rounded-full mx-auto flex items-center justify-center ${
                          app.documents.proofOfAddress ? 'bg-green-100' : 'bg-red-100'
                        }`}>
                          {app.documents.proofOfAddress ? 
                            <CheckCircle className="w-4 h-4 text-green-600" /> :
                            <XCircle className="w-4 h-4 text-red-600" />
                          }
                        </div>
                        <p className="text-xs mt-1">Proof of Address</p>
                      </div>
                      <div className="text-center">
                        <div className={`w-8 h-8 rounded-full mx-auto flex items-center justify-center ${
                          app.documents.bankStatement ? 'bg-green-100' : 'bg-red-100'
                        }`}>
                          {app.documents.bankStatement ? 
                            <CheckCircle className="w-4 h-4 text-green-600" /> :
                            <XCircle className="w-4 h-4 text-red-600" />
                          }
                        </div>
                        <p className="text-xs mt-1">Bank Statement</p>
                      </div>
                      <div className="text-center">
                        <div className={`w-8 h-8 rounded-full mx-auto flex items-center justify-center ${
                          app.documents.selfie ? 'bg-green-100' : 'bg-red-100'
                        }`}>
                          {app.documents.selfie ? 
                            <CheckCircle className="w-4 h-4 text-green-600" /> :
                            <XCircle className="w-4 h-4 text-red-600" />
                          }
                        </div>
                        <p className="text-xs mt-1">Selfie</p>
                      </div>
                    </div>

                    <div className="mt-4 flex items-center justify-between text-sm text-gray-600">
                      <span>Submitted: {new Date(app.submissionDate).toLocaleDateString()}</span>
                      {app.notes && <span className="italic">{app.notes}</span>}
                    </div>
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
                Compliance Alerts
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {alerts.map((alert) => (
                  <div key={alert.id} className="border rounded-lg p-6">
                    <div className="flex items-start justify-between">
                      <div className="flex items-start space-x-4">
                        <div className={`p-2 rounded-full ${
                          alert.severity === 'high' ? 'bg-red-100' :
                          alert.severity === 'medium' ? 'bg-yellow-100' : 'bg-blue-100'
                        }`}>
                          <AlertTriangle className={`w-5 h-5 ${
                            alert.severity === 'high' ? 'text-red-600' :
                            alert.severity === 'medium' ? 'text-yellow-600' : 'text-blue-600'
                          }`} />
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center space-x-2 mb-2">
                            <h3 className="font-semibold">{alert.userName}</h3>
                            <Badge className={getSeverityColor(alert.severity)}>
                              {alert.severity.toUpperCase()}
                            </Badge>
                            <Badge variant="outline">{alert.type.replace('_', ' ')}</Badge>
                          </div>
                          <p className="text-gray-700 mb-2">{alert.description}</p>
                          <p className="text-sm text-gray-600">
                            {new Date(alert.timestamp).toLocaleString()}
                          </p>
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

        <TabsContent value="reports" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Verification Trends</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span>Average Processing Time</span>
                    <span className="font-semibold">{stats?.averageProcessingTime} hours</span>
                  </div>
                  <Progress value={75} className="h-2" />
                  
                  <div className="flex justify-between items-center">
                    <span>Document Accuracy</span>
                    <span className="font-semibold">96.3%</span>
                  </div>
                  <Progress value={96.3} className="h-2" />
                  
                  <div className="flex justify-between items-center">
                    <span>Compliance Adherence</span>
                    <span className="font-semibold">{stats?.complianceScore}%</span>
                  </div>
                  <Progress value={stats?.complianceScore || 0} className="h-2" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Recent Activity</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center space-x-3">
                    <CheckCircle className="w-5 h-5 text-green-600" />
                    <div>
                      <p className="font-medium">Application approved</p>
                      <p className="text-sm text-gray-600">Michael Chen - 5 minutes ago</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3">
                    <AlertTriangle className="w-5 h-5 text-yellow-600" />
                    <div>
                      <p className="font-medium">High risk alert triggered</p>
                      <p className="text-sm text-gray-600">John Doe - 15 minutes ago</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3">
                    <Clock className="w-5 h-5 text-blue-600" />
                    <div>
                      <p className="font-medium">New application submitted</p>
                      <p className="text-sm text-gray-600">Lisa Wang - 1 hour ago</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>

      {/* Review Modal */}
      {selectedApp && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold">Review Application</h3>
              <Button
                variant="outline"
                onClick={() => setSelectedApp(null)}
              >
                ✕
              </Button>
            </div>
            
            <div className="space-y-6">
              <div>
                <h4 className="font-semibold mb-3">Applicant Information</h4>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm text-gray-600">Name</label>
                    <p className="font-medium">{selectedApp.userName}</p>
                  </div>
                  <div>
                    <label className="text-sm text-gray-600">Email</label>
                    <p className="font-medium">{selectedApp.email}</p>
                  </div>
                  <div>
                    <label className="text-sm text-gray-600">Verification Level</label>
                    <p className="font-medium capitalize">{selectedApp.verificationLevel}</p>
                  </div>
                  <div>
                    <label className="text-sm text-gray-600">Risk Score</label>
                    <p className={`font-medium ${getRiskColor(selectedApp.riskScore)}`}>
                      {selectedApp.riskScore}
                    </p>
                  </div>
                </div>
              </div>

              <div>
                <h4 className="font-semibold mb-3">Documents</h4>
                <div className="grid grid-cols-2 gap-4">
                  {Object.entries(selectedApp.documents).map(([doc, hasDoc]) => (
                    <div key={doc} className="flex items-center space-x-2">
                      {hasDoc ? 
                        <CheckCircle className="w-5 h-5 text-green-600" /> :
                        <XCircle className="w-5 h-5 text-red-600" />
                      }
                      <span className="capitalize">{doc.replace(/([A-Z])/g, ' $1').trim()}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h4 className="font-semibold mb-3">Review Notes</h4>
                <textarea
                  className="w-full border border-gray-300 rounded-lg p-3"
                  rows={3}
                  placeholder="Add review notes..."
                  defaultValue={selectedApp.notes}
                />
              </div>

              <div className="flex space-x-4">
                <Button className="flex-1 bg-green-600 hover:bg-green-700">
                  <CheckCircle className="w-4 h-4 mr-2" />
                  Approve
                </Button>
                <Button variant="destructive" className="flex-1">
                  <XCircle className="w-4 h-4 mr-2" />
                  Reject
                </Button>
                <Button variant="outline" className="flex-1">
                  Request More Info
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default KYCCompliancePanel;