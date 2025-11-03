import { QueryClient, QueryClientProvider, useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { ReactQueryDevtools } from '@tanstack/react-query-devtools'
import { supabase } from '@/lib/supabase'
import type { Database } from '@/lib/supabase'
import { useAuthStore, useAgentStore, usePortfolioStore, useNotificationStore } from '@/store'
import toast from 'react-hot-toast'

// Query client configuration
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000, // 5 minutes
      gcTime: 10 * 60 * 1000, // 10 minutes (formerly cacheTime)
      retry: (failureCount, error: any) => {
        if (error?.status === 404) return false
        return failureCount < 2
      },
      refetchOnWindowFocus: false,
    },
    mutations: {
      onError: (error: any) => {
        toast.error(error.message || 'Something went wrong')
      }
    }
  }
})

// Query Provider Component
export function QueryProvider({ children }: { children: React.ReactNode }) {
  return (
    <QueryClientProvider client={queryClient}>
      {children}
      <ReactQueryDevtools initialIsOpen={false} />
    </QueryClientProvider>
  )
}

// Types
type Agent = Database['public']['Tables']['agents']['Row']
type Profile = Database['public']['Tables']['profiles']['Row']
type Investment = Database['public']['Tables']['investments']['Row']
type Project = Database['public']['Tables']['projects']['Row']

// Agent Queries
export const useAgents = (filters?: {
  category?: string
  status?: string
  riskLevel?: string
  search?: string
}) => {
  return useQuery({
    queryKey: ['agents', filters],
    queryFn: async (): Promise<Agent[]> => {
      let query = supabase
        .from('agents')
        .select('*')
        .order('created_at', { ascending: false })

      // Apply filters
      if (filters?.category && filters.category !== 'all') {
        query = query.eq('category', filters.category)
      }
      if (filters?.status && filters.status !== 'all') {
        query = query.eq('status', filters.status)
      }
      if (filters?.riskLevel && filters.riskLevel !== 'all') {
        query = query.eq('risk_level', filters.riskLevel)
      }
      if (filters?.search) {
        query = query.ilike('name', `%${filters.search}%`)
      }

      const { data, error } = await query

      if (error) throw error
      return data || []
    },
    enabled: true
  })
}

export const useAgent = (id: number) => {
  return useQuery({
    queryKey: ['agent', id],
    queryFn: async (): Promise<Agent | null> => {
      const { data, error } = await supabase
        .from('agents')
        .select('*')
        .eq('id', id)
        .maybeSingle()

      if (error) throw error
      return data
    },
    enabled: !!id
  })
}

export const useFeaturedAgents = () => {
  return useQuery({
    queryKey: ['featured-agents'],
    queryFn: async (): Promise<Agent[]> => {
      const { data, error } = await supabase
        .from('agents')
        .select('*')
        .eq('status', 'live')
        .order('performance_score', { ascending: false })
        .limit(6)

      if (error) throw error
      return data || []
    }
  })
}

// Portfolio Queries
export const useUserInvestments = (userId?: string) => {
  return useQuery({
    queryKey: ['investments', userId],
    queryFn: async (): Promise<Investment[]> => {
      if (!userId) return []

      const { data, error } = await supabase
        .from('investments')
        .select('*')
        .eq('investor_id', userId)
        .order('investment_date', { ascending: false })

      if (error) throw error
      return data || []
    },
    enabled: !!userId
  })
}

export const usePortfolioMetrics = (userId?: string) => {
  return useQuery({
    queryKey: ['portfolio-metrics', userId],
    queryFn: async () => {
      if (!userId) return { totalValue: 0, totalReturns: 0, monthlyIncome: 0 }

      const { data: investments, error } = await supabase
        .from('investments')
        .select('amount, total_returns, monthly_income')
        .eq('investor_id', userId)

      if (error) throw error

      const totalValue = investments?.reduce((sum, inv) => sum + inv.amount, 0) || 0
      const totalReturns = investments?.reduce((sum, inv) => sum + inv.total_returns, 0) || 0
      const monthlyIncome = investments?.reduce((sum, inv) => sum + inv.monthly_income, 0) || 0

      return { totalValue, totalReturns, monthlyIncome }
    },
    enabled: !!userId
  })
}

// Profile Queries
export const useProfile = (userId?: string) => {
  return useQuery({
    queryKey: ['profile', userId],
    queryFn: async (): Promise<Profile | null> => {
      if (!userId) return null

      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .maybeSingle()

      if (error) throw error
      return data
    },
    enabled: !!userId
  })
}

