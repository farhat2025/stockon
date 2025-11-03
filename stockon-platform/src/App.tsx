import React, { useEffect, useState, useCallback } from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { motion } from 'framer-motion'

// Contexts and Providers
import { AuthProvider } from '@/contexts/AuthContext'
import { QueryProvider } from '@/lib/queries'
import { useAuthStore, useUIStore } from '@/store'

// Components
import { ErrorBoundary } from '@/components/ErrorBoundary'
import { LoadingSpinner } from '@/components/ui/LoadingSpinner'

// Pages
import MainPage from '@/pages/MainPage'
import AgentDetailPage from '@/components/AgentDetailPage'
import DashboardPage from '@/pages/DashboardPage'
import PortfolioPage from '@/pages/PortfolioPage'
import InvestmentAdvisorPage from '@/pages/InvestmentAdvisorPage'
import AuthPage from '@/pages/AuthPage'
import AuthCallback from '@/pages/AuthCallback'

// Styles
import './App.css'

function AppContent() {
  const { language, theme, setLanguage } = useUIStore()
  const { isLoading } = useAuthStore()
  const [toast, setToast] = React.useState<{ message: string; type: 'success' | 'error' } | null>(null)

  const handleNavigate = (sectionId: string) => {
    const element = document.getElementById(sectionId)
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' })
    }
  }

  const showToast = React.useCallback(({ message, type }: { message: string; type: 'success' | 'error' }) => {
    setToast({ message, type })
    setTimeout(() => setToast(null), 4000)
  }, [])

  // Apply theme and language settings
  useEffect(() => {
    document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr'
    document.documentElement.lang = language
    document.documentElement.className = theme
  }, [language, theme])

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <LoadingSpinner size="lg" />
      </div>
    )
  }

  return (
    <div className={`min-h-screen bg-gray-50 ${theme}`}>
      <Router>
        <motion.main
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="flex-1"
        >
          <Routes>
            {/* Public Routes */}
            <Route 
              path="/" 
              element={
                <MainPage 
                  language={language} 
                  setLanguage={setLanguage}
                  onNavigate={handleNavigate}
                  showToast={showToast}
                />
              } 
            />
            <Route 
              path="/agent/:id" 
              element={<AgentDetailPage />} 
            />
            
            {/* Authentication Routes */}
            <Route path="/auth/signin" element={<AuthPage mode="signin" />} />
            <Route path="/auth/signup" element={<AuthPage mode="signup" />} />
            <Route path="/auth/reset-password" element={<AuthPage mode="reset" />} />
            <Route path="/auth/callback" element={<AuthCallback />} />
            
            {/* Protected Routes */}
            <Route path="/dashboard" element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />
            <Route path="/portfolio" element={<ProtectedRoute><PortfolioPage /></ProtectedRoute>} />
            <Route path="/investment-advisor" element={<ProtectedRoute><InvestmentAdvisorPage /></ProtectedRoute>} />
            
            {/* Legacy Routes - Redirect to main page */}
            <Route path="/saas" element={<Navigate to="/" replace />} />
            <Route path="/investment" element={<Navigate to="/" replace />} />
            <Route path="/whitelabel" element={<Navigate to="/" replace />} />
            
            {/* 404 - Redirect to home */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </motion.main>
      </Router>

      {/* Global Toast Notifications */}
      <Toaster
        position={language === 'ar' ? 'top-left' : 'top-right'}
        toastOptions={{
          duration: 4000,
          className: 'text-sm',
          success: {
            style: {
              background: '#10B981',
              color: 'white',
            },
          },
          error: {
            style: {
              background: '#EF4444',
              color: 'white',
            },
          },
        }}
      />
    </div>
  )
}

// Protected Route Component
function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, isLoading } = useAuthStore()

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    )
  }

  if (!user) {
    return <Navigate to="/auth/signin" replace />
  }

  return <>{children}</>
}

// Main App Component with all providers
function App() {
  return (
    <ErrorBoundary>
      <QueryProvider>
        <AuthProvider>
          <AppContent />
        </AuthProvider>
      </QueryProvider>
    </ErrorBoundary>
  )
}

export default App