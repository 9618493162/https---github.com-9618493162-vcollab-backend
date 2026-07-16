import { useEffect, useState, useRef } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useMeetingStore } from '../store/meetingStore'
import { useAuthStore } from '../store/authStore'
import { useUIStore } from '../store/uiStore'
import socketService from '../services/socket'
import meetingsService from '../services/meetings'
import webrtcService from '../services/webrtc'
import ChatPanel from '../components/meeting/ChatPanel'
import ParticipantsPanel from '../components/meeting/ParticipantsPanel'
import {
  MicrophoneIcon,
  VideoCameraIcon,
  PhoneXMarkIcon,
  ChatBubbleLeftIcon,
  UserGroupIcon,
  ArrowsPointingOutIcon,
  XMarkIcon,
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
  const [localStream, setLocalStream] = useState<MediaStream | null>(null)
  const [remoteStreams, setRemoteStreams] = useState<Map<string, MediaStream>>(new Map())
  const [isScreenSharing, setIsScreenSharing] = useState(false)
  const [messages, setMessages] = useState<any[]>([])
  const localVideoRef = useRef<HTMLVideoElement>(null)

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
      
      // Initialize WebRTC
      webrtcService.setSocket(socket)
      
      webrtcService.setCallbacks({
        onLocalStream: (stream) => {
          setLocalStream(stream)
          if (localVideoRef.current) {
            localVideoRef.current.srcObject = stream
            localVideoRef.current.play().catch(e => console.error('Video play error:', e))
          }
        },
        onRemoteStream: (userId, stream) => {
          console.log('Remote stream received from:', userId)
          setRemoteStreams(prev => {
            const newMap = new Map(prev)
            newMap.set(userId, stream)
            return newMap
          })
        },
        onPeerDisconnected: (userId) => {
          console.log('Peer disconnected:', userId)
          setRemoteStreams(prev => {
            const newMap = new Map(prev)
            newMap.delete(userId)
            return newMap
          })
        }
      })
      
      // Start local camera/microphone
      try {
        await webrtcService.startLocalStream()
      } catch (error) {
        console.warn('Could not access camera/microphone:', error)
        showToast({
          type: 'warning',
          message: 'Could not access camera/microphone. You can still join audio-only.'
        })
      }
      
      // Join room via Socket.IO (fix: use 'join-room' instead of 'join-meeting')
      socket.emit('join-room', meetingId, user?.id, user?.fullName)

      // Listen for participants
      socket.on('user-connected', (userId, userName) => {
        addParticipant({
          id: userId,
          userId: userId,
          userName: userName || 'Guest',
          isHost: false,
          isMuted: false,
          isVideoOff: false,
          isHandRaised: false,
          isScreenSharing: false,
          joinedAt: new Date().toISOString(),
        })
        showToast({
          type: 'info',
          message: `${userName} joined`,
        })
      })

      socket.on('user-disconnected', () => {
        showToast({
          type: 'info',
          message: 'A participant left',
        })
      })

      // Chat messages
      socket.on('receive-message', (message) => {
        setMessages(prev => [...prev, message])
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
    if (meetingId) {
      socketService.emit('leave-room', meetingId)
    }
    webrtcService.cleanup()
    socketService.disconnect()
    reset()
  }

  const handleEndCall = () => {
    if (window.confirm('Are you sure you want to leave the meeting?')) {
      leaveMeeting()
      navigate('/dashboard')
    }
  }

  const handleToggleMute = () => {
    webrtcService.toggleAudio(!isMuted)
    toggleMute()
    if (meetingId) {
      socketService.emit('toggle-audio', meetingId, !isMuted)
    }
  }

  const handleToggleVideo = () => {
    webrtcService.toggleVideo(!isVideoOff)
    toggleVideo()
    if (meetingId) {
      socketService.emit('toggle-video', meetingId, !isVideoOff)
    }
  }

  const handleScreenShare = async () => {
    try {
      if (isScreenSharing) {
        webrtcService.stopScreenShare()
        setIsScreenSharing(false)
        if (meetingId) {
          socketService.emit('screen-share-stopped', meetingId, user?.id)
        }
        showToast({ type: 'success', message: 'Screen sharing stopped' })
      } else {
        await webrtcService.shareScreen()
        setIsScreenSharing(true)
        if (meetingId) {
          socketService.emit('screen-share-started', meetingId, user?.id)
        }
        showToast({ type: 'success', message: 'Screen sharing started' })
      }
    } catch (error) {
      console.error('Screen share error:', error)
      showToast({ type: 'error', message: 'Failed to share screen' })
    }
  }

  const handleSendMessage = (text: string) => {
    const message = {
      id: Date.now().toString(),
      userId: user?.id,
      userName: user?.fullName,
      text,
      timestamp: new Date().toISOString(),
    }
    if (meetingId) {
      socketService.emit('send-message', message, meetingId)
    }
    setMessages(prev => [...prev, message])
  }

  if (isLoading) {
    return (
      <div className="h-screen flex items-center justify-center bg-gray-900">
        <div className="text-white text-xl">Loading meeting...</div>
      </div>
    )
  }

  return (
    <div className="h-screen flex bg-gray-900">
      {/* Main Meeting Area */}
      <div className="flex-1 flex flex-col">
        {/* Meeting Header - Mobile Optimized */}
        <header className="bg-gray-800 px-4 py-3 sm:px-6 sm:py-4 flex items-center justify-between border-b border-gray-700">
          <div className="min-w-0 flex-1">
            <h1 className="text-white font-semibold text-base sm:text-lg truncate">
              {currentMeeting?.title || 'Meeting Room'}
            </h1>
            <p className="text-gray-400 text-xs sm:text-sm truncate">
              ID: {meetingId}
            </p>
          </div>
          <div className="flex items-center space-x-2 sm:space-x-4 flex-shrink-0">
            <div className="text-gray-400 text-xs sm:text-sm whitespace-nowrap">
              {participants.length + 1} participant{participants.length !== 0 ? 's' : ''}
            </div>
            {/* Mobile menu button for additional options */}
            <button 
              className="md:hidden p-2 text-gray-400 hover:text-white"
              onClick={() => {/* Could add mobile menu here */}}
            >
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                <path d="M10 6a2 2 0 110-4 2 2 0 010 4zM10 12a2 2 0 110-4 2 2 0 010 4zM10 18a2 2 0 110-4 2 2 0 010 4z" />
              </svg>
            </button>
          </div>
        </header>

        {/* Video Grid */}
        <main className="flex-1 flex items-center justify-center p-2 sm:p-6 overflow-auto">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-2 sm:gap-4 max-w-7xl w-full">
            {/* Self Video */}
            <div className="relative aspect-video bg-gray-800 rounded-lg sm:rounded-xl overflow-hidden min-h-[120px] sm:min-h-[200px]">
              {localStream && !isVideoOff ? (
                <video
                  ref={localVideoRef}
                  autoPlay
                  playsInline
                  muted
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-12 h-12 sm:w-24 sm:h-24 rounded-full bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center">
                    <span className="text-white font-bold text-lg sm:text-3xl">
                      {user?.fullName?.charAt(0).toUpperCase()}
                    </span>
                  </div>
                </div>
              )}
              <div className="absolute bottom-2 left-2 sm:bottom-3 sm:left-3 bg-black/70 px-2 py-1 rounded text-xs sm:text-sm">
                <span className="text-white font-medium">You</span>
              </div>
              {isMuted && (
                <div className="absolute top-2 right-2 sm:top-3 sm:right-3 bg-red-600 p-1.5 sm:p-2 rounded-full">
                  <MicOffIcon className="w-3 h-3 sm:w-4 sm:h-4 text-white" />
                </div>
              )}
              {isScreenSharing && (
                <div className="absolute top-2 left-2 sm:top-3 sm:left-3 bg-green-600 px-2 py-1 rounded text-xs">
                  <span className="text-white font-medium">Sharing Screen</span>
                </div>
              )}
            </div>

            {/* Remote Videos */}
            {Array.from(remoteStreams.entries()).map(([userId, stream]) => {
              const participant = participants.find(p => p.userId === userId)
              return (
                <div
                  key={userId}
                  className="relative aspect-video bg-gray-800 rounded-lg sm:rounded-xl overflow-hidden min-h-[120px] sm:min-h-[200px]"
                >
                  <video
                    autoPlay
                    playsInline
                    ref={(el) => {
                      if (el && el.srcObject !== stream) {
                        el.srcObject = stream
                        el.play().catch(e => console.error('Remote video play error:', e))
                      }
                    }}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute bottom-2 left-2 sm:bottom-3 sm:left-3 bg-black/70 px-2 py-1 rounded text-xs sm:text-sm">
                    <span className="text-white font-medium">
                      {participant?.userName || 'Participant'}
                    </span>
                  </div>
                  {participant?.isMuted && (
                    <div className="absolute top-2 right-2 sm:top-3 sm:right-3 bg-red-600 p-1.5 sm:p-2 rounded-full">
                      <MicOffIcon className="w-3 h-3 sm:w-4 sm:h-4 text-white" />
                    </div>
                  )}
                </div>
              )
            })}

            {/* Placeholder participants (if no video yet) */}
            {participants.filter(p => !remoteStreams.has(p.userId)).map((participant) => (
              <div
                key={participant.id}
                className="relative aspect-video bg-gray-800 rounded-lg sm:rounded-xl overflow-hidden min-h-[120px] sm:min-h-[200px]"
              >
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-12 h-12 sm:w-24 sm:h-24 rounded-full bg-gradient-to-br from-purple-600 to-pink-600 flex items-center justify-center">
                    <span className="text-white font-bold text-lg sm:text-3xl">
                      {participant.userName?.charAt(0).toUpperCase()}
                    </span>
                  </div>
                </div>
                <div className="absolute bottom-2 left-2 sm:bottom-3 sm:left-3 bg-black/70 px-2 py-1 rounded text-xs sm:text-sm">
                  <span className="text-white font-medium">{participant.userName}</span>
                </div>
                {participant.isMuted && (
                  <div className="absolute top-2 right-2 sm:top-3 sm:right-3 bg-red-600 p-1.5 sm:p-2 rounded-full">
                    <MicOffIcon className="w-3 h-3 sm:w-4 sm:h-4 text-white" />
                  </div>
                )}
              </div>
            ))}
          </div>
        </main>

        {/* Control Bar - Mobile Optimized */}
        <div className="bg-gray-800 px-4 py-3 sm:px-6 sm:py-4 border-t border-gray-700">
          <div className="flex items-center justify-center space-x-2 sm:space-x-4">
            {/* Mute Button */}
            <button
              onClick={handleToggleMute}
              className={`p-3 sm:p-4 rounded-full transition touch-manipulation ${
                isMuted
                  ? 'bg-red-600 hover:bg-red-700 active:bg-red-800'
                  : 'bg-gray-700 hover:bg-gray-600 active:bg-gray-500'
              }`}
              title={isMuted ? 'Unmute' : 'Mute'}
            >
              {isMuted ? (
                <MicOffIcon className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
              ) : (
                <MicrophoneIcon className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
              )}
            </button>

            {/* Video Button */}
            <button
              onClick={handleToggleVideo}
              className={`p-3 sm:p-4 rounded-full transition touch-manipulation ${
                isVideoOff
                  ? 'bg-red-600 hover:bg-red-700 active:bg-red-800'
                  : 'bg-gray-700 hover:bg-gray-600 active:bg-gray-500'
              }`}
              title={isVideoOff ? 'Start Video' : 'Stop Video'}
            >
              {isVideoOff ? (
                <VideoCameraSlashIcon className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
              ) : (
                <VideoCameraIcon className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
              )}
            </button>

            {/* Screen Share Button - Hidden on small mobile */}
            <button
              onClick={handleScreenShare}
              className={`hidden sm:block p-3 sm:p-4 rounded-full transition touch-manipulation ${
                isScreenSharing
                  ? 'bg-green-600 hover:bg-green-700 active:bg-green-800'
                  : 'bg-gray-700 hover:bg-gray-600 active:bg-gray-500'
              }`}
              title={isScreenSharing ? 'Stop Sharing' : 'Share Screen'}
            >
              {isScreenSharing ? (
                <XMarkIcon className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
              ) : (
                <ArrowsPointingOutIcon className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
              )}
            </button>

            {/* End Call Button */}
            <button
              onClick={handleEndCall}
              className="p-3 sm:p-4 rounded-full bg-red-600 hover:bg-red-700 active:bg-red-800 transition touch-manipulation"
              title="Leave Meeting"
            >
              <PhoneXMarkIcon className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
            </button>

            {/* Chat Button */}
            <button
              onClick={toggleChat}
              className={`relative p-3 sm:p-4 rounded-full transition touch-manipulation ${
                isChatOpen
                  ? 'bg-blue-600 hover:bg-blue-700 active:bg-blue-800'
                  : 'bg-gray-700 hover:bg-gray-600 active:bg-gray-500'
              }`}
              title="Chat"
            >
              <ChatBubbleLeftIcon className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
              {messages.length > 0 && !isChatOpen && (
                <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full flex items-center justify-center">
                  <span className="text-white text-xs font-bold">
                    {messages.length > 9 ? '9+' : messages.length}
                  </span>
                </span>
              )}
            </button>

            {/* Participants Button */}
            <button
              onClick={toggleParticipants}
              className={`p-3 sm:p-4 rounded-full transition touch-manipulation ${
                isParticipantsOpen
                  ? 'bg-blue-600 hover:bg-blue-700 active:bg-blue-800'
                  : 'bg-gray-700 hover:bg-gray-600 active:bg-gray-500'
              }`}
              title="Participants"
            >
              <UserGroupIcon className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
            </button>
          </div>
        </div>
      </div>

      {/* Chat Panel - Mobile Optimized */}
      {isChatOpen && (
        <div className="fixed inset-0 md:relative md:inset-auto z-50 md:z-auto">
          <div className="absolute inset-0 bg-black bg-opacity-50 md:hidden" onClick={toggleChat}></div>
          <div className="absolute bottom-0 left-0 right-0 h-3/4 md:relative md:h-full md:w-96 bg-gray-800 transform transition-transform duration-300 ease-in-out">
            <ChatPanel
              messages={messages}
              onSendMessage={handleSendMessage}
              currentUserId={user?.id || ''}
              onClose={toggleChat}
            />
          </div>
        </div>
      )}

      {/* Participants Panel - Mobile Optimized */}
      {isParticipantsOpen && (
        <div className="fixed inset-0 md:relative md:inset-auto z-50 md:z-auto">
          <div className="absolute inset-0 bg-black bg-opacity-50 md:hidden" onClick={toggleParticipants}></div>
          <div className="absolute bottom-0 left-0 right-0 h-3/4 md:relative md:h-full md:w-80 bg-gray-800 transform transition-transform duration-300 ease-in-out">
            <ParticipantsPanel
              participants={[
                {
                  id: user?.id || '',
                  userId: user?.id || '',
                  userName: user?.fullName || 'You',
                  isHost: true,
                  isMuted,
                  isVideoOff,
                  isHandRaised: false,
                  isScreenSharing: isScreenSharing,
                  joinedAt: new Date().toISOString(),
                },
                ...participants,
              ]}
              onClose={toggleParticipants}
            />
          </div>
        </div>
      )}
    </div>
  )
}
