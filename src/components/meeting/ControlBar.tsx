import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ViewMode, EmojiType, EmojiReaction } from '../../types'
import EmojiReactions from './EmojiReactions'
import NetworkIndicator from './NetworkIndicator'
import { NetworkQuality } from '../../types'

// ── Heroicons inline SVGs (avoids extra import overhead) ──────────────────────
const Icons = {
  MicOn: () => (
    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
      <path d="M12 1a4 4 0 0 0-4 4v7a4 4 0 0 0 8 0V5a4 4 0 0 0-4-4z"/>
      <path d="M19 10v2a7 7 0 0 1-14 0v-2H3v2a9 9 0 0 0 8 8.94V23h2v-2.06A9 9 0 0 0 21 12v-2h-2z"/>
    </svg>
  ),
  MicOff: () => (
    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
      <path d="M19 10v2a7 7 0 0 1-1.19 3.91L4 2.1 2.1 4l2.8 2.8A3.98 3.98 0 0 0 8 9.72V12a4 4 0 0 0 6.54 3.08l1.38 1.38A6.99 6.99 0 0 1 5 12v-2H3v2a9 9 0 0 0 8 8.94V23h2v-2.06a8.99 8.99 0 0 0 5.54-3.13L21.9 21l1.41-1.41L3 1 1.59 2.41 4.17 5H4v.17L19 20.83V10z"/>
      <path d="M12 1a4 4 0 0 0-4 4v.17L15.83 13A4 4 0 0 0 16 12V5a4 4 0 0 0-4-4z"/>
    </svg>
  ),
  CamOn: () => (
    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
      <path d="M15 8v8H5V8h10m1-2H4a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-3.5l4 4v-11l-4 4V7a1 1 0 0 0-1-1z"/>
    </svg>
  ),
  CamOff: () => (
    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
      <path d="M18 10.48V6a1 1 0 0 0-1-1H4.83L18 18.17V10.48zM3.27 2L2 3.27 4.73 6H4a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h13c.21 0 .39-.08.54-.18L19.73 20 21 18.73 3.27 2zM20 6.22l-4 4V18h1a1 1 0 0 0 1-1v-4.48l4 3.98V7l-2 .78V6.22z"/>
    </svg>
  ),
  Screen: () => (
    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
      <path d="M20 3H4a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h6v2H8v2h8v-2h-2v-2h6a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2zm0 13H4V5h16v11z"/>
    </svg>
  ),
  Hand: () => (
    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
      <path d="M21 7c0-1.1-.9-2-2-2s-2 .9-2 2V5c0-1.1-.9-2-2-2s-2 .9-2 2V4c0-1.1-.9-2-2-2s-2 .9-2 2v6l-2.5-2.5C5.9 6.9 5 6.9 4.4 7.5s-.6 1.6 0 2.1L9 14v4c0 2.2 1.8 4 4 4h4c2.2 0 4-1.8 4-4V7z"/>
    </svg>
  ),
  Chat: () => (
    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
      <path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2z"/>
    </svg>
  ),
  Participants: () => (
    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
      <path d="M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5c-1.66 0-3 1.34-3 3s1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5C6.34 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z"/>
    </svg>
  ),
  Gallery: () => (
    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
      <path d="M3 3h8v8H3zm0 10h8v8H3zm10-10h8v8h-8zm0 10h8v8h-8z"/>
    </svg>
  ),
  Speaker: () => (
    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
      <path d="M3 3h18v14H3zm0 16h8v2H3zm10 0h8v2h-8z"/>
    </svg>
  ),
  EndCall: () => (
    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
      <path d="M6.6 10.8c1.4 2.8 3.8 5.1 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1-9.4 0-17-7.6-17-17 0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.3 0 .7-.2 1L6.6 10.8z"/>
    </svg>
  ),
  More: () => (
    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
      <path d="M12 8c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm0 2c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm0 6c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2z"/>
    </svg>
  ),
  AI: () => (
    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
      <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 14H9V8h2v8zm4 0h-2V8h2v8z"/>
      <path d="M9 8h2v8H9zm4 0h2v8h-2z" opacity="0"/>
      <circle cx="12" cy="12" r="3"/>
      <path d="M12 1L9 5h6zM12 23l3-4H9zM1 12l4 3V9zM23 12l-4-3v6z"/>
    </svg>
  ),
  CC: () => (
    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
      <path d="M19 4H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2zm-8 7H9.5v-.5h-2v3h2V13H11v1a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1v-4a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1v1zm5 0h-1.5v-.5h-2v3h2V13H16v1a1 1 0 0 1-1 1h-2a1 1 0 0 1-1-1v-4a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1v1z"/>
    </svg>
  ),
}

