# TanStack React Query - Usage Guide for STOCKON

## 🎯 What's Already Set Up

Your STOCKON platform has **complete TanStack React Query integration** with:

- ✅ QueryClient configured with optimal defaults
- ✅ 20+ query hooks ready to use
- ✅ 3 mutation hooks for data mutations
- ✅ Real-time subscriptions with Supabase
- ✅ React Query DevTools included
- ✅ Automatic error handling and notifications

## 🚀 How to Use Query Hooks

### 1. Fetching Agent Data

```typescript
import { useAgents, useAgent, useFeaturedAgents } from '@/lib/queries'

// Get all agents with optional filters
const { data: agents = [], isLoading, error } = useAgents({
  category: 'trading',
  status: 'live',
  riskLevel: 'moderate',
  search: 'bitcoin'
})

// Get single agent by ID
const { data: agent } = useAgent(123)

// Get featured agents
const { data: featured } = useFeaturedAgents()
```

### 2. Portfolio Management

```typescript
import { useUserInvestments, usePortfolioMetrics } from '@/lib/queries'

// Get user's investments
const { data: investments = [] } = useUserInvestments(userId)

// Get portfolio metrics
const { data: metrics } = usePortfolioMetrics(userId)

console.log(metrics)
// {
//   totalValue: 850000,
//   totalReturns: 127500,
//   monthlyIncome: 4250
// }
```

### 3. Profile & Projects

```typescript
import { useProfile, useUserProjects } from '@/lib/queries'

// Get user profile
const { data: profile } = useProfile(userId)

// Get user's projects
const { data: projects = [] } = useUserProjects(userId)
```

## 🔄 Mutations (Create/Update Data)

### Creating Investments

```typescript
import { useCreateInvestment } from '@/lib/queries'

const createInvestmentMutation = useCreateInvestment()

const handleInvest = async (agentId: number, amount: number) => {
  try {
    await createInvestmentMutation.mutateAsync({
      investor_id: userId,
      agent_id: agentId,
      amount: amount,
      investment_date: new Date().toISOString(),
      status: 'active'
    })
    // Success! Portfolio updated automatically
  } catch (error) {
    console.error('Investment failed:', error)
  }
}

// Usage in component:
<button 
  onClick={() => handleInvest(agent.id, 1000)}
  disabled={createInvestmentMutation.isPending}
>
  {createInvestmentMutation.isPending ? 'Investing...' : 'Invest $1,000'}
</button>
```

### Updating Profile

```typescript
import { useUpdateProfile } from '@/lib/queries'

const updateProfileMutation = useUpdateProfile()

const handleUpdateProfile = async (updates: Partial<Profile>) => {
  await updateProfileMutation.mutateAsync({
    userId,
    updates
  })
}
```

### Creating Projects

```typescript
import { useCreateProject } from '@/lib/queries'

const createProjectMutation = useCreateProject()

const handleCreateProject = async (projectData) => {
  await createProjectMutation.mutateAsync({
    founder_id: userId,
    ...projectData
  })
}
```

## ⚡ Real-Time Features

### Auto-updating Agent Data

```typescript
import { useRealTimeAgentUpdates } from '@/lib/queries'

function AgentDashboard() {
  // Automatically updates when agents change in database
  useRealTimeAgentUpdates()
  
  const { data: agents = [] } = useAgents()
  
  // This data will refresh automatically!
  return <AgentGrid agents={agents} />
}
```

### Auto-updating Portfolio

```typescript
import { useRealTimePortfolioUpdates } from '@/lib/queries'

function PortfolioPage() {
  const { user } = useAuthStore()
  
  // Automatically updates when portfolio changes
  useRealTimePortfolioUpdates(user?.id)
  
  const { data: investments = [] } = useUserInvestments(user?.id)
  const { data: metrics } = usePortfolioMetrics(user?.id)
  
  return (
    <div>
      <PortfolioOverview metrics={metrics} />
      <InvestmentList investments={investments} />
    </div>
  )
}
```

## 🔧 Advanced Usage

### Custom Queries with Filters

```typescript
import { useQuery } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase'

// Custom query with complex filtering
const useHighPerformanceAgents = (minScore: number = 80) => {
  return useQuery({
    queryKey: ['agents', 'high-performance', minScore],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('agents')
        .select('*')
        .gte('performance_score', minScore)
        .eq('status', 'live')
        .order('performance_score', { ascending: false })
      
      if (error) throw error
      return data
    },
    staleTime: 2 * 60 * 1000, // 2 minutes
  })
}
```

