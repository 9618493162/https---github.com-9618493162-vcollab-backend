import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useAuthStore } from '../store/authStore'
import { useUIStore } from '../store/uiStore'
import meetingsService from '../services/meetings'
import { Meeting } from '../types'
import {
  PlusIcon,
  VideoCameraIcon,
  ArrowRightOnRectangleIcon,
} from '@heroicons/react/24/outline'

export default function Dashboard() {
  const navigate = useNavigate()
  const { user, logout } = useAuthStore()
  const { showToast, setLoading } = useUIStore()
  const [meetings, setMeetings] = useState<Meeting[]>([])
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [meetingTitle, setMeetingTitle] = useState('')

  useEffect(() => {
    loadMeetings()
  }, [])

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

  const handleCreateMeeting = async (e: React.FormEvent) => {
    e.preventDefault()
    
    try {
      setLoading(true)
      const result = await meetingsService.createMeeting({
        title: meetingTitle || 'Quick Meeting',
        type: 'instant',
      })
      
      showToast({
        type: 'success',
        message: 'Meeting created successfully!',
      })
      
      setShowCreateModal(false)
      setMeetingTitle('')
      
      // Join the meeting
      navigate(`/meeting/${result.meeting.meetingId}`)
    } catch (error: any) {
      showToast({
        type: 'error',
        message: error.response?.data?.message || 'Failed to create meeting',
      })
    } finally {
      setLoading(false)
    }
  }

  const handleLogout = async () => {
    await logout()
    navigate('/login')
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-lg">V</span>
              </div>
              <span className="text-xl font-bold text-gray-900">VCollab</span>
            </div>

            <div className="flex items-center space-x-4">
              <div className="text-sm text-gray-600">
                Welcome, <span className="font-semibold">{user?.fullName}</span>
              </div>
              <button
                onClick={handleLogout}
                className="flex items-center space-x-2 text-gray-700 hover:text-gray-900 px-4 py-2 rounded-lg hover:bg-gray-100 transition"
              >
                <ArrowRightOnRectangleIcon className="w-5 h-5" />
                <span>Logout</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Quick Actions */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-6">Dashboard</h1>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => setShowCreateModal(true)}
              className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white p-6 rounded-xl shadow-lg hover:shadow-xl transition flex items-center justify-between"
            >
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 bg-white/20 rounded-lg flex items-center justify-center">
                  <PlusIcon className="w-6 h-6" />
                </div>
                <div className="text-left">
                  <div className="font-semibold text-lg">New Meeting</div>
                  <div className="text-sm text-blue-100">Start an instant meeting</div>
                </div>
              </div>
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => {
                const meetingId = prompt('Enter Meeting ID:')
                if (meetingId) navigate(`/meeting/${meetingId}`)
              }}
              className="bg-white border-2 border-gray-200 text-gray-900 p-6 rounded-xl shadow hover:shadow-lg transition flex items-center justify-between"
            >
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center">
                  <VideoCameraIcon className="w-6 h-6 text-gray-600" />
                </div>
                <div className="text-left">
                  <div className="font-semibold text-lg">Join Meeting</div>
                  <div className="text-sm text-gray-600">Enter meeting code</div>
                </div>
              </div>
            </motion.button>
          </div>
        </div>

        {/* Recent Meetings */}
        <div>
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Recent Meetings</h2>
          
          {meetings.length === 0 ? (
            <div className="bg-white rounded-xl p-12 text-center">
              <VideoCameraIcon className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600">No meetings yet. Start your first meeting!</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {meetings.map((meeting) => (
                <motion.div
                  key={meeting.id}
                  whileHover={{ scale: 1.02 }}
                  className="bg-white rounded-xl p-6 shadow hover:shadow-lg transition cursor-pointer"
                  onClick={() => navigate(`/meeting/${meeting.meetingId}`)}
                >
                  <div className="flex items-start justify-between mb-3">
                    <h3 className="font-semibold text-gray-900">{meeting.title}</h3>
                    <span className={`px-2 py-1 text-xs rounded-full ${
                      meeting.status === 'active'
                        ? 'bg-green-100 text-green-700'
                        : meeting.status === 'ended'
                        ? 'bg-gray-100 text-gray-700'
                        : 'bg-blue-100 text-blue-700'
                    }`}>
                      {meeting.status}
                    </span>
                  </div>
                  <p className="text-sm text-gray-600 mb-3">
                    ID: {meeting.meetingId}
                  </p>
                  <p className="text-xs text-gray-500">
                    Created {new Date(meeting.createdAt).toLocaleDateString()}
                  </p>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </main>

      {/* Create Meeting Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-2xl p-8 max-w-md w-full"
          >
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Create Meeting</h2>
            <form onSubmit={handleCreateMeeting} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Meeting Title (Optional)
                </label>
                <input
                  type="text"
                  value={meetingTitle}
                  onChange={(e) => setMeetingTitle(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Quick Team Sync"
                />
              </div>
              
              <div className="flex space-x-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="flex-1 px-4 py-3 border border-gray-300 rounded-lg hover:bg-gray-50 transition font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-4 py-3 rounded-lg hover:opacity-90 transition font-medium"
                >
                  Start Meeting
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  )
}
