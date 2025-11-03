import React, { useState, useEffect } from 'react';
import { 
  User, Building, Mail, Phone, MapPin, Globe, Upload, CheckCircle, 
  XCircle, Clock, AlertTriangle, FileText, Users, Target,
  ArrowRight, ArrowLeft, Save, Send, Plus, Edit
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

interface OnboardingStep {
  id: number;
  title: string;
  description: string;
  status: 'completed' | 'current' | 'pending' | 'error';
  completedAt?: string;
  estimatedTime: string;
}

interface ProjectInfo {
  name: string;
  description: string;
  category: string;
  website: string;
  whitepaper: string;
  socialLinks: {
    twitter?: string;
    github?: string;
    discord?: string;
    telegram?: string;
  };
}

interface TeamMember {
  id: string;
  name: string;
  role: string;
  email: string;
  linkedin?: string;
  github?: string;
  avatar?: string;
  verified: boolean;
}

interface KYCStatus {
  status: 'not_started' | 'in_progress' | 'completed' | 'rejected';
  documentsSubmitted: number;
  totalDocuments: number;
  lastUpdated: string;
  issues?: string[];
}

interface TokenomicsInfo {
  tokenName: string;
  tokenSymbol: string;
  totalSupply: number;
  initialPrice: number;
  tokenDistribution: string;
  vestingSchedule: string;
  utility: string;
}

interface ComplianceStatus {
  sec: 'pending' | 'approved' | 'rejected';
  aml: 'pending' | 'approved' | 'rejected';
  gdpr: 'pending' | 'approved' | 'rejected';
  legalReview: 'pending' | 'in_progress' | 'completed';
  auditStatus: 'not_started' | 'scheduled' | 'completed';
}

const ProjectOnboardingFlow: React.FC = () => {
  const [currentStep, setCurrentStep] = useState(1);
  const [onboardingSteps, setOnboardingSteps] = useState<OnboardingStep[]>([]);
  const [projectInfo, setProjectInfo] = useState<ProjectInfo | null>(null);
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([]);
  const [kycStatus, setKycStatus] = useState<KYCStatus | null>(null);
  const [tokenomicsInfo, setTokenomicsInfo] = useState<TokenomicsInfo | null>(null);
  const [complianceStatus, setComplianceStatus] = useState<ComplianceStatus | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const steps: OnboardingStep[] = [
      {
        id: 1,
        title: 'Project Information',
        description: 'Basic project details and description',
        status: 'completed',
        completedAt: '2025-11-01T10:30:00Z',
        estimatedTime: '10 min'
      },
      {
        id: 2,
        title: 'Team Setup',
        description: 'Add team members and verify identities',
        status: 'completed',
        completedAt: '2025-11-01T14:20:00Z',
        estimatedTime: '15 min'
      },
      {
        id: 3,
        title: 'KYC Verification',
        description: 'Complete identity verification process',
        status: 'current',
        estimatedTime: '20 min'
      },
      {
        id: 4,
        title: 'Tokenomics',
        description: 'Design token economics and distribution',
        status: 'pending',
        estimatedTime: '30 min'
      },
      {
        id: 5,
        title: 'Legal & Compliance',
        description: 'Legal review and compliance checks',
        status: 'pending',
        estimatedTime: '45 min'
      },
      {
        id: 6,
        title: 'Final Review',
        description: 'Review and submit application',
        status: 'pending',
        estimatedTime: '15 min'
      }
    ];

    const mockProjectInfo: ProjectInfo = {
      name: 'EcoChain - Sustainable DeFi Platform',
      description: 'A revolutionary DeFi platform focused on sustainable and environmentally conscious financial products.',
      category: 'DeFi',
      website: 'https://ecochain.finance',
      whitepaper: 'ecochain_whitepaper_v2.pdf',
      socialLinks: {
        twitter: 'https://twitter.com/ecochain',
        github: 'https://github.com/ecochain',
        discord: 'https://discord.gg/ecochain',
        telegram: 'https://t.me/ecochain'
      }
    };

    const mockTeamMembers: TeamMember[] = [
      {
        id: '1',
        name: 'Sarah Chen',
        role: 'CEO & Founder',
        email: 'sarah@ecochain.finance',
        linkedin: 'https://linkedin.com/in/sarahchen',
        verified: true
      },
      {
        id: '2',
        name: 'Marcus Rodriguez',
        role: 'CTO',
        email: 'marcus@ecochain.finance',
        github: 'https://github.com/marcusrodriguez',
        verified: true
      },
      {
        id: '3',
        name: 'Dr. Emily Watson',
        role: 'Head of Research',
        email: 'emily@ecochain.finance',
        linkedin: 'https://linkedin.com/in/emilywatson',
        verified: false
      }
    ];

    const mockKycStatus: KYCStatus = {
      status: 'in_progress',
      documentsSubmitted: 3,
      totalDocuments: 5,
      lastUpdated: '2025-11-02T16:30:00Z',
      issues: ['Bank statement needs to be updated with recent date']
    };

    const mockTokenomicsInfo: TokenomicsInfo = {
      tokenName: 'EcoCoin',
      tokenSymbol: 'ECO',
      totalSupply: 1000000000,
      initialPrice: 0.05,
      tokenDistribution: 'Public Sale: 30%, Team: 20%, Ecosystem: 25%, Treasury: 25%',
      vestingSchedule: 'Team tokens vest over 4 years with 1 year cliff',
      utility: 'Governance, staking rewards, transaction fee reduction'
    };

    const mockComplianceStatus: ComplianceStatus = {
      sec: 'pending',
      aml: 'approved',
      gdpr: 'completed',
      legalReview: 'in_progress',
      auditStatus: 'scheduled'
    };

    setOnboardingSteps(steps);
    setProjectInfo(mockProjectInfo);
    setTeamMembers(mockTeamMembers);
    setKycStatus(mockKycStatus);
    setTokenomicsInfo(mockTokenomicsInfo);
    setComplianceStatus(mockComplianceStatus);
    setIsLoading(false);
  }, []);

  const getStepIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="w-6 h-6 text-green-600" />;
      case 'current':
        return <Clock className="w-6 h-6 text-blue-600" />;
      case 'error':
        return <XCircle className="w-6 h-6 text-red-600" />;
      default:
        return <div className="w-6 h-6 rounded-full border-2 border-gray-300" />;
    }
  };

  const getStepColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'border-green-200 bg-green-50';
      case 'current':
        return 'border-blue-200 bg-blue-50';
      case 'error':
        return 'border-red-200 bg-red-50';
      default:
        return 'border-gray-200 bg-gray-50';
    }
  };

  const nextStep = () => {
    if (currentStep < onboardingSteps.length) {
      setCurrentStep(currentStep + 1);
    }
  };

  const prevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const updateStepStatus = (stepId: number, status: OnboardingStep['status']) => {
    setOnboardingSteps(steps => 
      steps.map(step => 
        step.id === stepId 
          ? { ...step, status, completedAt: status === 'completed' ? new Date().toISOString() : undefined }
          : step
      )
    );
  };

  if (isLoading) {
    return <div className="flex justify-center items-center h-screen">Loading...</div>;
  }

  const currentStepData = onboardingSteps.find(step => step.id === currentStep);
  const progressPercent = ((currentStep - 1) / onboardingSteps.length) * 100;

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Project Onboarding</h1>
            <p className="text-gray-600 mt-2">Complete the onboarding process to launch your agent</p>
          </div>
          <div className="flex items-center space-x-4">
            <Badge variant="outline" className="text-sm">
              Step {currentStep} of {onboardingSteps.length}
            </Badge>
            <Badge className="bg-blue-100 text-blue-800">
              {progressPercent.toFixed(0)}% Complete
            </Badge>
          </div>
        </div>
      </div>

      {/* Progress Overview */}
      <Card className="mb-8">
        <CardHeader>
          <CardTitle className="flex items-center">
            <Target className="w-5 h-5 mr-2" />
            Onboarding Progress
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <Progress value={progressPercent} className="h-3" />
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {onboardingSteps.map((step) => (
                <div 
                  key={step.id} 
                  className={`p-4 rounded-lg border ${getStepColor(step.status)} ${
                    step.id === currentStep ? 'ring-2 ring-blue-500' : ''
                  }`}
                >
                  <div className="flex items-center space-x-3 mb-2">
                    {getStepIcon(step.status)}
                    <div className="flex-1">
                      <h3 className="font-semibold text-sm">{step.title}</h3>
                      <p className="text-xs text-gray-600">{step.description}</p>
                    </div>
                  </div>
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-gray-500">~{step.estimatedTime}</span>
                    {step.completedAt && (
                      <span className="text-green-600">✓ Completed</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Step Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Content */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span>{currentStepData?.title}</span>
                <Badge className={getStepColor(currentStepData?.status || '').split(' ')[1]}>
                  {currentStepData?.status.replace('_', ' ').toUpperCase()}
                </Badge>
              </CardTitle>
              <p className="text-gray-600">{currentStepData?.description}</p>
            </CardHeader>
            <CardContent>
              {currentStep === 1 && projectInfo && (
                <div className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Project Name
                      </label>
                      <p className="font-semibold">{projectInfo.name}</p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Category
                      </label>
                      <Badge variant="outline">{projectInfo.category}</Badge>
                    </div>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Description
                    </label>
                    <p className="text-gray-700">{projectInfo.description}</p>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Website
                      </label>
                      <div className="flex items-center space-x-2">
                        <Globe className="w-4 h-4 text-gray-400" />
                        <a href={projectInfo.website} className="text-blue-600 hover:underline">
                          {projectInfo.website}
                        </a>
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Whitepaper
                      </label>
                      <div className="flex items-center space-x-2">
                        <FileText className="w-4 h-4 text-gray-400" />
                        <span>{projectInfo.whitepaper}</span>
                      </div>
                    </div>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Social Links
                    </label>
                    <div className="flex space-x-4">
                      {projectInfo.socialLinks.twitter && (
                        <a href={projectInfo.socialLinks.twitter} className="text-blue-600 hover:underline">
                          Twitter
                        </a>
                      )}
                      {projectInfo.socialLinks.github && (
                        <a href={projectInfo.socialLinks.github} className="text-gray-600 hover:underline">
                          GitHub
                        </a>
                      )}
                      {projectInfo.socialLinks.discord && (
                        <a href={projectInfo.socialLinks.discord} className="text-purple-600 hover:underline">
                          Discord
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {currentStep === 2 && (
                <div className="space-y-6">
                  <div className="flex justify-between items-center">
                    <h3 className="text-lg font-semibold">Team Members</h3>
                    <Button size="sm">
                      <Plus className="w-4 h-4 mr-2" />
                      Add Member
                    </Button>
                  </div>
                  
                  <div className="space-y-4">
                    {teamMembers.map((member) => (
                      <div key={member.id} className="border rounded-lg p-4">
                        <div className="flex items-start justify-between">
                          <div className="flex items-start space-x-4">
                            <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                              <User className="w-6 h-6 text-blue-600" />
                            </div>
                            <div className="flex-1">
                              <div className="flex items-center space-x-2 mb-1">
                                <h4 className="font-semibold">{member.name}</h4>
                                {member.verified && (
                                  <CheckCircle className="w-4 h-4 text-green-600" />
                                )}
                              </div>
                              <p className="text-gray-600">{member.role}</p>
                              <div className="flex items-center space-x-4 mt-2 text-sm text-gray-500">
                                <div className="flex items-center space-x-1">
                                  <Mail className="w-3 h-3" />
                                  <span>{member.email}</span>
                                </div>
                                {member.linkedin && (
                                  <span>LinkedIn verified</span>
                                )}
                                {member.github && (
                                  <span>GitHub verified</span>
                                )}
                              </div>
                            </div>
                          </div>
                          <div className="flex space-x-2">
                            <Button variant="outline" size="sm">
                              <Edit className="w-4 h-4" />
                            </Button>
                            <Button variant="outline" size="sm">
                              <Upload className="w-4 h-4" />
                            </Button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {currentStep === 3 && kycStatus && (
                <div className="space-y-6">
                  <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                    <div className="flex items-start space-x-2">
                      <AlertTriangle className="w-5 h-5 text-yellow-600 mt-0.5" />
                      <div>
                        <h4 className="font-semibold text-yellow-800">Action Required</h4>
                        <p className="text-yellow-700 text-sm mt-1">
                          Please complete the remaining documentation to proceed with KYC verification.
                        </p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <span className="text-gray-700">KYC Progress</span>
                      <span className="font-semibold">
                        {kycStatus.documentsSubmitted}/{kycStatus.totalDocuments} documents
                      </span>
                    </div>
                    <Progress 
                      value={(kycStatus.documentsSubmitted / kycStatus.totalDocuments) * 100} 
                      className="h-3" 
                    />
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
                      <div className="border rounded-lg p-4">
                        <div className="flex items-center space-x-2 mb-2">
                          <CheckCircle className="w-5 h-5 text-green-600" />
                          <span className="font-semibold">Government ID</span>
                        </div>
                        <p className="text-sm text-gray-600">Verified</p>
                      </div>
                      
                      <div className="border rounded-lg p-4">
                        <div className="flex items-center space-x-2 mb-2">
                          <CheckCircle className="w-5 h-5 text-green-600" />
                          <span className="font-semibold">Proof of Address</span>
                        </div>
                        <p className="text-sm text-gray-600">Verified</p>
                      </div>
                      
                      <div className="border rounded-lg p-4">
                        <div className="flex items-center space-x-2 mb-2">
                          <CheckCircle className="w-5 h-5 text-green-600" />
                          <span className="font-semibold">Selfie Verification</span>
                        </div>
                        <p className="text-sm text-gray-600">Verified</p>
                      </div>
                      
                      <div className="border rounded-lg p-4">
                        <div className="flex items-center space-x-2 mb-2">
                          <XCircle className="w-5 h-5 text-red-600" />
                          <span className="font-semibold">Bank Statement</span>
                        </div>
                        <p className="text-sm text-gray-600">Needs update</p>
                      </div>
                      
                      <div className="border rounded-lg p-4">
                        <div className="flex items-center space-x-2 mb-2">
                          <Clock className="w-5 h-5 text-yellow-600" />
                          <span className="font-semibold">Source of Funds</span>
                        </div>
                        <p className="text-sm text-gray-600">Pending review</p>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {currentStep === 4 && tokenomicsInfo && (
                <div className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Token Name
                      </label>
                      <p className="font-semibold">{tokenomicsInfo.tokenName}</p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Token Symbol
                      </label>
                      <p className="font-semibold">{tokenomicsInfo.tokenSymbol}</p>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Total Supply
                      </label>
                      <p className="font-semibold">{tokenomicsInfo.totalSupply.toLocaleString()}</p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Initial Price
                      </label>
                      <p className="font-semibold">${tokenomicsInfo.initialPrice}</p>
                    </div>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Token Distribution
                    </label>
                    <p className="text-gray-700">{tokenomicsInfo.tokenDistribution}</p>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Vesting Schedule
                    </label>
                    <p className="text-gray-700">{tokenomicsInfo.vestingSchedule}</p>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Token Utility
                    </label>
                    <p className="text-gray-700">{tokenomicsInfo.utility}</p>
                  </div>
                </div>
              )}

              {currentStep === 5 && complianceStatus && (
                <div className="space-y-6">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex items-center space-x-3">
                        <CheckCircle className="w-5 h-5 text-green-600" />
                        <span className="font-semibold">AML Compliance</span>
                      </div>
                      <Badge className="bg-green-100 text-green-800">
                        {complianceStatus.aml.toUpperCase()}
                      </Badge>
                    </div>
                    
                    <div className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex items-center space-x-3">
                        <Clock className="w-5 h-5 text-yellow-600" />
                        <span className="font-semibold">SEC Registration</span>
                      </div>
                      <Badge className="bg-yellow-100 text-yellow-800">
                        {complianceStatus.sec.toUpperCase()}
                      </Badge>
                    </div>
                    
                    <div className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex items-center space-x-3">
                        <CheckCircle className="w-5 h-5 text-green-600" />
                        <span className="font-semibold">GDPR Compliance</span>
                      </div>
                      <Badge className="bg-green-100 text-green-800">
                        {complianceStatus.gdpr.toUpperCase()}
                      </Badge>
                    </div>
                    
                    <div className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex items-center space-x-3">
                        <Clock className="w-5 h-5 text-blue-600" />
                        <span className="font-semibold">Legal Review</span>
                      </div>
                      <Badge className="bg-blue-100 text-blue-800">
                        {complianceStatus.legalReview.replace('_', ' ').toUpperCase()}
                      </Badge>
                    </div>
                    
                    <div className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex items-center space-x-3">
                        <Clock className="w-5 h-5 text-purple-600" />
                        <span className="font-semibold">Smart Contract Audit</span>
                      </div>
                      <Badge className="bg-purple-100 text-purple-800">
                        {complianceStatus.auditStatus.replace('_', ' ').toUpperCase()}
                      </Badge>
                    </div>
                  </div>
                </div>
              )}

              {currentStep === 6 && (
                <div className="space-y-6">
                  <div className="bg-green-50 border border-green-200 rounded-lg p-6 text-center">
                    <CheckCircle className="w-12 h-12 text-green-600 mx-auto mb-4" />
                    <h3 className="text-xl font-semibold text-green-800 mb-2">Ready for Submission</h3>
                    <p className="text-green-700">
                      Your project has completed all required onboarding steps. Review the information below and submit for final approval.
                    </p>
                  </div>
                  
                  <div className="space-y-4">
                    <h4 className="font-semibold">Onboarding Summary</h4>
                    {onboardingSteps.map((step) => (
                      <div key={step.id} className="flex items-center justify-between p-3 border rounded-lg">
                        <div className="flex items-center space-x-3">
                          {getStepIcon(step.status)}
                          <span>{step.title}</span>
                        </div>
                        <Badge variant={step.status === 'completed' ? 'default' : 'secondary'}>
                          {step.status === 'completed' ? 'Complete' : 'Pending'}
                        </Badge>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Navigation */}
          <div className="flex justify-between items-center mt-6">
            <Button
              variant="outline"
              onClick={prevStep}
              disabled={currentStep === 1}
              className="flex items-center"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Previous
            </Button>
            
            <div className="flex space-x-2">
              <Button variant="outline" className="flex items-center">
                <Save className="w-4 h-4 mr-2" />
                Save Draft
              </Button>
            </div>
            
            <Button
              onClick={nextStep}
              disabled={currentStep === onboardingSteps.length}
              className="flex items-center"
            >
              {currentStep === onboardingSteps.length ? 'Submit Application' : 'Next'}
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Project Timeline</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="text-center p-4 bg-blue-50 rounded-lg">
                  <div className="text-2xl font-bold text-blue-600">{progressPercent.toFixed(0)}%</div>
                  <div className="text-sm text-blue-800">Complete</div>
                </div>
                
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Started</span>
                    <span>Nov 1, 2025</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Estimated completion</span>
                    <span>Nov 8, 2025</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Time remaining</span>
                    <span>3 days</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Support</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <Button variant="outline" className="w-full justify-start">
                  <Mail className="w-4 h-4 mr-2" />
                  Contact Support
                </Button>
                <Button variant="outline" className="w-full justify-start">
                  <FileText className="w-4 h-4 mr-2" />
                  Documentation
                </Button>
                <Button variant="outline" className="w-full justify-start">
                  <Users className="w-4 h-4 mr-2" />
                  Community Discord
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default ProjectOnboardingFlow;