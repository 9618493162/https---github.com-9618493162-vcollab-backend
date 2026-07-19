import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

interface Props {
  isRecording: boolean
  onToggle: () => void
  isHost: boolean
}

export default function RecordingBadge({ isRecording, onToggle, isHost }: Props) {
  const [duration, setDuration] = useState(0)

  useEffect(() => {
    if (!isRecording) { setDuration(0); return }
    const id = setInterval(() => setDuration(s => s + 1), 1000)
    return () => clearInterval(id)
  }, [isRecording])

  const fmt = (s: number) => `${String(Math.floor(s / 3600)).padStart(2, '0')}:${String(Math.floor((s % 3600) / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`

  return (
    <div className="flex items-center gap-2">
      <AnimatePresence>
        {isRecording && (
          <motion.div initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}
            className="flex items-center gap-1.5 bg-red-600/20 border border-red-500/40 px-3 py-1.5 rounded-full">
            <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
            <span className="text-red-300 text-xs font-mono font-semibold">{fmt(duration)}</span>
            <span className="text-red-400 text-xs">REC</span>
          </motion.div>
        )}
      </AnimatePresence>

      {isHost && (
        <button onClick={onToggle}
          className={`px-3 py-1.5 rounded-full text-xs font-medium transition border ${
            isRecording
              ? 'bg-red-600/20 border-red-500/40 text-red-300 hover:bg-red-600/40'
              : 'bg-gray-800 border-gray-700 text-gray-400 hover:text-white hover:border-gray-500'
          }`}>
          {isRecording ? '⏹ Stop' : '⏺ Record'}
        </button>
      )}
    </div>
  )
}
