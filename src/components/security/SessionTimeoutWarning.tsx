import { useEffect, useState, useCallback, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useAuthStore } from '../../store/authStore'
import { useNavigate } from 'react-router-dom'

const IDLE_TIMEOUT = 30 * 60 * 1000
const WARN_BEFORE  =  2 * 60 * 1000

export default function SessionTimeoutWarning() {
  const { isAuthenticated, logout } = useAuthStore()
  const navigate = useNavigate()
  const [showWarning, setShowWarning] = useState(false)
  const [secondsLeft, setSecondsLeft] = useState(120)
  const idleTimer    = useRef<ReturnType<typeof setTimeout>>()
  const warnTimer    = useRef<ReturnType<typeof setTimeout>>()
  const countdownRef = useRef<ReturnType<typeof setInterval>>()

  const reset = useCallback(() => {
    if (!isAuthenticated) return
    setShowWarning(false)
    clearTimeout(idleTimer.current)
    clearTimeout(warnTimer.current)
    clearInterval(countdownRef.current)

    warnTimer.current = setTimeout(() => {
      setSecondsLeft(120)
      setShowWarning(true)
      countdownRef.current = setInterval(() => {
        setSecondsLeft(s => { if (s <= 1) { clearInterval(countdownRef.current); return 0 } return s - 1 })
      }, 1000)
    }, IDLE_TIMEOUT - WARN_BEFORE)

    idleTimer.current = setTimeout(async () => { await logout(); navigate('/login') }, IDLE_TIMEOUT)
  }, [isAuthenticated, logout, navigate])

  useEffect(() => {
    if (!isAuthenticated) return
    const events = ['mousemove', 'keydown', 'click', 'touchstart', 'scroll']
    events.forEach(e => window.addEventListener(e, reset, { passive: true }))
    reset()
    return () => {
      events.forEach(e => window.removeEventListener(e, reset))
      clearTimeout(idleTimer.current); clearTimeout(warnTimer.current); clearInterval(countdownRef.current)
    }
  }, [isAuthenticated, reset])

  return (
    <AnimatePresence>
      {showWarning && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/60 z-[999] flex items-center justify-center p-4">
          <motion.div initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9 }}
            className="bg-gray-900 border border-yellow-500/50 rounded-2xl p-8 max-w-sm w-full text-center shadow-2xl">
            <div className="text-5xl mb-4">⏱️</div>
            <h3 className="text-white font-bold text-xl mb-2">Session expiring soon</h3>
            <p className="text-gray-400 text-sm mb-6">
              You'll be logged out in{' '}
              <span className="text-yellow-400 font-bold text-lg">{secondsLeft}s</span>{' '}
              due to inactivity.
            </p>
            <div className="flex gap-3">
              <button onClick={reset}
                className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-xl font-semibold transition">
                Stay logged in
              </button>
              <button onClick={async () => { await logout(); navigate('/login') }}
                className="flex-1 bg-gray-800 hover:bg-gray-700 text-gray-300 py-3 rounded-xl transition">
                Log out
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
