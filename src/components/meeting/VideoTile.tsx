import { useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { NetworkQuality } from '../../types'
import NetworkIndicator from './NetworkIndicator'

interface VideoTileProps {
  userId: string
  userName: string
  stream: MediaStream | null
  isMuted: boolean
  isVideoOff: boolean
  isHandRaised: boolean
  isScreenSharing?: boolean
  isActiveSpeaker?: boolean
  isLocal?: boolean
  networkQuality?: NetworkQuality
  className?: string
  large?: boolean
}

// Color palette for avatar backgrounds when video is off
const AVATAR_COLORS = [
  'from-blue-500 to-indigo-600',
  'from-purple-500 to-pink-600',
  'from-green-500 to-teal-600',
  'from-orange-500 to-red-600',
  'from-cyan-500 to-blue-600',
  'from-rose-500 to-pink-600',
]

function getColor(userId: string) {
  let hash = 0
  for (let i = 0; i < userId.length; i++) {
    hash = userId.charCodeAt(i) + ((hash << 5) - hash)
  }
  return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length]
}

export default function VideoTile({
  userId,
  userName,
  stream,
  isMuted,
  isVideoOff,
  isHandRaised,
  isScreenSharing = false,
  isActiveSpeaker = false,
  isLocal = false,
  networkQuality = 'unknown',
  className = '',
  large = false,
}: VideoTileProps) {
  const videoRef = useRef<HTMLVideoElement>(null)

  useEffect(() => {
    if (videoRef.current && stream) {
      videoRef.current.srcObject = stream
      videoRef.current.play().catch(() => {})
    }
  }, [stream])

  const initials = userName
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)

  const showVideo = stream && !isVideoOff

  return (
    <div
      className={`relative bg-gray-800 rounded-xl overflow-hidden aspect-video ${
        isActiveSpeaker ? 'ring-2 ring-blue-500 ring-offset-2 ring-offset-gray-900' : ''
      } ${className}`}
    >
      {/* Video element */}
      {showVideo ? (
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted={isLocal}
          className="w-full h-full object-cover"
        />
      ) : (
        // Avatar fallback
        <div className="absolute inset-0 flex items-center justify-center bg-gray-900">
          <div
            className={`bg-gradient-to-br ${getColor(userId)} rounded-full flex items-center justify-center ${
              large ? 'w-28 h-28 text-4xl' : 'w-16 h-16 text-xl'
            } font-bold text-white shadow-lg`}
          >
            {initials}
          </div>
        </div>
      )}

      {/* Active speaker indicator — animated border glow */}
      <AnimatePresence>
        {isActiveSpeaker && (
          <motion.div
            className="absolute inset-0 rounded-xl pointer-events-none"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            style={{ boxShadow: 'inset 0 0 0 2px #3b82f6' }}
          />
        )}
      </AnimatePresence>

      {/* Bottom left — name + screen share badge */}
      <div className="absolute bottom-2 left-2 flex items-center gap-1.5">
        {isScreenSharing && (
          <span className="bg-green-600 text-white text-xs font-medium px-1.5 py-0.5 rounded">
            Sharing
          </span>
        )}
        <span className="bg-black/60 backdrop-blur-sm text-white text-xs font-medium px-2 py-0.5 rounded">
          {isLocal ? `${userName} (You)` : userName}
        </span>
      </div>

      {/* Top right — mute icon */}
      {isMuted && (
        <div className="absolute top-2 right-2 bg-red-600/90 p-1.5 rounded-full">
          <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
            <path
              fillRule="evenodd"
              d="M9.383 3.076A1 1 0 0110 4v12a1 1 0 01-1.707.707L4.586 13H2a1 1 0 01-1-1V8a1 1 0 011-1h2.586l3.707-3.707a1 1 0 011.09-.217zM14.657 2.929a1 1 0 011.414 0A9.972 9.972 0 0119 10a9.972 9.972 0 01-2.929 7.071 1 1 0 01-1.414-1.414A7.971 7.971 0 0017 10c0-2.21-.894-4.208-2.343-5.657a1 1 0 010-1.414z"
              clipRule="evenodd"
            />
            <line x1="3" y1="3" x2="17" y2="17" stroke="white" strokeWidth="2" />
          </svg>
        </div>
      )}

      {/* Top left — raise hand */}
      <AnimatePresence>
        {isHandRaised && (
          <motion.div
            className="absolute top-2 left-2 text-xl"
            initial={{ scale: 0, y: 10 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0, y: 10 }}
          >
            ✋
          </motion.div>
        )}
      </AnimatePresence>

      {/* Bottom right — network indicator */}
      <div className="absolute bottom-2 right-2">
        <NetworkIndicator quality={networkQuality} />
      </div>
    </div>
  )
}
