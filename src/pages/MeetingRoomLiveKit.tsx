import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { LiveKitRoom, VideoConference, RoomAudioRenderer, useRoomContext } from '@livekit/components-react'
import { Room } from 'livekit-client'
import '@livekit/components-styles/index.css'
import { useUIStore } from '../store/uiStore'
import livekitService from '../services/livekit'
import meetingsService from '../services/meetings'

export default function MeetingRoomLiveKit() {
  const { meetingId } = useParams<{ meetingId: string }>()
  const navigate = useNavigate()
  const { showToast } = useUIStore()

  const [token, setToken] = useState('')
  const [serverUrl, setServerUrl] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [meetingTitle, setMeetingTitle] = useState('')

  useEffect(() => {
    joinMeeting()
  }, [meetingId])

  const joinMeeting = async () => {
    if (!meetingId) {
      showToast({ type: 'error', message: 'Invalid meeting ID' })
      navigate('/dashboard')
      return
    }

    try {
      // Validate meeting exists
      const result = await meetingsService.joinMeeting(meetingId)
      setMeetingTitle(result.meeting.title || 'Meeting Room')

      // Get LiveKit token
      const config = await livekitService.getToken(meetingId)
      setToken(config.token)
      setServerUrl(config.url)

      console.log('✅ Got LiveKit token:', {
        room: config.roomName,
        identity: config.identity,
        isHost: config.isHost,
      })

      showToast({ type: 'success', message: 'Joined meeting' })
    } catch (err: any) {
      const message = err?.response?.data?.message || err?.message || 'Failed to join meeting'
      setError(message)
      showToast({ type: 'error', message })
      console.error('Failed to join meeting:', err)
    } finally {
      setIsLoading(false)
    }
  }

  const handleDisconnect = () => {
    livekitService.disconnect()
    showToast({ type: 'info', message: 'Left meeting' })
    navigate('/dashboard')
  }

  // Loading state
  if (isLoading) {
    return (
      <div className="h-screen flex flex-col items-center justify-center bg-gradient-to-br from-gray-950 via-gray-900 to-black gap-4">
        <div className="w-12 h-12 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
        <p className="text-gray-400 text-sm">Joining meeting…</p>
      </div>
    )
  }

  // Error state
  if (error) {
    return (
      <div className="h-screen flex flex-col items-center justify-center bg-gradient-to-br from-gray-950 via-gray-900 to-black gap-4">
        <div className="w-16 h-16 bg-red-500/10 rounded-full flex items-center justify-center">
          <svg className="w-8 h-8 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </div>
        <p className="text-red-400 text-sm">{error}</p>
        <button
          onClick={() => navigate('/dashboard')}
          className="mt-4 px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition"
        >
          Back to Dashboard
        </button>
      </div>
    )
  }

  // Meeting room
  return (
    <div className="h-screen flex flex-col bg-gradient-to-br from-gray-950 via-gray-900 to-black overflow-hidden">
      {/* Header */}
      <header className="flex-shrink-0 bg-gray-900/80 backdrop-blur-md border-b border-gray-800/50 px-6 py-3 flex items-center justify-between shadow-lg">
        <div className="flex items-center gap-4">
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="w-10 h-10 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/25"
          >
            <span className="text-white font-bold">V</span>
          </motion.div>
          <div>
            <h1 className="text-white font-bold text-base">{meetingTitle}</h1>
            <div className="flex items-center gap-2 text-xs">
              <span className="text-gray-400">Meeting ID: {meetingId}</span>
              <div className="flex items-center gap-1.5">
                <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                <span className="text-gray-400">Live</span>
              </div>
            </div>
          </div>
        </div>

        <button
          onClick={handleDisconnect}
          className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition flex items-center gap-2"
        >
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
          </svg>
          Leave
        </button>
      </header>

      {/* LiveKit Video Conference */}
      <div className="flex-1 min-h-0">
        <LiveKitRoom
          token={token}
          serverUrl={serverUrl}
          connect={true}
          video={true}
          audio={true}
          onDisconnected={handleDisconnect}
          onError={(error) => {
            console.error('LiveKit Room Error:', error)
            
            // Handle specific errors
            if (error.message?.includes('NotAllowedError') || error.message?.includes('permission')) {
              showToast({ 
                type: 'error', 
                message: 'Camera/Microphone permission denied. Please allow access in browser settings.' 
              })
            } else if (error.message?.includes('NotFoundError')) {
              showToast({ 
                type: 'error', 
                message: 'No camera or microphone found. Please connect a device.' 
              })
            } else if (error.message?.includes('NotReadableError')) {
              showToast({ 
                type: 'error', 
                message: 'Camera/Microphone is in use by another application. Please close other apps.' 
              })
            } else {
              showToast({ type: 'error', message: error.message || 'Failed to connect to meeting' })
            }
          }}
          className="h-full"
          data-lk-theme="default"
          style={{
            '--lk-bg': '#0a0a0a',
            '--lk-bg2': '#1a1a1a',
            '--lk-fg': '#ffffff',
            '--lk-fg2': '#9ca3af',
            '--lk-control-bg': '#374151',
            '--lk-control-hover-bg': '#4b5563',
            '--lk-accent': '#3b82f6',
          } as React.CSSProperties}
        >
          {/* Pre-built video conference UI */}
          <VideoConference />
          
          {/* Audio renderer (handles audio playback) */}
          <RoomAudioRenderer />
          
          {/* Custom status overlay */}
          <MeetingStatus />
        </LiveKitRoom>
      </div>
    </div>
  )
}

// Custom component to show meeting status
function MeetingStatus() {
  const room = useRoomContext() as Room | undefined
  const [participantCount, setParticipantCount] = useState(0)

  useEffect(() => {
    if (!room) return
    
    const updateCount = () => {
      setParticipantCount(room.numParticipants)
    }

    updateCount()
    
    room.on('participantConnected', updateCount)
    room.on('participantDisconnected', updateCount)

    return () => {
      room.off('participantConnected', updateCount)
      room.off('participantDisconnected', updateCount)
    }
  }, [room])

  return (
    <div className="absolute top-4 left-1/2 transform -translate-x-1/2 bg-gray-900/90 backdrop-blur-md px-4 py-2 rounded-full border border-gray-800 shadow-lg pointer-events-none">
      <div className="flex items-center gap-2 text-sm">
        <div className="flex items-center gap-2">
          <svg className="w-4 h-4 text-blue-500" fill="currentColor" viewBox="0 0 20 20">
            <path d="M9 6a3 3 0 11-6 0 3 3 0 016 0zM17 6a3 3 0 11-6 0 3 3 0 016 0zM12.93 17c.046-.327.07-.66.07-1a6.97 6.97 0 00-1.5-4.33A5 5 0 0119 16v1h-6.07zM6 11a5 5 0 015 5v1H1v-1a5 5 0 015-5z" />
          </svg>
          <span className="text-white font-medium">{participantCount}</span>
        </div>
        <span className="text-gray-400">participant{participantCount !== 1 ? 's' : ''}</span>
      </div>
    </div>
  )
}
