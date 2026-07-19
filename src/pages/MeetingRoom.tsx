import { useEffect, useState, useCallback, useRef } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { useMeetingStore } from '../store/meetingStore'
import { useAuthStore } from '../store/authStore'
import { useUIStore } from '../store/uiStore'
import socketService from '../services/socket'
import meetingsService from '../services/meetings'
import webrtcService from '../services/webrtc'
import { EmojiType, EmojiReaction, NetworkStats } from '../types'

// Sprint 2 components
import GalleryView from '../components/meeting/GalleryView'
import SpeakerView from '../components/meeting/SpeakerView'
import FloatingSelfView from '../components/meeting/FloatingSelfView'
import ControlBar from '../components/meeting/ControlBar'
import ChatPanel from '../components/meeting/ChatPanel'
import ParticipantsPanel from '../components/meeting/ParticipantsPanel'

// Sprint 3 — AI Copilot
import AICopilot from '../components/ai/AICopilotimport LiveCaptions from '../components/ai/LiveCaptions'

// Sprint 4 — Collaboration
import CollabPanel from '../components/collab/Cohh llabPanel'

// ── Network quality polling ──────────────────────────────────────────────────
function rttToQuality(rtt: number): NetworkStats['quality'] {
  if (rtt < 80)  return 'excellent'
  if (rtt < 200) return 'good'
  if (rtt < 400) return 'fair'
  return 'poor'
}

