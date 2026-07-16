import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useMeetingStore } from '../store/meetingStore'
import { useAuthStore } from '../store/authStore'
import { useUIStore } from '../store/uiStore'
import socketService from '../services/socket'
import meetingsService from '../services/meetings'
import {
  MicrophoneIcon,
  VideoCameraIcon,
  PhoneXMarkIcon,
  ChatBubbleLeftIcon,
  UserGroupIcon,
} from '@heroicons/react/24/solid'
import {
  MicrophoneIcon as MicOffIcon,
  VideoCameraSlashIcon,
} from '@heroicons/react/24/outline'

export default function MeetingRoom() {
  const { meetingId } = useParams<{ meetingId: string }>()
  const navigate = useNavigate()
  const { user } = useAuthStore()
  const { showToast } = useUIStore()
  const {
    currentMeeting,
    participants,
    isMuted,
    isVideoOff,
    isChatOpen,
    isParticipantsOpen,
    toggleMute,
    toggleVideo,
    toggleChat,
    toggleParticipants,
    setCurrentMeeting,
    addParticipant,
    reset,
  } = useMeetingStore()

  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    joinMeeting()
    return () => {
      leaveMeeting()
    }
  }, [meetingId])

  const joinMeeting = async () => {
    try {
      if (!meetingId) {
        showToast({ type: 'error', message: 'Invalid meeting ID' })
        navigate('/dashboard')
        return
      }

      // Join meeting via API
      const result = await meetingsService.joinMeeting(meetingId)
      setCurrentMeeting(result.meeting)

      // Connect socket
      const socket = socketService.connect()
      
      // Join room
      socket.emit('join-meeting', {
        meetingId,
        userId: user?.id,
        userName: user?.fullName,
      })

      // Listen for participants
      socket.on('participant-joined', (participant) => {
        addParticipant(participant)
        showToast({
          type: 'info',
          message: `${participant.userName} joined`,
        })
      })

      setIsLoading(false)
      showToast({
        type: 'success',
        message: 'Joined meeting successfully',
      })
    } catch (error: any) {
      showToast({
        type: 'error',
        message: error.response?.data?.message || 'Failed to join meeting',
      })
      navigate('/dashboard')
    }
  }

  const leaveMeeting = () => {
    socketService.emit('leave-meeting', { meetingId })
    socketService.disconnect()
    reset()
  }

  const handleEndCall = () => {
    leaveMeeting()
    navigate('/dashboard')
  }

  if (isLoading) {
    return (
      <div className="h-screen flex items-center justify-center bg-gray-900">
        <div className="text-white text-xl">Loading meeting...</div>
      </div>
    )
  }

  return (
    <div className="h-screen flex flex-col bg-gray-900">
      {/* Meeting Header */}
      <header className="bg-gray-800 px-6 py-4 flex items-center justify-between">
        <div>
          <h1 className="text-white font-semibold text-lg">
            {currentMeeting?.title || 'Meeting Room'}
          </h1>
          <p className="text-gray-400 text-sm">
            Meeting ID: {meetingId}
          </p>
        </div>
        <div className="text-gray-400 text-sm">
          {participants.length} participant{participants.length !== 1 ? 's' : ''}
        </div>
      </header>

      {/* Video Grid */}
      <main className="flex-1 flex items-center justify-center p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 max-w-7xl w-full">
          {/* Self Video */}
          <div className="relative aspect-video bg-gray-800 rounded-xl overflow-hidden">
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-24 h-24 rounded-full bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center">
                <span className="text-white font-bold text-3xl">
                  {user?.fullName?.charAt(0).toUpperCase()}
                </span>
              </div>
            </div>
            <div className="absolute bottom-3 left-3 bg-black/70 px-3 py-1 rounded-lg">
              <span className="text-white text-sm">You</span>
            </div>
            {isMuted && (
              <div className="absolute top-3 right-3 bg-red-600 p-2 rounded-full">
                <MicOffIcon className="w-4 h-4 text-white" />
              </div>
            )}
          </div>

          {/* Participant Videos */}
          {participants.map((participant) => (
            <div
              key={participant.id}
              className="relative aspect-video bg-gray-800 rounded-xl overflow-hidden"
            >
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-24 h-24 rounded-full bg-gradient-to-br from-purple-600 to-pink-600 flex items-center justify-center">
                  <span className="text-white font-bold text-3xl">
                    {participant.userName?.charAt(0).toUpperCase()}
                  </span>
                </div>
              </div>
              <div className="absolute bottom-3 left-3 bg-black/70 px-3 py-1 rounded-lg">
                <span className="text-white text-sm">{participant.userName}</span>
              </div>
              {participant.isMuted && (
                <div className="absolute top-3 right-3 bg-red-600 p-2 rounded-full">
                  <MicOffIcon className="w-4 h-4 text-white" />
                </div>
              )}
            </div>
          ))}
        </div>
      </main>

      {/* Control Bar */}
      <div className="bg-gray-800 px-6 py-4">
        <div className="flex items-center justify-center space-x-4">
          {/* Mute Button */}
          <button
            onClick={toggleMute}
            className={`p-4 rounded-full transition ${
              isMuted
                ? 'bg-red-600 hover:bg-red-700'
                : 'bg-gray-700 hover:bg-gray-600'
            }`}
            title={isMuted ? 'Unmute' : 'Mute'}
          >
            {isMuted ? (
              <MicOffIcon className="w-6 h-6 text-white" />
            ) : (
              <MicrophoneIcon className="w-6 h-6 text-white" />
            )}
          </button>

          {/* Video Button */}
          <button
            onClick={toggleVideo}
            className={`p-4 rounded-full transition ${
              isVideoOff
                ? 'bg-red-600 hover:bg-red-700'
                : 'bg-gray-700 hover:bg-gray-600'
            }`}
            title={isVideoOff ? 'Start Video' : 'Stop Video'}
          >
            {isVideoOff ? (
              <VideoCameraSlashIcon className="w-6 h-6 text-white" />
            ) : (
              <VideoCameraIcon className="w-6 h-6 text-white" />
            )}
          </button>

          {/* End Call Button */}
          <button
            onClick={handleEndCall}
            className="p-4 rounded-full bg-red-600 hover:bg-red-700 transition"
            title="Leave Meeting"
          >
            <PhoneXMarkIcon className="w-6 h-6 text-white" />
          </button>

          {/* Chat Button */}
          <button
            onClick={toggleChat}
            className={`p-4 rounded-full transition ${
              isChatOpen
                ? 'bg-blue-600 hover:bg-blue-700'
                : 'bg-gray-700 hover:bg-gray-600'
            }`}
            title="Chat"
          >
            <ChatBubbleLeftIcon className="w-6 h-6 text-white" />
          </button>

          {/* Participants Button */}
          <button
            onClick={toggleParticipants}
            className={`p-4 rounded-full transition ${
              isParticipantsOpen
                ? 'bg-blue-600 hover:bg-blue-700'
                : 'bg-gray-700 hover:bg-gray-600'
            }`}
            title="Participants"
          >
            <UserGroupIcon className="w-6 h-6 text-white" />
          </button>
        </div>
      </div>
    </div>
  )
}