// ── Types ────────────────────────────────────────────────────────────────────
interface Props {
  // Media state
  isMuted: boolean
  isVideoOff: boolean
  isScreenSharing: boolean
  isHandRaised: boolean
  // View
  viewMode: ViewMode
  // Panels
  isChatOpen: boolean
  isParticipantsOpen: boolean
  unreadCount: number
  // Network
  networkQuality: NetworkQuality
  // Emoji
  activeReactions: EmojiReaction[]
  // Meeting info
  meetingId: string
  participantCount: number
  // Handlers
  onToggleMute: () => void
  onToggleVideo: () => void
  onToggleScreen: () => void
  onToggleHand: () => void
  onToggleChat: () => void
  onToggleParticipants: () => void
  onSetViewMode: (mode: ViewMode) => void
  onSendReaction: (emoji: EmojiType) => void
  onEndCall: () => void
  isAIOpen: boolean
  onToggleAI: () => void
  isCollabOpen: boolean
  onToggleCollab: () => void
  showLiveCaptions?: boolean
  onToggleCaptions?: () => void
}

// ── Sub-component: IconButton ─────────────────────────────────────────────────
function Btn({
  onClick, active = false, danger = false, title, children, badge,
}: {
  onClick: () => void
  active?: boolean
  danger?: boolean
  title: string
  children: React.ReactNode
  badge?: number
}) {
  return (
    <motion.button
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      onClick={onClick}
      title={title}
      className={`relative p-3.5 rounded-xl transition-all touch-manipulation select-none shadow-lg
        ${danger
          ? 'bg-gradient-to-br from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 shadow-red-500/25'
          : active
            ? 'bg-gradient-to-br from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 shadow-blue-500/25'
            : 'bg-gray-800/80 backdrop-blur-sm hover:bg-gray-700/80 border border-gray-700/50'
        }`}
    >
      <span className="text-white">{children}</span>
      {badge != null && badge > 0 && (
        <motion.span
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="absolute -top-1 -right-1 w-5 h-5 bg-gradient-to-br from-red-500 to-pink-500 rounded-full flex items-center justify-center shadow-lg"
        >
          <span className="text-white text-[10px] font-bold leading-none">
            {badge > 9 ? '9+' : badge}
          </span>
        </motion.span>
      )}
    </motion.button>
  )
}

// ── View Mode Toggle ──────────────────────────────────────────────────────────
function ViewToggle({ mode, onChange }: { mode: ViewMode; onChange: (m: ViewMode) => void }) {
  return (
    <div className="flex bg-gray-900 rounded-full p-0.5 gap-0.5">
      <button
        onClick={() => onChange('gallery')}
        title="Gallery view"
        className={`p-2 rounded-full transition ${mode === 'gallery' ? 'bg-blue-600 text-white' : 'text-gray-400 hover:text-white'}`}
      >
        <Icons.Gallery />
      </button>
      <button
        onClick={() => onChange('speaker')}
        title="Speaker view"
        className={`p-2 rounded-full transition ${mode === 'speaker' ? 'bg-blue-600 text-white' : 'text-gray-400 hover:text-white'}`}
      >
        <Icons.Speaker />
      </button>
    </div>
  )
}