// Project Queries
export const useUserProjects = (userId?: string) => {
  return useQuery({
    queryKey: ['projects', userId],
    queryFn: async (): Promise<Project[]> => {
      if (!userId) return []

      const { data, error } = await supabase
        .from('projects')
        .select('*')
        .eq('founder_id', userId)
        .order('created_at', { ascending: false })

      if (error) throw error
      return data || []
    },
    enabled: !!userId
  })
}

// Mutations
export const useCreateInvestment = () => {
  const queryClient = useQueryClient()
  const { addNotification } = useNotificationStore()

  return useMutation({
    mutationFn: async (investment: Database['public']['Tables']['investments']['Insert']) => {
      const { data, error } = await supabase
        .from('investments')
        .insert(investment)
        .select()
        .maybeSingle()

      if (error) throw error
      return data
    },
    onSuccess: (data) => {
      // Invalidate and refetch related queries
      queryClient.invalidateQueries({ queryKey: ['investments'] })
      queryClient.invalidateQueries({ queryKey: ['portfolio-metrics'] })
      
      // Add success notification
      addNotification({
        type: 'success',
        title: 'Investment Successful',
        message: `Successfully invested in agent. Transaction recorded.`
      })
      
      toast.success('Investment successful!')
    },
    onError: (error: any) => {
      addNotification({
        type: 'error',
        title: 'Investment Failed',
        message: error.message || 'Failed to process investment'
      })
    }
  })
}

export const useUpdateProfile = () => {
  const queryClient = useQueryClient()
  const { addNotification } = useNotificationStore()

  return useMutation({
    mutationFn: async ({ 
      userId, 
      updates 
    }: { 
      userId: string, 
      updates: Database['public']['Tables']['profiles']['Update'] 
    }) => {
      const { data, error } = await supabase
        .from('profiles')
        .update(updates)
        .eq('id', userId)
        .select()
        .maybeSingle()

      if (error) throw error
      return data
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['profile'] })
      addNotification({
        type: 'success',
        title: 'Profile Updated',
        message: 'Your profile has been successfully updated.'
      })
      toast.success('Profile updated!')
    }
  })
}

export const useCreateProject = () => {
  const queryClient = useQueryClient()
  const { addNotification } = useNotificationStore()

  return useMutation({
    mutationFn: async (project: Database['public']['Tables']['projects']['Insert']) => {
      const { data, error } = await supabase
        .from('projects')
        .insert(project)
        .select()
        .maybeSingle()

      if (error) throw error
      return data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] })
      addNotification({
        type: 'success',
        title: 'Project Created',
        message: 'Your project has been successfully created.'
      })
      toast.success('Project created!')
    }
  })
}

// Real-time subscriptions
export const useRealTimeAgentUpdates = () => {
  const queryClient = useQueryClient()

  return useQuery({
    queryKey: ['realtime-agents'],
    queryFn: () => null,
    enabled: false,
    refetchInterval: false,
    meta: {
      subscription: supabase
        .channel('agents-changes')
        .on(
          'postgres_changes',
          { event: '*', schema: 'public', table: 'agents' },
          (payload) => {
            // Invalidate agents queries when data changes
            queryClient.invalidateQueries({ queryKey: ['agents'] })
            queryClient.invalidateQueries({ queryKey: ['featured-agents'] })
            
            if (payload.eventType === 'UPDATE') {
              queryClient.invalidateQueries({ 
                queryKey: ['agent', payload.new.id] 
              })
            }
          }
        )
        .subscribe()
    }
  })
}

export const useRealTimePortfolioUpdates = (userId?: string) => {
  const queryClient = useQueryClient()
  const { addNotification } = useNotificationStore()

  return useQuery({
    queryKey: ['realtime-portfolio', userId],
    queryFn: () => null,
    enabled: !!userId,
    refetchInterval: false,
    meta: {
      subscription: supabase
        .channel('portfolio-changes')
        .on(
          'postgres_changes',
          { 
            event: 'UPDATE', 
            schema: 'public', 
            table: 'investments',
            filter: `investor_id=eq.${userId}`
          },
          (payload) => {
            queryClient.invalidateQueries({ queryKey: ['investments', userId] })
            queryClient.invalidateQueries({ queryKey: ['portfolio-metrics', userId] })
            
            // Notify user of portfolio changes
            if (payload.new.monthly_income !== payload.old.monthly_income) {
              addNotification({
                type: 'info',
                title: 'Portfolio Update',
                message: `Monthly income updated for one of your investments.`
              })
            }
          }
        )
        .subscribe()
    }
  })
}