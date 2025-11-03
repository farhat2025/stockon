import React, { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Bell, 
  BellRing, 
  X, 
  Check, 
  CheckCheck, 
  Clock,
  AlertTriangle,
  Info,
  CheckCircle,
  XCircle,
  TrendingUp,
  Settings,
  Trash2
} from 'lucide-react'
import { useAuthStore } from '@/store'
import { supabase } from '@/lib/supabase'
import toast from 'react-hot-toast'

interface Notification {
  id: string
  user_id: string
  agent_id?: string
  notification_type: string
  title: string
  message: string
  data: any
  is_read: boolean
  priority: string
  created_at: string
  read_at?: string
  expires_at?: string
}

interface NotificationBellProps {
  className?: string
}

const NotificationBell: React.FC<NotificationBellProps> = ({ className = '' }) => {
  const { user } = useAuthStore()
  const [isOpen, setIsOpen] = useState(false)
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [unreadCount, setUnreadCount] = useState(0)
  const [loading, setLoading] = useState(false)
  const [preferences, setPreferences] = useState(null)

  const userId = user?.id || '11111111-1111-1111-1111-111111111111'

  useEffect(() => {
    if (userId) {
      loadNotifications()
      loadPreferences()
      setupRealtimeSubscription()
    }

    // Cleanup on unmount
    return () => {
      supabase.removeAllChannels()
    }
  }, [userId])

  const setupRealtimeSubscription = () => {
    // Subscribe to real-time notifications
    const channel = supabase
      .channel('notifications')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'real_time_notifications',
          filter: `user_id=eq.${userId}`
        },
        (payload) => {
          const newNotification = payload.new as Notification
          setNotifications(prev => [newNotification, ...prev])
          setUnreadCount(prev => prev + 1)
          
          // Show toast notification
          showToastNotification(newNotification)
        }
      )
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'real_time_notifications',
          filter: `user_id=eq.${userId}`
        },
        (payload) => {
          const updatedNotification = payload.new as Notification
          setNotifications(prev => 
            prev.map(n => n.id === updatedNotification.id ? updatedNotification : n)
          )
          
          if (updatedNotification.is_read) {
            setUnreadCount(prev => Math.max(0, prev - 1))
          }
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }

  const loadNotifications = async () => {
    setLoading(true)
    try {
      const { data, error } = await supabase.functions.invoke('notification-system', {
        body: { method: 'get', user_id: userId, limit: 50 }
      })

      if (error) throw error

      setNotifications(data?.notifications || [])
      setUnreadCount(data?.unread_count || 0)
    } catch (error: any) {
      console.error('Error loading notifications:', error)
      toast.error('Failed to load notifications')
    } finally {
      setLoading(false)
    }
  }

  const loadPreferences = async () => {
    try {
      const { data, error } = await supabase.functions.invoke('notification-system', {
        body: { method: 'preferences', user_id: userId }
      })

      if (error) throw error
      setPreferences(data?.preferences || null)
    } catch (error) {
      console.error('Error loading preferences:', error)
    }
  }

  const markAsRead = async (notificationId: string) => {
    try {
      const { error } = await supabase.functions.invoke('notification-system', {
        body: { method: 'mark-read', notification_id: notificationId, user_id: userId }
      })

      if (error) throw error

      setNotifications(prev => 
        prev.map(n => n.id === notificationId ? { ...n, is_read: true, read_at: new Date().toISOString() } : n)
      )
      setUnreadCount(prev => Math.max(0, prev - 1))
    } catch (error: any) {
      console.error('Error marking notification as read:', error)
      toast.error('Failed to mark notification as read')
    }
  }

  const markAllAsRead = async () => {
    try {
      const { error } = await supabase.functions.invoke('notification-system', {
        body: { method: 'mark-all-read', user_id: userId }
      })

      if (error) throw error

      setNotifications(prev => 
        prev.map(n => ({ ...n, is_read: true, read_at: new Date().toISOString() }))
      )
      setUnreadCount(0)
      toast.success('All notifications marked as read')
    } catch (error: any) {
      console.error('Error marking all as read:', error)
      toast.error('Failed to mark all as read')
    }
  }

  const showToastNotification = (notification: Notification) => {
    let icon = <Info className="h-5 w-5" />
    let bgColor = 'bg-blue-500'
    
    switch (notification.notification_type) {
      case 'success':
        icon = <CheckCircle className="h-5 w-5" />
        bgColor = 'bg-green-500'
        break
      case 'warning':
        icon = <AlertTriangle className="h-5 w-5" />
        bgColor = 'bg-yellow-500'
        break
      case 'error':
        icon = <XCircle className="h-5 w-5" />
        bgColor = 'bg-red-500'
        break
      case 'investment_alert':
        icon = <TrendingUp className="h-5 w-5" />
        bgColor = 'bg-purple-500'
        break
    }

    toast.custom(
      (t) => (
        <motion.div
          initial={{ opacity: 0, y: 50, scale: 0.3 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 20, scale: 0.5 }}
          className={`${bgColor} text-white px-6 py-3 rounded-lg shadow-lg flex items-center space-x-3 max-w-sm`}
        >
          {icon}
          <div className="flex-1">
            <p className="font-medium text-sm">{notification.title}</p>
            <p className="text-xs opacity-90">{notification.message}</p>
          </div>
          <button
            onClick={() => toast.dismiss(t.id)}
            className="text-white hover:text-gray-200"
          >
            <X className="h-4 w-4" />
          </button>
        </motion.div>
      ),
      {
        duration: 5000,
        position: 'top-right',
      }
    )
  }

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'success':
        return <CheckCircle className="h-5 w-5 text-green-600" />
      case 'warning':
        return <AlertTriangle className="h-5 w-5 text-yellow-600" />
      case 'error':
        return <XCircle className="h-5 w-5 text-red-600" />
      case 'investment_alert':
        return <TrendingUp className="h-5 w-5 text-purple-600" />
      case 'agent_update':
        return <Info className="h-5 w-5 text-blue-600" />
      case 'market_change':
        return <TrendingUp className="h-5 w-5 text-green-600" />
      default:
        return <Bell className="h-5 w-5 text-gray-600" />
    }
  }

  const formatTimeAgo = (dateString: string) => {
    const date = new Date(dateString)
    const now = new Date()
    const diffInMinutes = Math.floor((now.getTime() - date.getTime()) / (1000 * 60))
    
    if (diffInMinutes < 1) return 'Just now'
    if (diffInMinutes < 60) return `${diffInMinutes}m ago`
    
    const diffInHours = Math.floor(diffInMinutes / 60)
    if (diffInHours < 24) return `${diffInHours}h ago`
    
    const diffInDays = Math.floor(diffInHours / 24)
    return `${diffInDays}d ago`
  }

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'urgent':
        return 'border-l-red-500 bg-red-50'
      case 'high':
        return 'border-l-orange-500 bg-orange-50'
      case 'normal':
        return 'border-l-blue-500 bg-blue-50'
      case 'low':
        return 'border-l-gray-500 bg-gray-50'
      default:
        return 'border-l-gray-500 bg-white'
    }
  }

  return (
    <div className={`relative ${className}`}>
      {/* Notification Bell */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-2 text-gray-600 hover:text-gray-900 transition-colors"
      >
        {unreadCount > 0 ? (
          <BellRing className="h-6 w-6" />
        ) : (
          <Bell className="h-6 w-6" />
        )}
        
        {/* Unread Badge */}
        {unreadCount > 0 && (
          <motion.span
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center font-medium"
          >
            {unreadCount > 99 ? '99+' : unreadCount}
          </motion.span>
        )}
      </button>

      {/* Notification Dropdown */}
      <AnimatePresence>
        {isOpen && (
          <>
            {/* Backdrop */}
            <div
              className="fixed inset-0 z-40"
              onClick={() => setIsOpen(false)}
            />
            
            {/* Dropdown */}
            <motion.div
              initial={{ opacity: 0, y: 10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.95 }}
              className="absolute right-0 mt-2 w-80 bg-white rounded-lg shadow-lg border border-gray-200 z-50 max-h-96 overflow-hidden"
            >
              {/* Header */}
              <div className="px-4 py-3 border-b border-gray-200 flex items-center justify-between">
                <h3 className="text-lg font-semibold text-gray-900">Notifications</h3>
                <div className="flex items-center space-x-2">
                  {unreadCount > 0 && (
                    <button
                      onClick={markAllAsRead}
                      className="text-sm text-blue-600 hover:text-blue-800 flex items-center space-x-1"
                    >
                      <CheckCheck className="h-4 w-4" />
                      <span>Mark all read</span>
                    </button>
                  )}
                  <button
                    onClick={() => setIsOpen(false)}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>
              </div>

              {/* Notifications List */}
              <div className="max-h-80 overflow-y-auto">
                {loading ? (
                  <div className="flex items-center justify-center py-8">
                    <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
                  </div>
                ) : notifications.length > 0 ? (
                  <div className="divide-y divide-gray-100">
                    {notifications.map((notification) => (
                      <div
                        key={notification.id}
                        className={`px-4 py-3 cursor-pointer hover:bg-gray-50 transition-colors border-l-4 ${getPriorityColor(notification.priority)} ${
                          !notification.is_read ? 'bg-blue-50' : ''
                        }`}
                        onClick={() => markAsRead(notification.id)}
                      >
                        <div className="flex items-start space-x-3">
                          <div className="flex-shrink-0 mt-0.5">
                            {getNotificationIcon(notification.notification_type)}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between">
                              <p className={`text-sm font-medium truncate ${
                                !notification.is_read ? 'text-gray-900' : 'text-gray-700'
                              }`}>
                                {notification.title}
                              </p>
                              <div className="flex items-center space-x-1 ml-2">
                                {!notification.is_read && (
                                  <div className="h-2 w-2 bg-blue-600 rounded-full"></div>
                                )}
                                <Clock className="h-3 w-3 text-gray-400" />
                              </div>
                            </div>
                            <p className={`text-xs mt-1 ${
                              !notification.is_read ? 'text-gray-700' : 'text-gray-500'
                            }`}>
                              {notification.message}
                            </p>
                            <p className="text-xs text-gray-400 mt-1">
                              {formatTimeAgo(notification.created_at)}
                            </p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center py-12">
                    <Bell className="h-12 w-12 text-gray-300 mb-4" />
                    <p className="text-gray-500 text-sm">No notifications yet</p>
                  </div>
                )}
              </div>

              {/* Footer */}
              {notifications.length > 0 && (
                <div className="px-4 py-3 border-t border-gray-200 bg-gray-50">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-gray-500">
                      {notifications.length} notifications
                    </span>
                    <button className="text-xs text-blue-600 hover:text-blue-800 flex items-center space-x-1">
                      <Settings className="h-3 w-3" />
                      <span>Settings</span>
                    </button>
                  </div>
                </div>
              )}
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  )
}

export default NotificationBell