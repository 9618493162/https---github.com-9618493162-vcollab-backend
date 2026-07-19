import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useAuthStore } from '../store/authStore'
import { useUIStore } from '../store/uiStore'
import meetingsService from '../services/meetings'
import api from '../services/api'
import { Meeting } from '../types'
import {
  VideoCameraIcon,
  CalendarIcon,
  ClockIcon,
  UsersIcon,
  ChartBarIcon,
  FolderIcon,
  DocumentTextIcon,
  ArrowTrendingUpIcon,
  SparklesIcon,
  PlayIcon,
  PlusIcon,
  ArrowRightIcon,
  ClipboardDocumentIcon,
  ShareIcon,
} from '@heroicons/react/24/outline'
import {
  VideoCameraIcon as VideoSolidIcon,
  ClockIcon as ClockSolidIcon,
  UserGroupIcon as UsersSolidIcon,
} from '@heroicons/react/24/solid'

export default function Dashboard() {
  const navigate = useNavigate()
  const { user, syncSession } = useAuthStore()
  const { showToast, setLoading } = useUIStore()
  const [meetings, setMeetings] = useState<Meeting[]>([])
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [meetingTitle, setMeetingTitle] = useState('')
  const [showJoinModal, setShowJoinModal] = useState(false)
  const [joinMeetingId, setJoinMeetingId] = useState('')
  const [joinPasscode, setJoinPasscode] = useState('')
  const [errorDetails, setErrorDetails] = useState<string | null>(null)
  const [debugInfo, setDebugInfo] = useState<string | null>(null)

  useEffect(() => {
    const init = async () => {
      await syncSession()
      await loadMeetings()
    }
    init()
  }, [syncSession])

  const loadMeetings = async () => {
    try {
      setLoading(true)
      const data = await meetingsService.getMeetings()
      setMeetings(data)
    } catch (error) {
      showToast({
        type: 'error',
        message: 'Failed to load meetings',
      })
    } finally {
      setLoading(false)
    }
  }

  const handleCopyMeetingLink = async (meetingId: string, e: React.MouseEvent) => {
    e.stopPropagation() // Prevent navigating to meeting
    const meetingLink = `${window.location.origin}/meeting-livekit/${meetingId}`
    
    try {
      await navigator.clipboard.writeText(meetingLink)
      showToast({
        type: 'success',
        message: 'Meeting link copied to clipboard!',
      })
    } catch (err) {
      showToast({
        type: 'error',
        message: 'Failed to copy link',
      })
    }
  }

  const handleCopyMeetingId = async (meetingId: string, e: React.MouseEvent) => {
    e.stopPropagation() // Prevent navigating to meeting
    
    try {
      await navigator.clipboard.writeText(meetingId)
      showToast({
        type: 'success',
        message: 'Meeting ID copied to clipboard!',
      })
    } catch (err) {
      showToast({
        type: 'error',
        message: 'Failed to copy ID',
      })
    }
  }

  const handleCreateMeeting = async (e: React.FormEvent) => {
    e.preventDefault()
    
    try {
      setLoading(true)
      setErrorDetails(null) // Clear previous error
      
      // Log for debugging
      console.log('🔧 API Base URL:', api.defaults.baseURL)
      console.log('🔧 Auth Token:', localStorage.getItem('accessToken') ? 'Present' : 'Missing')
      
      const result = await meetingsService.createMeeting({
        title: meetingTitle || 'Quick Meeting',
        type: 'instant',
      })
      
      const meetingId = result.meeting.meetingId
      const meetingLink = `${window.location.origin}/meeting-livekit/${meetingId}`
      
      showToast({
        type: 'success',
        message: `Meeting created! ID: ${meetingId}`,
      })
      
      // Copy meeting link to clipboard
      try {
        await navigator.clipboard.writeText(meetingLink)
        showToast({
          type: 'success',
          message: 'Meeting link copied to clipboard!',
        })
      } catch (err) {
        console.warn('Failed to copy to clipboard:', err)
      }
      
      setShowCreateModal(false)
      setMeetingTitle('')
      
      // Use LiveKit meeting room
      navigate(`/meeting-livekit/${meetingId}`)
    } catch (error: any) {
      console.error('Failed to create meeting:', error)
      console.error('Error response:', error.response)
      console.error('Error data:', error.response?.data)
      
      // Show detailed error in visible box
      const errorText = [
        `❌ ERROR CREATING MEETING`,
        ``,
        `Status: ${error.response?.status || 'Unknown'}`,
        `Message: ${error.response?.data?.message || error.message || 'Unknown error'}`,
        `URL: ${error.config?.url || 'Unknown'}`,
        `Base URL: ${error.config?.baseURL || 'Unknown'}`,
        `Auth Token: ${localStorage.getItem('accessToken') ? 'Present' : 'Missing'}`,
        ``,
        `Time: ${new Date().toLocaleString()}`
      ].join('\n')
      
      setErrorDetails(errorText)
      alert(errorText)
      
      showToast({
        type: 'error',
        message: error.response?.data?.message || error.message || 'Failed to create meeting',
      })
    } finally {
      setLoading(false)
    }
  }

  const handleShowDebug = () => {
    const info = [
      `🔍 DEBUG INFORMATION`,
      ``,
      `Current Time: ${new Date().toLocaleString()}`,
      `Current URL: ${window.location.href}`,
      `API Base URL: ${api.defaults.baseURL || 'Not set'}`,
      `Auth Token: ${localStorage.getItem('accessToken') ? 'Present (length: ' + (localStorage.getItem('accessToken')?.length || 0) + ')' : 'Missing'}`,
      `User: ${user?.email || 'Not logged in'}`,
      `User ID: ${user?.id || 'N/A'}`,
      ``,
      `LocalStorage Keys: ${Object.keys(localStorage).join(', ')}`,
    ].join('\n')
    
    setDebugInfo(info)
    alert(info)
  }

  const handleRefreshSession = async () => {
    try {
      setLoading(true)
      showToast({
        type: 'info',
        message: 'Refreshing session...',
      })
      
      // Force logout and redirect to login
      await useAuthStore.getState().logout()
      
      showToast({
        type: 'success',
        message: 'Please log in again',
      })
      
      navigate('/login')
    } catch (error) {
      showToast({
        type: 'error',
        message: 'Failed to refresh session',
      })
    } finally {
      setLoading(false)
    }
  }

  const handleJoinMeeting = () => {
    setShowJoinModal(true)
  }

  const handleJoinSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!joinMeetingId.trim()) {
      showToast({
        type: 'error',
        message: 'Please enter a meeting ID',
      })
      return
    }

    try {
      setLoading(true)
      await meetingsService.joinMeeting(joinMeetingId, joinPasscode)
      
      showToast({
        type: 'success',
        message: 'Joining meeting...',
      })
      
      setShowJoinModal(false)
      setJoinMeetingId('')
      setJoinPasscode('')
      
      // Use LiveKit meeting room
      navigate(`/meeting-livekit/${joinMeetingId}`)
    } catch (error: any) {
      showToast({
        type: 'error',
        message: error.response?.data?.message || 'Failed to join meeting',
      })
    } finally {
      setLoading(false)
    }
  }

  const upcomingMeetings = meetings.filter(m => m.status === 'scheduled').slice(0, 3)
  const recentMeetings = meetings.slice(0, 4)
  const activeMeetings = meetings.filter(m => m.status === 'active')

  const stats = [
    {
      label: 'Total Meetings',
      value: meetings.length,
      change: '+12%',
      trend: 'up',
      icon: VideoSolidIcon,
      color: 'blue',
    },
    {
      label: 'This Week',
      value: meetings.filter(m => {
        const weekAgo = new Date()
        weekAgo.setDate(weekAgo.getDate() - 7)
        return new Date(m.createdAt) > weekAgo
      }).length,
      change: '+8%',
      trend: 'up',
      icon: ClockSolidIcon,
      color: 'green',
    },
    {
      label: 'Active Now',
      value: activeMeetings.length,
      change: activeMeetings.length > 0 ? 'Live' : 'None',
      trend: activeMeetings.length > 0 ? 'up' : 'neutral',
      icon: UsersSolidIcon,
      color: 'orange',
    },
    {
      label: 'Total Hours',
      value: Math.floor(meetings.length * 0.75),
      change: '+15%',
      trend: 'up',
      icon: ChartBarIcon,
      color: 'purple',
    },
  ]

  const quickActions = [
    {
      title: 'New Meeting',
      description: 'Start an instant meeting',
      icon: VideoCameraIcon,
      gradient: 'from-blue-600 to-indigo-600',
      action: () => setShowCreateModal(true),
    },
    {
      title: 'Join Meeting',
      description: 'Enter meeting ID',
      icon: PlayIcon,
      gradient: 'from-green-600 to-emerald-600',
      action: handleJoinMeeting,
    },
    {
      title: 'Schedule',
      description: 'Plan for later',
      icon: CalendarIcon,
      gradient: 'from-purple-600 to-pink-600',
      action: () => navigate('/calendar'),
    },
    {
      title: 'Whiteboard',
      description: 'Collaborate visually',
      icon: DocumentTextIcon,
      gradient: 'from-orange-600 to-red-600',
      action: () => navigate('/whiteboard'),
    },
  ]

  return (
    <div className="p-6 max-w-[1600px] mx-auto">
      {/* Error Display Box */}
      {errorDetails && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6 bg-red-50 dark:bg-red-900/20 border-2 border-red-500 rounded-2xl p-6"
        >
          <div className="flex items-start justify-between mb-4">
            <h3 className="text-lg font-bold text-red-700 dark:text-red-400">
              ⚠️ Error Details
            </h3>
            <button
              onClick={() => setErrorDetails(null)}
              className="text-red-600 hover:text-red-800 dark:text-red-400 dark:hover:text-red-200 font-bold"
            >
              ✕
            </button>
          </div>
          <pre className="text-sm text-red-900 dark:text-red-100 whitespace-pre-wrap font-mono bg-white dark:bg-red-950 p-4 rounded-lg overflow-x-auto">
            {errorDetails}
          </pre>
          <button
            onClick={() => navigator.clipboard.writeText(errorDetails)}
            className="mt-4 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg font-medium transition"
          >
            Copy Error Details
          </button>
        </motion.div>
      )}

      {/* Debug Info Box */}
      {debugInfo && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6 bg-blue-50 dark:bg-blue-900/20 border-2 border-blue-500 rounded-2xl p-6"
        >
          <div className="flex items-start justify-between mb-4">
            <h3 className="text-lg font-bold text-blue-700 dark:text-blue-400">
              🔍 Debug Information
            </h3>
            <button
              onClick={() => setDebugInfo(null)}
              className="text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-200 font-bold"
            >
              ✕
            </button>
          </div>
          <pre className="text-sm text-blue-900 dark:text-blue-100 whitespace-pre-wrap font-mono bg-white dark:bg-blue-950 p-4 rounded-lg overflow-x-auto">
            {debugInfo}
          </pre>
          <button
            onClick={() => navigator.clipboard.writeText(debugInfo)}
            className="mt-4 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition"
          >
            Copy Debug Info
          </button>
        </motion.div>
      )}

      {/* Welcome Header */}
      <div className="mb-8">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-between"
        >
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
              Welcome back, {user?.fullName?.split(' ')[0] || 'there'}! 👋
            </h1>
            <p className="text-gray-600 dark:text-gray-400">
              {new Date().toLocaleDateString('en-US', { 
                weekday: 'long', 
                year: 'numeric', 
                month: 'long', 
                day: 'numeric' 
              })}
            </p>
          </div>
          <button
            onClick={() => setShowCreateModal(true)}
            className="hidden md:flex items-center space-x-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white px-6 py-3 rounded-xl font-semibold shadow-lg shadow-blue-500/25 transition"
          >
            <PlusIcon className="w-5 h-5" />
            <span>Start Meeting</span>
          </button>
          <div className="hidden md:flex items-center space-x-2">
            <button
              onClick={handleRefreshSession}
              className="flex items-center space-x-2 bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg font-medium transition"
              title="Refresh your login session"
            >
              🔄 Refresh Login
            </button>
            <button
              onClick={handleShowDebug}
              className="flex items-center space-x-2 bg-gray-600 hover:bg-gray-700 text-white px-4 py-2 rounded-lg font-medium transition"
              title="Show debug information"
            >
              🔍 Debug
            </button>
          </div>
        </motion.div>
      </div>

      {/* Stats Grid */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8"
      >
        {stats.map((stat) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.1 }}
            className="bg-white dark:bg-gray-800 rounded-2xl p-6 border border-gray-200 dark:border-gray-700 hover:shadow-lg transition-shadow"
          >
            <div className="flex items-start justify-between mb-4">
              <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${
                stat.color === 'blue' ? 'from-blue-500 to-blue-600' :
                stat.color === 'green' ? 'from-green-500 to-green-600' :
                stat.color === 'orange' ? 'from-orange-500 to-orange-600' :
                'from-purple-500 to-purple-600'
              } flex items-center justify-center`}>
                <stat.icon className="w-6 h-6 text-white" />
              </div>
              <div className={`flex items-center space-x-1 text-sm font-medium ${
                stat.trend === 'up' ? 'text-green-600 dark:text-green-400' : 'text-gray-500 dark:text-gray-400'
              }`}>
                {stat.trend === 'up' && <ArrowTrendingUpIcon className="w-4 h-4" />}
                <span>{stat.change}</span>
              </div>
            </div>
            <p className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-1">
              {stat.label}
            </p>
            <p className="text-3xl font-bold text-gray-900 dark:text-white">
              {stat.value}
            </p>
          </motion.div>
        ))}
      </motion.div>

      {/* Quick Actions */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="mb-8"
      >
        <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {quickActions.map((action) => (
            <motion.button
              key={action.title}
              whileHover={{ scale: 1.02, y: -4 }}
              whileTap={{ scale: 0.98 }}
              onClick={action.action}
              className="bg-white dark:bg-gray-800 rounded-2xl p-6 border border-gray-200 dark:border-gray-700 hover:shadow-xl transition-all text-left group"
            >
              <div className={`w-12 h-12 rounded-xl bg-gradient-to-r ${action.gradient} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                <action.icon className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-1">
                {action.title}
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                {action.description}
              </p>
            </motion.button>
          ))}
        </div>
      </motion.div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column - Meetings */}
        <div className="lg:col-span-2 space-y-6">
          {/* Upcoming Meetings */}
          {upcomingMeetings.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="bg-white dark:bg-gray-800 rounded-2xl p-6 border border-gray-200 dark:border-gray-700"
            >
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                  Upcoming Meetings
                </h2>
                <button
                  onClick={() => navigate('/calendar')}
                  className="text-sm text-blue-600 dark:text-blue-400 hover:underline font-medium"
                >
                  View All
                </button>
              </div>
              <div className="space-y-3">
                {upcomingMeetings.map((meeting) => (
                  <motion.div
                    key={meeting.id}
                    whileHover={{ x: 4 }}
                    onClick={() => navigate(`/meeting-livekit/${meeting.meetingId}`)}
                    className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700/50 rounded-xl cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-700 transition"
                  >
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-500 rounded-lg flex items-center justify-center">
                        <VideoCameraIcon className="w-5 h-5 text-white" />
                      </div>
                      <div>
                        <p className="font-semibold text-gray-900 dark:text-white">
                          {meeting.title}
                        </p>
                        <p className="text-sm text-gray-500 dark:text-gray-400">
                          {new Date(meeting.createdAt).toLocaleTimeString()}
                        </p>
                      </div>
                    </div>
                    <ArrowRightIcon className="w-5 h-5 text-gray-400" />
                  </motion.div>
                ))}
              </div>
            </motion.div>
          )}

          {/* Recent Meetings */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="bg-white dark:bg-gray-800 rounded-2xl p-6 border border-gray-200 dark:border-gray-700"
          >
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                Recent Meetings
              </h2>
              <button
                onClick={() => navigate('/meetings')}
                className="text-sm text-blue-600 dark:text-blue-400 hover:underline font-medium"
              >
                View All
              </button>
            </div>

            {recentMeetings.length === 0 ? (
              <div className="text-center py-12">
                <VideoCameraIcon className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600 dark:text-gray-400 mb-4">
                  No meetings yet. Start your first meeting!
                </p>
                <button
                  onClick={() => setShowCreateModal(true)}
                  className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-6 py-3 rounded-xl font-semibold hover:shadow-lg transition"
                >
                  Create Your First Meeting
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {recentMeetings.map((meeting) => (
                  <motion.div
                    key={meeting.id}
                    whileHover={{ scale: 1.02 }}
                    onClick={() => navigate(`/meeting-livekit/${meeting.meetingId}`)}
                    className="p-4 bg-gray-50 dark:bg-gray-700/50 rounded-xl cursor-pointer hover:shadow-md transition border border-gray-200 dark:border-gray-600"
                  >
                    <div className="flex items-start justify-between mb-3">
                      <h3 className="font-semibold text-gray-900 dark:text-white line-clamp-1">
                        {meeting.title}
                      </h3>
                      <span className={`px-2 py-1 text-xs rounded-full font-medium ${
                        meeting.status === 'active'
                          ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400'
                          : meeting.status === 'ended'
                          ? 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-400'
                          : 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400'
                      }`}>
                        {meeting.status}
                      </span>
                    </div>
                    <div className="flex items-center justify-between mb-3">
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        ID: {meeting.meetingId}
                      </p>
                      <button
                        onClick={(e) => handleCopyMeetingId(meeting.meetingId, e)}
                        className="p-1 hover:bg-gray-200 dark:hover:bg-gray-600 rounded transition"
                        title="Copy Meeting ID"
                      >
                        <ClipboardDocumentIcon className="w-4 h-4 text-gray-500 dark:text-gray-400" />
                      </button>
                    </div>
                    <div className="flex items-center justify-between">
                      <p className="text-xs text-gray-500 dark:text-gray-500">
                        {new Date(meeting.createdAt).toLocaleDateString()}
                      </p>
                      <button
                        onClick={(e) => handleCopyMeetingLink(meeting.meetingId, e)}
                        className="flex items-center gap-1 px-2 py-1 text-xs bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 rounded hover:bg-blue-200 dark:hover:bg-blue-900/50 transition"
                        title="Copy Meeting Link"
                      >
                        <ShareIcon className="w-3 h-3" />
                        Share
                      </button>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </motion.div>
        </div>

        {/* Right Column - Sidebar Widgets */}
        <div className="space-y-6">
          {/* AI Assistant Card */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-gradient-to-br from-purple-600 to-pink-600 rounded-2xl p-6 text-white"
          >
            <div className="flex items-center space-x-3 mb-4">
              <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center backdrop-blur-sm">
                <SparklesIcon className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-bold text-lg">AI Assistant</h3>
                <p className="text-sm text-purple-100">Smart meeting help</p>
              </div>
            </div>
            <p className="text-sm text-purple-100 mb-4">
              Get AI-powered insights, meeting summaries, and productivity tips.
            </p>
            <button
              onClick={() => navigate('/ai-assistant')}
              className="w-full bg-white/20 hover:bg-white/30 backdrop-blur-sm text-white py-2 rounded-lg font-medium transition"
            >
              Try AI Features
            </button>
          </motion.div>

          {/* Quick Stats */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4 }}
            className="bg-white dark:bg-gray-800 rounded-2xl p-6 border border-gray-200 dark:border-gray-700"
          >
            <h3 className="font-bold text-gray-900 dark:text-white mb-4">
              This Week's Activity
            </h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900/30 rounded-lg flex items-center justify-center">
                    <VideoCameraIcon className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                  </div>
                  <span className="text-sm text-gray-700 dark:text-gray-300">Meetings</span>
                </div>
                <span className="font-bold text-gray-900 dark:text-white">
                  {meetings.filter(m => {
                    const weekAgo = new Date()
                    weekAgo.setDate(weekAgo.getDate() - 7)
                    return new Date(m.createdAt) > weekAgo
                  }).length}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-green-100 dark:bg-green-900/30 rounded-lg flex items-center justify-center">
                    <ClockIcon className="w-5 h-5 text-green-600 dark:text-green-400" />
                  </div>
                  <span className="text-sm text-gray-700 dark:text-gray-300">Total Hours</span>
                </div>
                <span className="font-bold text-gray-900 dark:text-white">
                  {Math.floor(meetings.length * 0.75)}h
                </span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-purple-100 dark:bg-purple-900/30 rounded-lg flex items-center justify-center">
                    <UsersIcon className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                  </div>
                  <span className="text-sm text-gray-700 dark:text-gray-300">Participants</span>
                </div>
                <span className="font-bold text-gray-900 dark:text-white">
                  {meetings.length * 3}
                </span>
              </div>
            </div>
          </motion.div>

          {/* Storage */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.5 }}
            className="bg-white dark:bg-gray-800 rounded-2xl p-6 border border-gray-200 dark:border-gray-700"
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-gray-900 dark:text-white">Storage</h3>
              <FolderIcon className="w-5 h-5 text-gray-400" />
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-600 dark:text-gray-400">Used</span>
                <span className="font-semibold text-gray-900 dark:text-white">
                  2.4 GB / 100 GB
                </span>
              </div>
              <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                <div className="bg-gradient-to-r from-blue-600 to-indigo-600 h-2 rounded-full" style={{ width: '2.4%' }}></div>
              </div>
              <button
                onClick={() => navigate('/files')}
                className="w-full mt-3 text-sm text-blue-600 dark:text-blue-400 hover:underline font-medium"
              >
                Manage Files →
              </button>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Create Meeting Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="bg-white dark:bg-gray-800 rounded-2xl p-8 max-w-md w-full shadow-2xl border border-gray-200 dark:border-gray-700"
          >
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">
              Create New Meeting
            </h2>
            <form onSubmit={handleCreateMeeting} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Meeting Title (Optional)
                </label>
                <input
                  type="text"
                  value={meetingTitle}
                  onChange={(e) => setMeetingTitle(e.target.value)}
                  className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 dark:text-white transition"
                  placeholder="Quick Team Sync"
                />
              </div>
              
              <div className="flex space-x-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="flex-1 px-4 py-3 border border-gray-300 dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-900 dark:text-white rounded-xl transition font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white px-4 py-3 rounded-xl transition font-medium shadow-lg shadow-blue-500/25"
                >
                  Start Meeting
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}

      {/* Join Meeting Modal */}
      {showJoinModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="bg-white dark:bg-gray-800 rounded-2xl p-8 max-w-md w-full shadow-2xl border border-gray-200 dark:border-gray-700"
          >
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">
              Join Meeting
            </h2>
            <form onSubmit={handleJoinSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Meeting ID *
                </label>
                <input
                  type="text"
                  value={joinMeetingId}
                  onChange={(e) => setJoinMeetingId(e.target.value)}
                  className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 dark:text-white transition"
                  placeholder="Enter 6-digit code"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Passcode (if required)
                </label>
                <input
                  type="password"
                  value={joinPasscode}
                  onChange={(e) => setJoinPasscode(e.target.value)}
                  className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 dark:text-white transition"
                  placeholder="Optional"
                />
              </div>
              
              <div className="flex space-x-3 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setShowJoinModal(false)
                    setJoinMeetingId('')
                    setJoinPasscode('')
                  }}
                  className="flex-1 px-4 py-3 border border-gray-300 dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-900 dark:text-white rounded-xl transition font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white px-4 py-3 rounded-xl transition font-medium shadow-lg shadow-green-500/25"
                >
                  Join Now
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  )
}
