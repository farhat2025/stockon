// Core Agent Types
export type AgentStatus = 'LIVE' | 'BETA' | 'Q1_2026' | 'Q2_2026' | 'NEEDED';
export type AgentTier = 'CORE' | 'ORCHESTRATOR' | 'SPECIALIZED';
export type AgentCategory = 
  | 'BUSINESS_STRATEGY'
  | 'DEVELOPMENT'
  | 'CREATIVE_DESIGN'
  | 'MARKETING_GROWTH'
  | 'CUSTOMER_SUPPORT'
  | 'LEGAL_COMPLIANCE'
  | 'OPERATIONS'
  | 'INDUSTRY_SPECIFIC'
  | 'PLATFORM_INTEGRATIONS';

export type UserRole = 'FOUNDER' | 'DEVELOPER' | 'INVESTOR' | 'ADMIN';
export type RiskLevel = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10;

// Agent Metrics
export interface AgentMetrics {
  revenue?: number; // Monthly recurring revenue
  roi?: number; // Return on investment percentage
  activeUsers?: number;
  uptime?: number; // Percentage
  riskLevel?: RiskLevel;
  growthRate?: number; // Percentage
  satisfactionScore?: number; // 1-10
}

// Investment Data
export interface InvestmentData {
  tokenPrice: number;
  totalSupply: number;
  availableTokens: number;
  minInvestment: number;
  holders?: number;
  marketCap?: number;
}

// Bounty Information
export interface BountyInfo {
  amount: number;
  currency: 'USD' | 'USDC' | 'ETH';
  deadline?: string;
  requiredSkills: string[];
  priority?: 'HIGH' | 'MEDIUM' | 'LOW';
  requirements?: string[];
}

// Technical Details
export interface TechnicalDetails {
  techStack: string[];
  apiEndpoint?: string;
  documentation?: string;
  github?: string;
  integrations?: string[];
}

// Main Agent Interface
export interface Agent {
  id: number;
  name: string;
  description: string;
  icon: string;
  category: AgentCategory;
  status: AgentStatus;
  tier: AgentTier;
  targetRoles: UserRole[];
  
  // Optional fields
  tags?: string[];
  useCases?: string[];
  keyFeatures?: string[];
  
  // Metrics and performance
  metrics?: AgentMetrics;
  
  // Investment (for LIVE agents)
  investment?: InvestmentData;
  
  // Bounty (for NEEDED agents)
  bounty?: BountyInfo;
  
  // Technical information
  technical?: TechnicalDetails;
  
  // Dependencies
  dependsOn?: number[]; // Agent IDs this depends on
  triggers?: number[]; // Agent IDs this can trigger
  
  // Additional metadata
  launchDate?: string;
  createdBy?: string;
  version?: string;
}

// Category Information
export interface CategoryInfo {
  id: AgentCategory;
  name: string;
  description: string;
  icon: string;
  color: string;
}

// Filter Types (for useAgentFilters hook)
export interface AgentFilters {
  categories: AgentCategory[];
  statuses: AgentStatus[];
  tiers: AgentTier[];
  roles: UserRole[];
  minRevenue?: number;
  maxRevenue?: number;
  minROI?: number;
  maxROI?: number;
  minRisk?: number;
  maxRisk?: number;
}

// View Mode
export type ViewMode = 'MARKETPLACE' | 'FOUNDER' | 'DEVELOPER' | 'INVESTOR';
