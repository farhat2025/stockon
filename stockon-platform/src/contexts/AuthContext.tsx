import React, { createContext, useContext, useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { useAuthStore } from '@/store'
import { useProfile } from '@/lib/queries'
import type { User, Session } from '@supabase/supabase-js'
import type { Database } from '@/lib/supabase'
import toast from 'react-hot-toast'

type Profile = Database['public']['Tables']['profiles']['Row']

interface AuthContextType {
  user: User | null
  profile: Profile | null
  session: Session | null
  loading: boolean
  signUp: (email: string, password: string, metadata?: any) => Promise<{ user: User | null; error: any }>
  signIn: (email: string, password: string) => Promise<{ user: User | null; error: any }>
  signInWithOAuth: (provider: 'google' | 'github') => Promise<{ error: any }>
  signOut: () => Promise<{ error: any }>
  resetPassword: (email: string) => Promise<{ error: any }>
  updatePassword: (password: string) => Promise<{ error: any }>
  updateProfile: (updates: Partial<Profile>) => Promise<{ error: any }>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(null)
  
  const { user, profile, setUser, setProfile, setLoading, isLoading } = useAuthStore()
  
  // Use React Query for profile data
  const { data: profileData, refetch: refetchProfile } = useProfile(user?.id)

  useEffect(() => {
    // Update profile in store when query data changes
    if (profileData) {
      setProfile(profileData)
    }
  }, [profileData, setProfile])

  useEffect(() => {
    // Get initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session)
      setUser(session?.user ?? null)
      setLoading(false)
    })

    // Listen for auth changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (event, session) => {
      setSession(session)
      setUser(session?.user ?? null)
      setLoading(false)

      if (event === 'SIGNED_IN' && session?.user) {
        // Fetch or create user profile
        await handleUserProfile(session.user)
        toast.success('Welcome back!')
      } else if (event === 'SIGNED_OUT') {
        setProfile(null)
        toast.success('Signed out successfully')
      } else if (event === 'PASSWORD_RECOVERY') {
        toast.success('Check your email for password reset instructions')
      }
    })

    return () => subscription.unsubscribe()
  }, [setUser, setProfile, setLoading])

  const handleUserProfile = async (user: User) => {
    try {
      // Check if profile exists
      const { data: existingProfile, error: fetchError } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .maybeSingle()

      if (fetchError && fetchError.code !== 'PGRST116') {
        throw fetchError
      }

      if (!existingProfile) {
        // Create new profile
        const newProfile = {
          id: user.id,
          full_name: user.user_metadata?.full_name || user.email?.split('@')[0] || '',
          username: user.user_metadata?.username || user.email?.split('@')[0],
          avatar_url: user.user_metadata?.avatar_url || null,
          role: 'investor' as const,
        }

        const { data: createdProfile, error: createError } = await supabase
          .from('profiles')
          .insert(newProfile)
          .select()
          .maybeSingle()

        if (createError) throw createError
        setProfile(createdProfile)
      } else {
        setProfile(existingProfile)
      }
    } catch (error: any) {
      console.error('Error handling user profile:', error)
      toast.error('Error setting up your profile')
    }
  }

  const signUp = async (email: string, password: string, metadata = {}) => {
    try {
      setLoading(true)
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: metadata
        }
      })

      if (error) throw error

      if (data.user && !data.session) {
        toast.success('Check your email to confirm your account!')
      }

      return { user: data.user, error: null }
    } catch (error: any) {
      toast.error(error.message)
      return { user: null, error }
    } finally {
      setLoading(false)
    }
  }

  const signIn = async (email: string, password: string) => {
    try {
      setLoading(true)
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password
      })

      if (error) throw error
      return { user: data.user, error: null }
    } catch (error: any) {
      toast.error(error.message)
      return { user: null, error }
    } finally {
      setLoading(false)
    }
  }

  const signInWithOAuth = async (provider: 'google' | 'github') => {
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider,
        options: {
          redirectTo: `${window.location.origin}/auth/callback`
        }
      })

      if (error) throw error
      return { error: null }
    } catch (error: any) {
      toast.error(error.message)
      return { error }
    }
  }

  const signOut = async () => {
    try {
      const { error } = await supabase.auth.signOut()
      if (error) throw error
      return { error: null }
    } catch (error: any) {
      toast.error(error.message)
      return { error }
    }
  }

  const resetPassword = async (email: string) => {
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/auth/reset-password`
      })

      if (error) throw error
      toast.success('Password reset email sent!')
      return { error: null }
    } catch (error: any) {
      toast.error(error.message)
      return { error }
    }
  }

  const updatePassword = async (password: string) => {
    try {
      const { error } = await supabase.auth.updateUser({ password })
      if (error) throw error
      toast.success('Password updated successfully!')
      return { error: null }
    } catch (error: any) {
      toast.error(error.message)
      return { error }
    }
  }

  const updateProfile = async (updates: Partial<Profile>) => {
    try {
      if (!user) throw new Error('No user logged in')

      const { error } = await supabase
        .from('profiles')
        .update({ ...updates, updated_at: new Date().toISOString() })
        .eq('id', user.id)

      if (error) throw error
      
      // Refetch profile data
      await refetchProfile()
      toast.success('Profile updated successfully!')
      return { error: null }
    } catch (error: any) {
      toast.error(error.message)
      return { error }
    }
  }

  const value = {
    user,
    profile,
    session,
    loading: isLoading,
    signUp,
    signIn,
    signInWithOAuth,
    signOut,
    resetPassword,
    updatePassword,
    updateProfile
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}

// Hook for protected routes
export function useRequireAuth() {
  const { user, loading } = useAuth()
  
  useEffect(() => {
    if (!loading && !user) {
      toast.error('Please sign in to access this page')
      // You could also redirect here if needed
    }
  }, [user, loading])
  
  return { user, loading }
}