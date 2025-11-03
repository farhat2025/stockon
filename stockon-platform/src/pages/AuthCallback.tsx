import React, { useEffect } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { supabase } from '@/lib/supabase'
import { LoadingSpinner } from '@/components/ui/LoadingSpinner'
import toast from 'react-hot-toast'

export function AuthCallback() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()

  useEffect(() => {
    const handleAuthCallback = async () => {
      try {
        const { data, error } = await supabase.auth.getSession()
        
        if (error) {
          console.error('Auth callback error:', error)
          toast.error('Authentication failed. Please try again.')
          navigate('/auth/signin')
          return
        }

        if (data.session) {
          // Get redirect URL from state or use default
          const redirectTo = searchParams.get('redirect') || '/dashboard'
          toast.success('Successfully signed in!')
          navigate(redirectTo, { replace: true })
        } else {
          // No session found, redirect to sign in
          navigate('/auth/signin')
        }
      } catch (error: any) {
        console.error('Unexpected error during auth callback:', error)
        toast.error('Something went wrong. Please try signing in again.')
        navigate('/auth/signin')
      }
    }

    handleAuthCallback()
  }, [navigate, searchParams])

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="text-center"
      >
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.2 }}
          className="mx-auto w-16 h-16 bg-gradient-to-r from-purple-600 to-blue-600 rounded-xl flex items-center justify-center mb-6"
        >
          <span className="text-white font-bold text-2xl">S</span>
        </motion.div>
        
        <LoadingSpinner size="lg" />
        
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="mt-6"
        >
          <h2 className="text-2xl font-bold text-gray-900 mb-2">
            Completing Sign In...
          </h2>
          <p className="text-gray-600">
            Please wait while we verify your authentication.
          </p>
        </motion.div>
      </motion.div>
    </div>
  )
}

export default AuthCallback