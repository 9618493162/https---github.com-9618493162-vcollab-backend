import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { AlertTriangle } from 'lucide-react'

interface RateLimitIndicatorProps {
  onRateLimitExceeded?: () => void
}

export default function RateLimitIndicator({ onRateLimitExceeded }: RateLimitIndicatorProps) {
  const [isLimited, setIsLimited] = useState(false)
  const [message, setMessage] = useState('')

  useEffect(() => {
    // Listen for rate limit events from API
    const handleRateLimit = (event: CustomEvent) => {
      setIsLimited(true)
      setMessage(event.detail.message || 'Too many requests. Please wait.')
      onRateLimitExceeded?.()

      setTimeout(() => {
        setIsLimited(false)
      }, 5000)
    }

    window.addEventListener('ratelimit' as any, handleRateLimit as EventListener)
    return () => window.removeEventListener('ratelimit' as any, handleRateLimit as EventListener)
  }, [onRateLimitExceeded])

  return (
    <AnimatePresence>
      {isLimited && (
        <motion.div
          initial={{ opacity: 0, y: -50 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -50 }}
          className="fixed top-4 right-4 z-[999] max-w-md"
        >
          <div className="bg-orange-500/10 border border-orange-500/50 rounded-xl p-4 backdrop-blur-lg shadow-lg">
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-orange-500 mt-0.5 flex-shrink-0" />
              <div>
                <h4 className="text-white font-semibold text-sm mb-1">Rate Limit Exceeded</h4>
                <p className="text-gray-300 text-xs leading-relaxed">{message}</p>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