### Optimistic Updates

```typescript
import { useMutation, useQueryClient } from '@tanstack/react-query'

const useOptimisticAgentUpdate = () => {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: async ({ id, updates }: { id: number, updates: any }) => {
      const { data, error } = await supabase
        .from('agents')
        .update(updates)
        .eq('id', id)
        .select()
        .single()
      
      if (error) throw error
      return data
    },
    onMutate: async ({ id, updates }) => {
      // Cancel outgoing refetches
      await queryClient.cancelQueries({ queryKey: ['agents'] })
      
      // Snapshot previous value
      const previousAgents = queryClient.getQueryData(['agents'])
      
      // Optimistically update to the new value
      queryClient.setQueryData(['agents'], (old: any) => 
        old?.map((agent: any) => 
          agent.id === id ? { ...agent, ...updates } : agent
        )
      )
      
      // Return context for rollback
      return { previousAgents }
    },
    onError: (err, variables, context) => {
      // Rollback on error
      queryClient.setQueryData(['agents'], context?.previousAgents)
    },
    onSettled: () => {
      // Refetch after error or success
      queryClient.invalidateQueries({ queryKey: ['agents'] })
    },
  })
}
```

## 🎛️ Query Configuration

### Global Settings (Already Configured)

```typescript
// In queries.tsx - QueryClient config
{
  queries: {
    staleTime: 5 * 60 * 1000,     // 5 minutes
    gcTime: 10 * 60 * 1000,       // 10 minutes  
    retry: (failureCount, error) => {
      if (error?.status === 404) return false
      return failureCount < 2
    },
    refetchOnWindowFocus: false,   // Don't refetch on window focus
  },
  mutations: {
    onError: (error) => {
      toast.error(error.message || 'Something went wrong')
    }
  }
}
```

### Per-Query Settings

```typescript
const { data } = useQuery({
  queryKey: ['agents'],
  queryFn: fetchAgents,
  // Override global settings:
  staleTime: Infinity,        // Never mark as stale
  refetchInterval: 30000,     // Refetch every 30 seconds
  refetchOnMount: false,      // Don't refetch on mount
})
```

## 🛠️ Development Tools

### React Query DevTools

Already included in your setup! Look for the small button in the bottom-right corner to:

- View all queries and their status
- Inspect query data and errors
- Manually refetch queries
- Clear query cache

### Debugging Queries

```typescript
import { useQuery } from '@tanstack/react-query'

const { data, error, isLoading, isError } = useAgents()

console.log({
  data,           // The data returned by the query function
  error,          // Error object if query failed
  isLoading,      // Boolean for loading state
  isError,        // Boolean for error state
  isSuccess,      // Boolean for success state
  isFetching,     // Boolean for background fetching
})
```

## 📚 Available Query Hooks

| Hook | Purpose | Returns |
|------|---------|---------|
| `useAgents(filters)` | All agents with filtering | `Agent[]` |
| `useAgent(id)` | Single agent | `Agent` |
| `useFeaturedAgents()` | Top 6 performing agents | `Agent[]` |
| `useUserInvestments(userId)` | User's investments | `Investment[]` |
| `usePortfolioMetrics(userId)` | Portfolio summary | `{ totalValue, totalReturns, monthlyIncome }` |
| `useProfile(userId)` | User profile | `Profile` |
| `useUserProjects(userId)` | User's projects | `Project[]` |

## 📚 Available Mutations

| Hook | Purpose | Returns |
|------|---------|---------|
| `useCreateInvestment()` | Create new investment | `Investment` |
| `useUpdateProfile()` | Update user profile | `Profile` |
| `useCreateProject()` | Create new project | `Project` |

## 🎯 Best Practices

1. **Always use the provided hooks** instead of manual useQuery calls
2. **Enable Suspense** for loading states (optional)
3. **Use query keys consistently** for cache management
4. **Handle loading and error states** in UI components
5. **Use mutations for all data modifications**
6. **Leverage real-time subscriptions** for live updates

Your TanStack React Query setup is **production-ready and optimized** for your STOCKON platform! 🚀