// ── Main ControlBar ───────────────────────────────────────────────────────────
export default function ControlBar({
  isMuted, isVideoOff, isScreenSharing, isHandRaised,
  viewMode, isChatOpen, isParticipantsOpen, unreadCount,
  networkQuality, activeReactions, meetingId, participantCount,
  onToggleMute, onToggleVideo, onToggleScreen, onToggleHand,
  onToggleChat, onToggleParticipants, onSetViewMode, onSendReaction, onEndCall,
  isAIOpen, onToggleAI, isCollabOpen, onToggleCollab,
  showLiveCaptions, onToggleCaptions,
}: Props) {
  const [showMeetingInfo, setShowMeetingInfo] = useState(false)

  return (
    <div className="bg-gray-900/95 backdrop-blur-xl border-t border-gray-800/50 px-6 py-4 shadow-2xl">
      {/* Meeting info tooltip */}
      <AnimatePresence>
        {showMeetingInfo && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            className="absolute bottom-24 left-6 bg-gray-800/95 backdrop-blur-xl border border-gray-700/50 rounded-2xl p-4 shadow-2xl z-50"
          >
            <p className="text-gray-400 text-xs mb-1">Meeting ID</p>
            <p className="text-white font-mono font-semibold text-sm">{meetingId}</p>
            <p className="text-gray-400 text-xs mt-2">{participantCount} participant{participantCount !== 1 ? 's' : ''}</p>
            <div className="flex items-center gap-2 mt-2">
              <NetworkIndicator quality={networkQuality} />
              <span className="text-gray-400 text-xs capitalize">{networkQuality}</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex items-center justify-between max-w-6xl mx-auto">

        {/* LEFT — meeting info + network */}
        <div className="flex items-center gap-3 min-w-[160px]">
          <button
            onClick={() => setShowMeetingInfo((v) => !v)}
            className="flex items-center gap-2 hover:bg-gray-800/50 px-4 py-2 rounded-xl transition backdrop-blur-sm"
          >
            <NetworkIndicator quality={networkQuality} />
            <span className="text-gray-300 text-xs font-mono truncate max-w-[100px]">
              {meetingId}
            </span>
          </button>
        </div>

        {/* CENTER — primary controls */}
        <div className="flex items-center gap-3">
          {/* Mic */}
          <Btn onClick={onToggleMute} active={isMuted} title={isMuted ? 'Unmute' : 'Mute'}>
            {isMuted ? <Icons.MicOff /> : <Icons.MicOn />}
          </Btn>

          {/* Camera */}
          <Btn onClick={onToggleVideo} active={isVideoOff} title={isVideoOff ? 'Start video' : 'Stop video'}>
            {isVideoOff ? <Icons.CamOff /> : <Icons.CamOn />}
          </Btn>

          {/* Screen share */}
          <Btn onClick={onToggleScreen} active={isScreenSharing} title={isScreenSharing ? 'Stop sharing' : 'Share screen'}>
            <Icons.Screen />
          </Btn>

          {/* Raise hand */}
          <Btn onClick={onToggleHand} active={isHandRaised} title={isHandRaised ? 'Lower hand' : 'Raise hand'}>
            <Icons.Hand />
          </Btn>

          {/* Emoji reactions */}
          <EmojiReactions activeReactions={activeReactions} onSendReaction={onSendReaction} />

          {/* END CALL — centre-most prominent button */}
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={onEndCall}
            title="Leave meeting"
            className="relative p-3.5 px-6 rounded-xl bg-gradient-to-br from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 text-white font-semibold transition-all shadow-xl shadow-red-500/25 mx-2"
          >
            <Icons.EndCall />
          </motion.button>

          {/* Chat */}
          <Btn onClick={onToggleChat} active={isChatOpen} title="Chat" badge={isChatOpen ? 0 : unreadCount}>
            <Icons.Chat />
          </Btn>

          {/* Participants */}
          <Btn onClick={onToggleParticipants} active={isParticipantsOpen} title="Participants">
            <Icons.Participants />
          </Btn>

          {/* AI Copilot */}
          <Btn onClick={onToggleAI} active={isAIOpen} title="AI Copilot">
            <span className="text-lg leading-none">✨</span>
          </Btn>

          {/* Collaboration tools */}
          <Btn onClick={onToggleCollab} active={isCollabOpen} title="Collaboration tools">
            <span className="text-lg leading-none">🛠</span>
          </Btn>

          {/* Live Captions */}
          {onToggleCaptions && (
            <Btn onClick={onToggleCaptions} active={showLiveCaptions} title="Live captions">
              <Icons.CC />
            </Btn>
          )}
        </div>

        {/* RIGHT — view mode toggle */}
        <div className="flex items-center justify-end min-w-[160px]">
          <ViewToggle mode={viewMode} onChange={onSetViewMode} />
        </div>
      </div>
    </div>
  )
}
