import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'

interface Props {
  meetingTitle: string
  hostName: string
  onAdmitted: () => void
  onLeave: () => void
}

export default function WaitingRoom({ meetingTitle, hostName, onAdmitted, onLeave }: Props) {
  const [dots, setDots] = useState('.')
  const [waitTime, setWaitTime] = useState(0)

  useEffect(() => {
    const d = setInterval(() => setDots(p => p.length >= 3 ? '.' : p + '.'), 600)
    const t = setInterval(() => setWaitTime(s => s + 1), 1000)
    // Simulate host admitting after 8s in demo
    const admit = setTimeout(() => onAdmitted(), 8000)
    return () => { clearInterval(d); clearInterval(t); clearTimeout(admit) }
  }, [onAdmitted])

  const fmt = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`

  return (
    <div className="h-screen flex items-center justify-center bg-gray-950">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
        className="text-center max-w-md mx-auto px-6">
        <div className="w-20 h-20 rounded-full bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center mx-auto mb-6 shadow-lg shadow-blue-500/30">
          <span className="text-4xl">🚪</span>
        </div>
        <h1 className="text-white text-2xl font-bold mb-2">{meetingTitle}</h1>
        <p className="text-gray-400 mb-8">Waiting for <span className="text-white font-medium">{hostName}</span> to admit you</p>

        <motion.div animate={{ scale: [1, 1.05, 1] }} transition={{ repeat: Infinity, duration: 2 }}
          className="w-16 h-16 rounded-full border-4 border-blue-500/40 border-t-blue-500 animate-spin mx-auto mb-6" />

        <p className="text-gray-500 text-sm mb-2">Waiting{dots}</p>
        <p className="text-gray-700 text-xs mb-8">{fmt(waitTime)} elapsed</p>

        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-4 mb-6 text-sm text-gray-400">
          <p className="mb-1">🎤 Make sure your mic and camera are ready</p>
          <p>🔇 You are muted while waiting</p>
        </div>

        <button onClick={onLeave} className="text-gray-500 hover:text-white text-sm transition underline">
          Leave waiting room
        </button>
      </motion.div>
    </div>
  )
}
