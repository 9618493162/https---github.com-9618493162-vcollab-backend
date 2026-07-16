import { useRef, useEffect } from 'react'
import { motion } from 'framer-motion'

interface Props {
  stream: MediaStream | null
  userName: string
  isVideoOff: boolean
  isMuted: boolean
}

export default function FloatingSelfView({ stream, userName, isVideoOff, isMuted }: Props) {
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

  return (
    <motion.div
      drag
      dragMomentum={false}
      dragElastic={0}
      className="absolute bottom-24 right-4 z-40 cursor-grab active:cursor-grabbing"
      initial={{ x: 0, y: 0 }}
      style={{ touchAction: 'none' }}
    >
      <div className="w-36 h-24 rounded-xl overflow-hidden shadow-2xl border-2 border-gray-700 bg-gray-800 relative">
        {!isVideoOff && stream ? (
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className="w-full h-full object-cover scale-x-[-1]"
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center bg-gray-900">
            <span className="text-white font-bold text-lg">{initials}</span>
          </div>
        )}

        {/* Muted badge */}
        {isMuted && (
          <div className="absolute bottom-1 right-1 bg-red-600/90 rounded-full p-1">
            <svg className="w-2.5 h-2.5 text-white" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd"
                d="M9.383 3.076A1 1 0 0110 4v12a1 1 0 01-1.707.707L4.586 13H2a1 1 0 01-1-1V8a1 1 0 011-1h2.586l3.707-3.707a1 1 0 011.09-.217z"
                clipRule="evenodd" />
            </svg>
          </div>
        )}

        {/* "You" label */}
        <div className="absolute bottom-1 left-1 bg-black/60 text-white text-xs px-1.5 py-0.5 rounded">
          You
        </div>
      </div>
    </motion.div>
  )
}
