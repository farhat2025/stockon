// Unified API client for all STOCKON agents
import { supabase } from '../lib/supabase'

const SUPABASE_URL = 'https://uarsjurrcchaxxrvqgcm.supabase.co'

// Agent API endpoints
const AGENTS = {
  1: '/functions/v1/agent-1-project-validator',
  2: '/functions/v1/agent-2-smart-contract',
  4: '/functions/v1/agent-4-dao-governance-engine',
  5: '/functions/v1/agent-5-notification-system',
  13: '/functions/v1/agent-13-risk-score',
  14: '/functions/v1/agent-14-marketplace',
  16: '/functions/v1/agent-16-investment-advisor',
  72: '/functions/v1/agent-72-financial-analyzer',
}

// Generic agent API call
export async function callAgent(agentId, method = 'GET', data = null) {
  const endpoint = AGENTS[agentId]
  if (!endpoint) {
    throw new Error(`Agent ${agentId} not found`)
  }

  const { data: { session } } = await supabase.auth.getSession()
  const token = session?.access_token

  const options = {
    method,
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token || ''}`,
    },
  }

  if (data && method !== 'GET') {
    options.body = JSON.stringify(data)
  }

  const url = method === 'GET' && data 
    ? `${SUPABASE_URL}${endpoint}?${new URLSearchParams(data)}`
    : `${SUPABASE_URL}${endpoint}`

  const response = await fetch(url, options)
  
  if (!response.ok) {
    throw new Error(`Agent ${agentId} error: ${response.statusText}`)
  }

  return await response.json()
}

// Specific agent wrappers
export const agentAPI = {
  // Agent #1: Project Validator
  validateProject: (data) => callAgent(1, 'POST', data),

  // Agent #2: Smart Contract
  invest: (data) => callAgent(2, 'POST', data),
  getInvestments: (userId) => callAgent(2, 'GET', { method: 'get-my-investments', user_id: userId }),

  // Agent #4: DAO Governance
  createProposal: (data) => callAgent(4, 'POST', data),
  vote: (data) => callAgent(4, 'POST', { ...data, action: 'vote' }),
  getProposals: () => callAgent(4, 'GET', { action: 'get-proposals' }),

  // Agent #5: Notifications
  sendNotification: (data) => callAgent(5, 'POST', data),
  getNotifications: (userId) => callAgent(5, 'GET', { method: 'get', user_id: userId }),

  // Agent #13: Risk Score
  calculateRisk: (data) => callAgent(13, 'POST', data),

  // Agent #14: Marketplace
  browseAgents: (params) => callAgent(14, 'GET', { method: 'browse', ...params }),
  getRecommendations: (userId) => callAgent(14, 'GET', { method: 'recommendations', user_id: userId }),

  // Agent #16: Investment Advisor
  getRecommendations16: (userId) => callAgent(16, 'GET', { method: 'recommend', user_id: userId }),
  
  // Agent #72: Financial Analyzer
  getPortfolio: (investorId) => callAgent(72, 'GET', { method: 'get-portfolio', investor_id: investorId }),
}

export default agentAPI
