import { Agent, AgentCategory } from '../types/agents.types';

/**
 * Calculate platform statistics
 */
export const calculatePlatformStats = (agents: Agent[]) => {
  const liveAgents = agents.filter(a => a.status === 'LIVE');
  
  const totalRevenue = liveAgents.reduce(
    (sum, agent) => sum + (agent.metrics?.revenue || 0), 
    0
  );
  
  const totalUsers = liveAgents.reduce(
    (sum, agent) => sum + (agent.metrics?.activeUsers || 0), 
    0
  );

  const averageROI = liveAgents
    .filter(a => a.metrics?.roi)
    .reduce((sum, a) => sum + (a.metrics!.roi || 0), 0) / liveAgents.length;

  return {
    totalAgents: agents.length,
    liveAgents: liveAgents.length,
    totalRevenue,
    totalUsers,
    averageROI: Math.round(averageROI)
  };
};

/**
 * Get agents by category with count
 */
export const getAgentsByCategory = (agents: Agent[]) => {
  const categories: Record<AgentCategory, Agent[]> = {} as any;

  agents.forEach(agent => {
    if (!categories[agent.category]) {
      categories[agent.category] = [];
    }
    categories[agent.category].push(agent);
  });

  return categories;
};

/**
 * Get top performing agents
 */
export const getTopPerformingAgents = (agents: Agent[], limit: number = 10) => {
  return agents
    .filter(agent => agent.metrics?.roi)
    .sort((a, b) => (b.metrics?.roi || 0) - (a.metrics?.roi || 0))
    .slice(0, limit);
};

/**
 * Get highest paying bounties
 */
export const getHighestPayingBounties = (agents: Agent[], limit: number = 10) => {
  return agents
    .filter(agent => agent.bounty)
    .sort((a, b) => (b.bounty?.amount || 0) - (a.bounty?.amount || 0))
    .slice(0, limit);
};

/**
 * Calculate portfolio metrics
 */
export const calculatePortfolioMetrics = (holdings: Array<{
  agentId: number;
  invested: number;
  currentValue: number;
}>) => {
  const totalInvested = holdings.reduce((sum, h) => sum + h.invested, 0);
  const totalValue = holdings.reduce((sum, h) => sum + h.currentValue, 0);
  const totalReturn = totalValue - totalInvested;
  const returnPercentage = (totalReturn / totalInvested) * 100;

  return {
    totalInvested,
    totalValue,
    totalReturn,
    returnPercentage: Math.round(returnPercentage * 10) / 10
  };
};

/**
 * Format currency
 */
export const formatCurrency = (amount: number, decimals: number = 0): string => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals
  }).format(amount);
};

/**
 * Format large numbers
 */
export const formatNumber = (num: number): string => {
  if (num >= 1000000) {
    return `${(num / 1000000).toFixed(1)}M`;
  }
  if (num >= 1000) {
    return `${(num / 1000).toFixed(1)}K`;
  }
  return num.toString();
};

/**
 * Get status color
 */
export const getStatusColor = (status: string): string => {
  const colors: Record<string, string> = {
    LIVE: 'green',
    BETA: 'blue',
    Q1_2026: 'orange',
    Q2_2026: 'orange',
    NEEDED: 'purple'
  };
  return colors[status] || 'gray';
};

/**
 * Get risk color
 */
export const getRiskColor = (risk: string): string => {
  const colors: Record<string, string> = {
    LOW: 'green',
    MEDIUM: 'orange',
    HIGH: 'red'
  };
  return colors[risk] || 'gray';
};