export default function MeetingRoom() {
  const { meetingId } = useParams<{ meetingId: string }>()
  const navigate = useNavigate()
  const { user } = useAuthStore()
  const { showToast } = useUIStore()

  const {
    currentMeeting,
    participants,
    viewMode,
    activeSpeakerId,
    isMuted,
    isVideoOff,
    isScreenSharing,
    isHandRaised,
    isChatOpen,
    isParticipantsOpen,
    unreadCount,
    activeReactions,
    networkStats,
    setCurrentMeeting,
    addParticipant,
    removeParticipant,
    updateParticipant,
    setViewMode,
    setActiveSpeaker,
    toggleMute,
    toggleVideo,
    toggleScreenShare,
    toggleHandRaise,
    toggleChat,
    toggleParticipants,
    incrementUnread,
    addReaction,
    removeReaction,
    setNetworkStats,
    reset,
  } = useMeetingStore()

  const [isLoading, setIsLoading] = useState(true)
  const [localStream, setLocalStream] = useState<MediaStream | null>(null)
  const [remoteStreams, setRemoteStreams] = useState<Map<string, MediaStream>>(new Map())
  const [messages, setMessages] = useState<any[]>([])
  const [isAIOpen, setIsAIOpen] = useState(false)
  const [isCollabOpen, setIsCollabOpen] = useState(false)
  const [showLiveCaptions, setShowLiveCaptions] = useState(false)

  // Network quality polling interval ref
  const networkPollRef = useRef<ReturnType<typeof setInterval> | null>(null)

  // ── Network quality polling ────────────────────────────────────────────────
  const startNetworkPolling = useCallback(() => {
    networkPollRef.current = setInterval(async () => {
      try {
        const connections = (webrtcService as any).peerConnections as Map<string, RTCPeerConnection>
        if (!connections || connections.size === 0) return

        const [, pc] = [...connections.entries()][0]
        const stats = await pc.getStats()

        stats.forEach((report: any) => {
          if (report.type === 'candidate-pair' && report.state === 'succeeded') {
            const rtt = report.currentRoundTripTime ? report.currentRoundTripTime * 1000 : 0
            const quality = rttToQuality(rtt)
            setNetworkStats({ quality, rtt })
          }
        })
      } catch {
        // Ignore — no peers yet
      }
    }, 5000)
  }, [setNetworkStats])

  // ── Join meeting ──────────────────────────────────────────────────────────
  useEffect(() => {
    joinMeeting()
    return () => {
      if (networkPollRef.current) clearInterval(networkPollRef.current)
      leaveMeeting()
    }
  }, [meetingId])

  const joinMeeting = async () => {
    if (!meetingId) {
      showToast({ type: 'error', message: 'Invalid meeting ID' })
      navigate('/dashboard')
      return
    }

    try {
      const result = await meetingsService.joinMeeting(meetingId)
      setCurrentMeeting(result.meeting)

      const socket = socketService.connect()
      webrtcService.setSocket(socket)

      webrtcService.setCallbacks({
        onLocalStream: (stream) => {
          setLocalStream(stream)
        },
        onRemoteStream: (userId, stream) => {
          setRemoteStreams((prev) => {
            const next = new Map(prev)
            next.set(userId, stream)
            return next
          })
          // Auto-set as active speaker in speaker view
          setActiveSpeaker(userId)
        },
        onPeerDisconnected: (userId) => {
          setRemoteStreams((prev) => {
            const next = new Map(prev)
            next.delete(userId)
            return next
          })
        },
      })

      // Start camera/mic
      try {
        await webrtcService.startLocalStream()
      } catch {
        showToast({ type: 'warning', message: 'No camera/mic — joining audio-only' })
      }

      socket.emit('join-room', meetingId, user?.id, user?.fullName)

      // ── Socket event listeners ───────────────────────────────────────────
      socket.on('user-connected', (userId: string, userName: string) => {
        addParticipant({
          id: userId,
          userId,
          userName: userName || 'Guest',
          isHost: false,
          isMuted: false,
          isVideoOff: false,
          isHandRaised: false,
          isScreenSharing: false,
          joinedAt: new Date().toISOString(),
        })
        showToast({ type: 'info', message: `${userName} joined` })
      })

      socket.on('user-disconnected', (userId: string) => {
        removeParticipant(userId)
        showToast({ type: 'info', message: 'A participant left' })
      })

      socket.on('receive-message', (message: any) => {
        setMessages((prev) => [...prev, message])
        incrementUnread()
      })

      socket.on('user-audio-toggle', (userId: string, enabled: boolean) => {
        updateParticipant(userId, { isMuted: !enabled })
      })

      socket.on('user-video-toggle', (userId: string, enabled: boolean) => {
        updateParticipant(userId, { isVideoOff: !enabled })
      })

      socket.on('user-screen-share-started', (userId: string) => {
        updateParticipant(userId, { isScreenSharing: true })
        setActiveSpeaker(userId)
      })

      socket.on('user-screen-share-stopped', (userId: string) => {
        updateParticipant(userId, { isScreenSharing: false })
      })

      socket.on('hand-raised', (data: { userId: string; userName: string; raised: boolean }) => {
        updateParticipant(data.userId, { isHandRaised: data.raised })
        if (data.raised) {
          showToast({ type: 'info', message: `✋ ${data.userName} raised their hand` })
        }
      })

      socket.on('reaction-sent', (data: { userId: string; userName: string; emoji: EmojiType; id: string }) => {
        const reaction: EmojiReaction = {
          id: data.id,
          userId: data.userId,
          userName: data.userName,
          emoji: data.emoji,
          timestamp: Date.now(),
        }
        addReaction(reaction)
        setTimeout(() => removeReaction(reaction.id), 3000)
      })

      startNetworkPolling()
      setIsLoading(false)
      showToast({ type: 'success', message: 'Joined meeting' })
    } catch (err: any) {
      showToast({ type: 'error', message: err?.response?.data?.message || 'Failed to join' })
      navigate('/dashboard')
    }
  }

  const leaveMeeting = useCallback(() => {
    if (meetingId) socketService.emit('leave-room', meetingId)
    webrtcService.cleanup()
    socketService.disconnect()
    reset()
  }, [meetingId])

  // ── Control handlers ──────────────────────────────────────────────────────
  const handleToggleMute = () => {
    const next = !isMuted
    webrtcService.toggleAudio(!next)
    toggleMute()
    socketService.emit('toggle-audio', meetingId, !next)
  }

  const handleToggleVideo = () => {
    const next = !isVideoOff
    webrtcService.toggleVideo(!next)
    toggleVideo()
    socketService.emit('toggle-video', meetingId, !next)
  }

  const handleToggleScreen = async () => {
    try {
      if (isScreenSharing) {
        webrtcService.stopScreenShare()
        toggleScreenShare()
        socketService.emit('screen-share-stopped', meetingId, user?.id)
        showToast({ type: 'info', message: 'Screen sharing stopped' })
      } else {
        await webrtcService.shareScreen()
        toggleScreenShare()
        socketService.emit('screen-share-started', meetingId, user?.id)
        showToast({ type: 'success', message: 'Screen sharing started' })
      }
    } catch {
      showToast({ type: 'error', message: 'Could not share screen' })
    }
  }

  const handleToggleHand = () => {
    const next = !isHandRaised
    toggleHandRaise()
    socketService.emit('hand-raised', { userId: user?.id, userName: user?.fullName, raised: next }, meetingId)
    showToast({ type: 'info', message: next ? '✋ Hand raised' : 'Hand lowered' })
  }

  const handleSendReaction = (emoji: EmojiType) => {
    const reaction: EmojiReaction = {
      id: `${user?.id}-${Date.now()}`,
      userId: user?.id || '',
      userName: user?.fullName || 'You',
      emoji,
      timestamp: Date.now(),
    }
    // Show locally immediately
    addReaction(reaction)
    setTimeout(() => removeReaction(reaction.id), 3000)
    // Broadcast to others
    socketService.emit('reaction-sent', { ...reaction }, meetingId)
  }

  const handleSendMessage = (text: string) => {
    const message = {
      id: Date.now().toString(),
      senderId: user?.id,
      senderName: user?.fullName,
      text,
      timestamp: new Date().toISOString(),
      type: 'text',
    }
    socketService.emit('send-message', message, meetingId)
    setMessages((prev) => [...prev, message])
  }

  const handleEndCall = () => {
    leaveMeeting()
    navigate('/dashboard')
  }

  // ── Loading screen ────────────────────────────────────────────────────────
  if (isLoading) {
    return (
      <div className="h-screen flex flex-col items-center justify-center bg-gray-950 gap-4">
        <div className="w-12 h-12 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
        <p className="text-gray-400 text-sm">Joining meeting…</p>
      </div>
    )
  }

  const totalParticipants = participants.length + 1
  const sidePanel = isChatOpen || isParticipantsOpen || isAIOpen || isCollabOpen

  return (
    <div className="h-screen flex flex-col bg-gradient-to-br from-gray-950 via-gray-900 to-black overflow-hidden">

      {/* ── Premium Header ─────────────────────────────────────────────────── */}
      <header className="flex-shrink-0 bg-gray-900/80 backdrop-blur-md border-b border-gray-800/50 px-6 py-3 flex items-center justify-between shadow-lg">
        <div className="flex items-center gap-4 min-w-0">
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="w-10 h-10 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-xl flex items-center justify-center flex-shrink-0 shadow-lg shadow-blue-500/25"
          >
            <span className="text-white font-bold">V</span>
          </motion.div>
          <div className="min-w-0">
            <h1 className="text-white font-bold text-base truncate">
              {currentMeeting?.title || 'Meeting Room'}
            </h1>
            <div className="flex items-center gap-3 text-xs">
              <span className="text-gray-400">
                {totalParticipants} participant{totalParticipants !== 1 ? 's' : ''}
              </span>
              {/* Network quality indicator */}
              <div className="flex items-center gap-1.5">
                <div className={`w-2 h-2 rounded-full ${
                  networkStats.quality === 'excellent' ? 'bg-green-500' :
                  networkStats.quality === 'good' ? 'bg-blue-500' :
                  networkStats.quality === 'fair' ? 'bg-yellow-500' : 'bg-red-500'
                }`} />
                <span className="text-gray-400 capitalize">{networkStats.quality}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Center - Meeting Timer */}
        <div className="absolute left-1/2 transform -translate-x-1/2">
          <MeetingTimer />
        </div>

        {/* Right - View Mode Toggle */}
        <div className="flex items-center gap-2">
          <div className="flex items-center bg-gray-800/50 rounded-lg p-1">
            <button
              onClick={() => setViewMode('gallery')}
              className={`px-3 py-1.5 text-xs font-medium rounded transition ${
                viewMode === 'gallery'
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              Gallery
            </button>
            <button
              onClick={() => setViewMode('speaker')}
              className={`px-3 py-1.5 text-xs font-medium rounded transition ${
                viewMode === 'speaker'
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              Speaker
            </button>
          </div>
        </div>
      </header>

      {/* ── Main area ──────────────────────────────────────────────────────── */}
      <div className="flex-1 flex min-h-0 relative">

        {/* Video area */}
        <div className="flex-1 flex flex-col min-w-0 relative">
          {viewMode === 'gallery' ? (
            <GalleryView
              localUserId={user?.id || ''}
              localUserName={user?.fullName || 'You'}
              localStream={localStream}
              isMuted={isMuted}
              isVideoOff={isVideoOff}
              isHandRaised={isHandRaised}
              isScreenSharing={isScreenSharing}
              participants={participants}
              remoteStreams={remoteStreams}
              activeSpeakerId={activeSpeakerId}
            />
          ) : (
            <SpeakerView
              localUserId={user?.id || ''}
              localUserName={user?.fullName || 'You'}
              localStream={localStream}
              isMuted={isMuted}
              isVideoOff={isVideoOff}
              isHandRaised={isHandRaised}
              isScreenSharing={isScreenSharing}
              participants={participants}
              remoteStreams={remoteStreams}
              activeSpeakerId={activeSpeakerId}
              onSetActiveSpeaker={setActiveSpeaker}
            />
          )}

          {/* Floating self-view — only visible in speaker view when local is not active speaker */}
          {viewMode === 'speaker' && activeSpeakerId && activeSpeakerId !== user?.id && (
            <FloatingSelfView
              stream={localStream}
              userName={user?.fullName || 'You'}
              isVideoOff={isVideoOff}
              isMuted={isMuted}
            />
          )}

          {/* Emoji reactions overlay (rendered inside video area) */}
          <div className="absolute inset-0 pointer-events-none">
            <AnimatePresence>
              {activeReactions.map((r) => (
                <motion.div
                  key={r.id}
                  className="absolute"
                  style={{ left: `${10 + (r.timestamp % 80)}%`, bottom: '80px' }}
                  initial={{ y: 0, opacity: 1, scale: 0.5 }}
                  animate={{ y: -200, opacity: 0, scale: 1.4 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 2.2, ease: 'easeOut' }}
                >
                  <div className="flex flex-col items-center">
                    <span className="text-4xl drop-shadow-lg">{r.emoji}</span>
                    <span className="text-white text-xs bg-black/50 px-1.5 py-0.5 rounded mt-1 whitespace-nowrap">
                      {r.userName}
                    </span>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </div>

        {/* ── Side panels ──────────────────────────────────────────────────── */}
        <AnimatePresence>
          {sidePanel && (
            <motion.div
              key="panel"
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: 340, opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="flex-shrink-0 bg-gray-900 border-l border-gray-800 overflow-hidden hidden md:block"
            >
              <div className="w-[340px] h-full flex flex-col">
                {isChatOpen && (
                  <ChatPanel
                    messages={messages}
                    onSendMessage={handleSendMessage}
                    currentUserId={user?.id || ''}
                    onClose={toggleChat}
                  />
                )}
                {isParticipantsOpen && !isChatOpen && !isAIOpen && (
                  <ParticipantsPanel
                    participants={[
                      { id: user?.id || 'local', userId: user?.id || 'local', userName: user?.fullName || 'You', isHost: true, isMuted, isVideoOff, isHandRaised, isScreenSharing, joinedAt: new Date().toISOString() },
                      ...participants,
                    ]}
                    onClose={toggleParticipants}
                  />
                )}
                {isAIOpen && !isChatOpen && (
                  <AICopilot
                    meetingTitle={currentMeeting?.title || 'Meeting'}
                    currentUserName={user?.fullName || 'You'}
                    participantCount={totalParticipants}
                    messageCount={messages.length}
                    onClose={() => setIsAIOpen(false)}
                  />
                )}
                {isCollabOpen && !isChatOpen && !isAIOpen && (
                  <CollabPanel
                    meetingTitle={currentMeeting?.title || 'Meeting'}
                    currentUserName={user?.fullName || 'You'}
                    onClose={() => setIsCollabOpen(false)}
                    onSocketEmit={(event, data) => socketService.emit(event, data, meetingId)}
                  />
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Mobile slide-up panels */}
        <AnimatePresence>
          {(isChatOpen || isParticipantsOpen || isAIOpen) && (
            <motion.div
              className="md:hidden fixed inset-0 z-50"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <div
                className="absolute inset-0 bg-black/60"
                onClick={() => { if (isChatOpen) toggleChat(); else if (isParticipantsOpen) toggleParticipants(); else if (isAIOpen) setIsAIOpen(false); else setIsCollabOpen(false) }}
              />
              <motion.div
                className="absolute bottom-0 left-0 right-0 h-3/4 bg-gray-900 rounded-t-2xl overflow-hidden"
                initial={{ y: '100%' }}
                animate={{ y: 0 }}
                exit={{ y: '100%' }}
                transition={{ type: 'spring', damping: 30, stiffness: 300 }}
              >
                {isChatOpen && (
                  <ChatPanel messages={messages} onSendMessage={handleSendMessage} currentUserId={user?.id || ''} onClose={toggleChat} />
                )}
                {isParticipantsOpen && !isChatOpen && (
                  <ParticipantsPanel
                    participants={[
                      { id: user?.id || 'local', userId: user?.id || 'local', userName: user?.fullName || 'You', isHost: true, isMuted, isVideoOff, isHandRaised, isScreenSharing, joinedAt: new Date().toISOString() },
                      ...participants,
                    ]}
                    onClose={toggleParticipants}
                  />
                )}
                {isAIOpen && !isChatOpen && !isParticipantsOpen && (
                  <AICopilot
                    meetingTitle={currentMeeting?.title || 'Meeting'}
                    currentUserName={user?.fullName || 'You'}
                    participantCount={totalParticipants}
                    messageCount={messages.length}
                    onClose={() => setIsAIOpen(false)}
                  />
                )}
                {isCollabOpen && !isChatOpen && !isParticipantsOpen && !isAIOpen && (
                  <CollabPanel
                    meetingTitle={currentMeeting?.title || 'Meeting'}
                    currentUserName={user?.fullName || 'You'}
                    onClose={() => setIsCollabOpen(false)}
                    onSocketEmit={(event, data) => socketService.emit(event, data, meetingId)}
                  />
                )}
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* ── Control Bar ────────────────────────────────────────────────────── */}
      <div className="flex-shrink-0 relative">
        <ControlBar
          isMuted={isMuted}
          isVideoOff={isVideoOff}
          isScreenSharing={isScreenSharing}
          isHandRaised={isHandRaised}
          viewMode={viewMode}
          isChatOpen={isChatOpen}
          isParticipantsOpen={isParticipantsOpen}
          unreadCount={unreadCount}
          networkQuality={networkStats.quality}
          activeReactions={activeReactions}
          meetingId={meetingId || ''}
          participantCount={totalParticipants}
          onToggleMute={handleToggleMute}
          onToggleVideo={handleToggleVideo}
          onToggleScreen={handleToggleScreen}
          onToggleHand={handleToggleHand}
          onToggleChat={toggleChat}
          onToggleParticipants={toggleParticipants}
          onSetViewMode={setViewMode}
          onSendReaction={handleSendReaction}
          onEndCall={handleEndCall}
          isAIOpen={isAIOpen}
          onToggleAI={() => { setIsAIOpen(v => !v); if (isChatOpen) toggleChat(); if (isParticipantsOpen) toggleParticipants(); if (isCollabOpen) setIsCollabOpen(false) }}
          isCollabOpen={isCollabOpen}
          onToggleCollab={() => { setIsCollabOpen(v => !v); if (isChatOpen) toggleChat(); if (isParticipantsOpen) toggleParticipants(); if (isAIOpen) setIsAIOpen(false) }}
          showLiveCaptions={showLiveCaptions}
          onToggleCaptions={() => setShowLiveCaptions(v => !v)}
        />
      </div>

      {/* ── Live Captions ────────────────────────────────────────────────── */}
      <LiveCaptions isOpen={showLiveCaptions} onClose={() => setShowLiveCaptions(false)} />
    </div>
  )
}

// ── Meeting duration timer ─────────────────────────────────────────────────
function MeetingTimer() {
  const [seconds, setSeconds] = useState(0)

  useEffect(() => {
    const id = setInterval(() => setSeconds((s) => s + 1), 1000)
    return () => clearInterval(id)
  }, [])

  const h = Math.floor(seconds / 3600)
  const m = Math.floor((seconds % 3600) / 60)
  const s = seconds % 60
  const fmt = (n: number) => String(n).padStart(2, '0')

  return (
    <span className="text-gray-400 text-sm font-mono tabular-nums">
      {h > 0 ? `${fmt(h)}:` : ''}{fmt(m)}:{fmt(s)}
    </span>
  )
}
