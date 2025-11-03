import React, { useState, useEffect } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Eye, EyeOff, Mail, Lock, User, ArrowRight, Github } from 'lucide-react'
import { useAuth } from '@/contexts/AuthContext'
import { useUIStore } from '@/store'
import { LoadingSpinner } from '@/components/ui/LoadingSpinner'
import toast from 'react-hot-toast'

interface AuthPageProps {
  mode: 'signin' | 'signup' | 'reset'
}

export function AuthPage({ mode }: AuthPageProps) {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const { user, signIn, signUp, signInWithOAuth, resetPassword, loading } = useAuth()
  const { language } = useUIStore()

  const [formData, setFormData] = useState({
    email: '',
    password: '',
    confirmPassword: '',
    fullName: '',
    acceptTerms: false
  })
  const [showPassword, setShowPassword] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)

  // Redirect if already authenticated
  useEffect(() => {
    if (user && !loading) {
      const redirectTo = searchParams.get('redirect') || '/dashboard'
      navigate(redirectTo, { replace: true })
    }
  }, [user, loading, navigate, searchParams])

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)

    try {
      if (mode === 'signin') {
        const { error } = await signIn(formData.email, formData.password)
        if (!error) {
          const redirectTo = searchParams.get('redirect') || '/dashboard'
          navigate(redirectTo, { replace: true })
        }
      } else if (mode === 'signup') {
        if (formData.password !== formData.confirmPassword) {
          toast.error('Passwords do not match')
          return
        }
        if (!formData.acceptTerms) {
          toast.error('Please accept the terms and conditions')
          return
        }
        
        const { error } = await signUp(formData.email, formData.password, {
          full_name: formData.fullName
        })
        
        if (!error) {
          toast.success('Account created! Please check your email to verify.')
          navigate('/auth/signin')
        }
      } else if (mode === 'reset') {
        const { error } = await resetPassword(formData.email)
        if (!error) {
          navigate('/auth/signin')
        }
      }
    } catch (error: any) {
      toast.error(error.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleOAuth = async (provider: 'google' | 'github') => {
    const { error } = await signInWithOAuth(provider)
    if (error) {
      toast.error(error.message)
    }
  }

  const content = {
    signin: {
      title: { ar: 'تسجيل الدخول', en: 'Sign In' },
      subtitle: { ar: 'مرحباً بعودتك إلى STOCKON', en: 'Welcome back to STOCKON' },
      submitText: { ar: 'تسجيل الدخول', en: 'Sign In' },
      footerText: { ar: 'ليس لديك حساب؟', en: "Don't have an account?" },
      footerLink: { ar: 'إنشاء حساب', en: 'Sign up' },
      footerTo: '/auth/signup'
    },
    signup: {
      title: { ar: 'إنشاء حساب جديد', en: 'Create Account' },
      subtitle: { ar: 'انضم إلى مجتمع STOCKON', en: 'Join the STOCKON community' },
      submitText: { ar: 'إنشاء الحساب', en: 'Create Account' },
      footerText: { ar: 'لديك حساب بالفعل؟', en: 'Already have an account?' },
      footerLink: { ar: 'تسجيل الدخول', en: 'Sign in' },
      footerTo: '/auth/signin'
    },
    reset: {
      title: { ar: 'إعادة تعيين كلمة المرور', en: 'Reset Password' },
      subtitle: { ar: 'أدخل بريدك الإلكتروني لإعادة تعيين كلمة المرور', en: 'Enter your email to reset your password' },
      submitText: { ar: 'إرسال رابط الإعادة', en: 'Send Reset Link' },
      footerText: { ar: 'تذكرت كلمة المرور؟', en: 'Remember your password?' },
      footerLink: { ar: 'تسجيل الدخول', en: 'Sign in' },
      footerTo: '/auth/signin'
    }
  }

  const currentContent = content[mode]

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <LoadingSpinner size="lg" />
      </div>
    )
  }

  return (
    <div className={`min-h-screen flex ${language === 'ar' ? 'rtl' : 'ltr'}`} dir={language === 'ar' ? 'rtl' : 'ltr'}>
      {/* Left side - Form */}
      <div className="flex-1 flex items-center justify-center px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-md w-full space-y-8"
        >
          <div className="text-center">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.2 }}
              className="mx-auto w-16 h-16 bg-gradient-to-r from-purple-600 to-blue-600 rounded-xl flex items-center justify-center mb-6"
            >
              <span className="text-white font-bold text-2xl">S</span>
            </motion.div>
            <h2 className="text-3xl font-bold text-gray-900">
              {currentContent.title[language]}
            </h2>
            <p className="mt-2 text-gray-600">
              {currentContent.subtitle[language]}
            </p>
          </div>

          <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
            <div className="space-y-4">
              {mode === 'signup' && (
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.3 }}
                >
                  <label htmlFor="fullName" className="sr-only">
                    {language === 'ar' ? 'الاسم الكامل' : 'Full Name'}
                  </label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                    <input
                      id="fullName"
                      name="fullName"
                      type="text"
                      value={formData.fullName}
                      onChange={handleInputChange}
                      className="appearance-none relative block w-full px-12 py-3 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-lg focus:outline-none focus:ring-purple-500 focus:border-purple-500 focus:z-10"
                      placeholder={language === 'ar' ? 'الاسم الكامل' : 'Full Name'}
                      required
                    />
                  </div>
                </motion.div>
              )}

              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.4 }}
              >
                <label htmlFor="email" className="sr-only">
                  {language === 'ar' ? 'البريد الإلكتروني' : 'Email address'}
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <input
                    id="email"
                    name="email"
                    type="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    className="appearance-none relative block w-full px-12 py-3 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-lg focus:outline-none focus:ring-purple-500 focus:border-purple-500 focus:z-10"
                    placeholder={language === 'ar' ? 'البريد الإلكتروني' : 'Email address'}
                    required
                  />
                </div>
              </motion.div>

              {mode !== 'reset' && (
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.5 }}
                >
                  <label htmlFor="password" className="sr-only">
                    {language === 'ar' ? 'كلمة المرور' : 'Password'}
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                    <input
                      id="password"
                      name="password"
                      type={showPassword ? 'text' : 'password'}
                      value={formData.password}
                      onChange={handleInputChange}
                      className="appearance-none relative block w-full px-12 py-3 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-lg focus:outline-none focus:ring-purple-500 focus:border-purple-500 focus:z-10"
                      placeholder={language === 'ar' ? 'كلمة المرور' : 'Password'}
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                    >
                      {showPassword ? (
                        <EyeOff className="w-5 h-5" />
                      ) : (
                        <Eye className="w-5 h-5" />
                      )}
                    </button>
                  </div>
                </motion.div>
              )}

              {mode === 'signup' && (
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.6 }}
                >
                  <label htmlFor="confirmPassword" className="sr-only">
                    {language === 'ar' ? 'تأكيد كلمة المرور' : 'Confirm Password'}
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                    <input
                      id="confirmPassword"
                      name="confirmPassword"
                      type="password"
                      value={formData.confirmPassword}
                      onChange={handleInputChange}
                      className="appearance-none relative block w-full px-12 py-3 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-lg focus:outline-none focus:ring-purple-500 focus:border-purple-500 focus:z-10"
                      placeholder={language === 'ar' ? 'تأكيد كلمة المرور' : 'Confirm Password'}
                      required
                    />
                  </div>
                </motion.div>
              )}
            </div>

            {mode === 'signup' && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.7 }}
                className="flex items-center"
              >
                <input
                  id="acceptTerms"
                  name="acceptTerms"
                  type="checkbox"
                  checked={formData.acceptTerms}
                  onChange={handleInputChange}
                  className="h-4 w-4 text-purple-600 focus:ring-purple-500 border-gray-300 rounded"
                  required
                />
                <label htmlFor="acceptTerms" className="ml-2 block text-sm text-gray-700">
                  {language === 'ar' 
                    ? 'أوافق على الشروط والأحكام' 
                    : 'I agree to the Terms and Conditions'
                  }
                </label>
              </motion.div>
            )}

            {mode === 'signin' && (
              <div className="flex items-center justify-between">
                <Link
                  to="/auth/reset-password"
                  className="text-sm text-purple-600 hover:text-purple-500"
                >
                  {language === 'ar' ? 'نسيت كلمة المرور؟' : 'Forgot your password?'}
                </Link>
              </div>
            )}

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.8 }}
            >
              <button
                type="submit"
                disabled={isSubmitting}
                className="group relative w-full flex justify-center py-3 px-4 border border-transparent text-sm font-medium rounded-lg text-white bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
              >
                {isSubmitting ? (
                  <LoadingSpinner size="sm" />
                ) : (
                  <span className="flex items-center">
                    {currentContent.submitText[language]}
                    <ArrowRight className="ml-2 w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </span>
                )}
              </button>
            </motion.div>

            {mode !== 'reset' && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.9 }}
              >
                <div className="relative">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-gray-300" />
                  </div>
                  <div className="relative flex justify-center text-sm">
                    <span className="px-2 bg-white text-gray-500">
                      {language === 'ar' ? 'أو' : 'Or'}
                    </span>
                  </div>
                </div>

                <div className="mt-6 grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => handleOAuth('google')}
                    className="w-full inline-flex justify-center py-2 px-4 border border-gray-300 rounded-lg shadow-sm text-sm font-medium text-gray-500 bg-white hover:bg-gray-50 transition-colors"
                  >
                    <svg className="w-5 h-5" viewBox="0 0 24 24">
                      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                      <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                    </svg>
                    <span className="ml-2">Google</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleOAuth('github')}
                    className="w-full inline-flex justify-center py-2 px-4 border border-gray-300 rounded-lg shadow-sm text-sm font-medium text-gray-500 bg-white hover:bg-gray-50 transition-colors"
                  >
                    <Github className="w-5 h-5" />
                    <span className="ml-2">GitHub</span>
                  </button>
                </div>
              </motion.div>
            )}
          </form>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1 }}
            className="text-center"
          >
            <p className="text-sm text-gray-600">
              {currentContent.footerText[language]}{' '}
              <Link
                to={currentContent.footerTo}
                className="font-medium text-purple-600 hover:text-purple-500"
              >
                {currentContent.footerLink[language]}
              </Link>
            </p>
          </motion.div>
        </motion.div>
      </div>

      {/* Right side - Hero/Branding */}
      <div className="hidden lg:flex lg:flex-1 bg-gradient-to-br from-purple-600 via-blue-600 to-purple-700 relative overflow-hidden">
        <div className="flex items-center justify-center relative z-10 p-12">
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.5, duration: 0.8 }}
            className="text-center text-white"
          >
            <h1 className="text-4xl font-bold mb-6">
              {language === 'ar' 
                ? 'مرحباً بك في STOCKON' 
                : 'Welcome to STOCKON'
              }
            </h1>
            <p className="text-xl opacity-90 mb-8">
              {language === 'ar'
                ? 'منصة الوكلاء الذكية الرائدة في الشرق الأوسط'
                : 'The leading AI agent marketplace platform'
              }
            </p>
            <div className="grid grid-cols-1 gap-6 text-left">
              <div className="flex items-center space-x-3">
                <div className="w-2 h-2 bg-white rounded-full"></div>
                <span>140+ AI Agents Ready</span>
              </div>
              <div className="flex items-center space-x-3">
                <div className="w-2 h-2 bg-white rounded-full"></div>
                <span>Tokenized Ownership</span>
              </div>
              <div className="flex items-center space-x-3">
                <div className="w-2 h-2 bg-white rounded-full"></div>
                <span>Real-time Profit Sharing</span>
              </div>
            </div>
          </motion.div>
        </div>
        
        {/* Background decorative elements */}
        <div className="absolute inset-0 opacity-20">
          <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-white rounded-full filter blur-3xl"></div>
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-blue-300 rounded-full filter blur-3xl"></div>
        </div>
      </div>
    </div>
  )
}

export default AuthPage