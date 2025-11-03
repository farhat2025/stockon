import { create } from 'zustand'
import { devtools, persist } from 'zustand/middleware'
import type { User } from '@supabase/supabase-js'
import type { Database } from '@/lib/supabase'

type Profile = Database['public']['Tables']['profiles']['Row']
type Agent = Database['public']['Tables']['agents']['Row']
type Investment = Database['public']['Tables']['investments']['Row']

interface AuthState {
  user: User | null
  profile: Profile | null
  isLoading: boolean
  setUser: (user: User | null) => void
  setProfile: (profile: Profile | null) => void
  setLoading: (loading: boolean) => void
  logout: () => void
}

interface AgentState {
  agents: Agent[]
  selectedAgent: Agent | null
  featuredAgents: Agent[]
  loading: boolean
  filters: {
    category: string
    status: string
    riskLevel: string
    search: string
  }
  setAgents: (agents: Agent[]) => void
  setSelectedAgent: (agent: Agent | null) => void
  setFeaturedAgents: (agents: Agent[]) => void
  setLoading: (loading: boolean) => void
  updateFilters: (filters: Partial<AgentState['filters']>) => void
  clearFilters: () => void
}

interface PortfolioState {
  investments: Investment[]
  totalValue: number
  totalReturns: number
  monthlyIncome: number
  loading: boolean
  setInvestments: (investments: Investment[]) => void
  updateMetrics: (metrics: { totalValue: number; totalReturns: number; monthlyIncome: number }) => void
  setLoading: (loading: boolean) => void
  addInvestment: (investment: Investment) => void
}

interface UIState {
  language: 'ar' | 'en'
  theme: 'light' | 'dark'
  sidebarOpen: boolean
  mobileMenuOpen: boolean
  setLanguage: (language: 'ar' | 'en') => void
  setTheme: (theme: 'light' | 'dark') => void
  setSidebarOpen: (open: boolean) => void
  setMobileMenuOpen: (open: boolean) => void
  toggleSidebar: () => void
  toggleMobileMenu: () => void
}

interface NotificationState {
  notifications: Array<{
    id: string
    type: 'success' | 'error' | 'warning' | 'info'
    title: string
    message: string
    timestamp: Date
    read: boolean
  }>
  unreadCount: number
  addNotification: (notification: Omit<NotificationState['notifications'][0], 'id' | 'timestamp' | 'read'>) => void
  markAsRead: (id: string) => void
  markAllAsRead: () => void
  removeNotification: (id: string) => void
  clearAll: () => void
}

// Auth Store
export const useAuthStore = create<AuthState>()(
  devtools(
    persist(
      (set) => ({
        user: null,
        profile: null,
        isLoading: true,
        setUser: (user) => set({ user }),
        setProfile: (profile) => set({ profile }),
        setLoading: (loading) => set({ isLoading: loading }),
        logout: () => set({ user: null, profile: null }),
      }),
      {
        name: 'stockon-auth',
        partialize: (state) => ({ profile: state.profile })
      }
    ),
    { name: 'auth-store' }
  )
)

// Agent Store
export const useAgentStore = create<AgentState>()(
  devtools(
    (set, get) => ({
      agents: [],
      selectedAgent: null,
      featuredAgents: [],
      loading: false,
      filters: {
        category: 'all',
        status: 'all',
        riskLevel: 'all',
        search: ''
      },
      setAgents: (agents) => set({ agents }),
      setSelectedAgent: (agent) => set({ selectedAgent: agent }),
      setFeaturedAgents: (agents) => set({ featuredAgents: agents }),
      setLoading: (loading) => set({ loading }),
      updateFilters: (newFilters) => 
        set((state) => ({ filters: { ...state.filters, ...newFilters } })),
      clearFilters: () => 
        set({
          filters: {
            category: 'all',
            status: 'all', 
            riskLevel: 'all',
            search: ''
          }
        })
    }),
    { name: 'agent-store' }
  )
)

// Portfolio Store
export const usePortfolioStore = create<PortfolioState>()(
  devtools(
    persist(
      (set) => ({
        investments: [],
        totalValue: 0,
        totalReturns: 0,
        monthlyIncome: 0,
        loading: false,
        setInvestments: (investments) => set({ investments }),
        updateMetrics: (metrics) => set(metrics),
        setLoading: (loading) => set({ loading }),
        addInvestment: (investment) => 
          set((state) => ({ 
            investments: [...state.investments, investment] 
          }))
      }),
      {
        name: 'stockon-portfolio'
      }
    ),
    { name: 'portfolio-store' }
  )
)

// UI Store
export const useUIStore = create<UIState>()(
  devtools(
    persist(
      (set) => ({
        language: 'en',
        theme: 'light',
        sidebarOpen: true,
        mobileMenuOpen: false,
        setLanguage: (language) => set({ language }),
        setTheme: (theme) => set({ theme }),
        setSidebarOpen: (open) => set({ sidebarOpen: open }),
        setMobileMenuOpen: (open) => set({ mobileMenuOpen: open }),
        toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
        toggleMobileMenu: () => set((state) => ({ mobileMenuOpen: !state.mobileMenuOpen }))
      }),
      {
        name: 'stockon-ui'
      }
    ),
    { name: 'ui-store' }
  )
)

// Notification Store
export const useNotificationStore = create<NotificationState>()(
  devtools(
    persist(
      (set, get) => ({
        notifications: [],
        unreadCount: 0,
        addNotification: (notification) => {
          const id = Math.random().toString(36).substr(2, 9)
          const newNotification = {
            ...notification,
            id,
            timestamp: new Date(),
            read: false
          }
          set((state) => ({
            notifications: [newNotification, ...state.notifications],
            unreadCount: state.unreadCount + 1
          }))
        },
        markAsRead: (id) => 
          set((state) => ({
            notifications: state.notifications.map(n => 
              n.id === id ? { ...n, read: true } : n
            ),
            unreadCount: state.unreadCount - 1
          })),
        markAllAsRead: () =>
          set((state) => ({
            notifications: state.notifications.map(n => ({ ...n, read: true })),
            unreadCount: 0
          })),
        removeNotification: (id) =>
          set((state) => {
            const notification = state.notifications.find(n => n.id === id)
            return {
              notifications: state.notifications.filter(n => n.id !== id),
              unreadCount: notification && !notification.read 
                ? state.unreadCount - 1 
                : state.unreadCount
            }
          }),
        clearAll: () => set({ notifications: [], unreadCount: 0 })
      }),
      {
        name: 'stockon-notifications'
      }
    ),
    { name: 'notification-store' }
  )
)

// Combined store hook for common operations
export const useStockOnStore = () => ({
  auth: useAuthStore(),
  agents: useAgentStore(),
  portfolio: usePortfolioStore(),
  ui: useUIStore(),
  notifications: useNotificationStore()
})