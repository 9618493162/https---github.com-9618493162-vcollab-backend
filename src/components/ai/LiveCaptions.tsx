import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, Mic } from 'lucide-react'
import { liveCaptionsService } from '../../services/aiFeatures'

interface Caption {
  id: string
  text: string
  isFinal: boolean
  timestamp: number
}

interface LiveCaptionsProps {
  isOpen: boolean
  onClose: () => void
}

export default function LiveCaptions({ isOpen, onClose }: LiveCaptionsProps) {
  const [captions, setCaptions] = useState<Caption[]>([])
  const [isListening, setIsListening] = useState(false)
  const [isSupported, setIsSupported] = useState(true)

  useEffect(() => {
    setIsSupported(liveCaptionsService.isAvailable())
  }, [])

  useEffect(() => {
    if (isOpen && isSupported) {
      startCaptions()
    } else {
      stopCaptions()
    }

    return () => {
      stopCaptions()
    }
  }, [isOpen])

  const startCaptions = () => {
    setIsListening(true)
    
    liveCaptionsService.start((text, isFinal) => {
      const newCaption: Caption = {
        id: Date.now().toString(),
        text,
        isFinal,
        timestamp: Date.now()
      }

      setCaptions(prev => {
        // If final, add to list
        if (isFinal) {
          return [...prev.filter(c => c.isFinal), newCaption].slice(-10) // Keep last 10
        }
        // If interim, replace last interim caption
        return [...prev.filter(c => c.isFinal), newCaption]
      })
    })
  }

  const stopCaptions = () => {
    setIsListening(false)
    liveCaptionsService.stop()
  }

  if (!isOpen) return null

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 20 }}
      className="fixed bottom-20 left-1/2 transform -translate-x-1/2 w-full max-w-2xl px-4 z-40"
    >
      <div className="bg-black/90 backdrop-blur-xl rounded-2xl border border-gray-700 shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-gray-700">
          <div className="flex items-center gap-2">
            <div className={`w-2 h-2 rounded-full ${isListening ? 'bg-red-500 animate-pulse' : 'bg-gray-500'}`} />
            <span className="text-white font-medium text-sm">Live Captions</span>
            {isListening && (
              <Mic className="w-4 h-4 text-red-500" />
            )}
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white transition p-1"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Captions */}
        <div className="p-4 max-h-48 overflow-y-auto">
          {!isSupported ? (
            <div className="text-center py-8">
              <p className="text-gray-400 text-sm mb-2">
                Live captions are not supported in your browser
              </p>
              <p className="text-gray-500 text-xs">
                Try using Chrome or Edge for the best experience
              </p>
            </div>
          ) : captions.length === 0 ? (
            <div className="text-center py-8">
              <Mic className="w-12 h-12 text-gray-600 mx-auto mb-3" />
              <p className="text-gray-400 text-sm">
                Start speaking to see live captions...
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              <AnimatePresence mode="popLayout">
                {captions.map((caption) => (
                  <motion.div
                    key={caption.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                    className={`${
                      caption.isFinal 
                        ? 'text-white' 
                        : 'text-gray-400 italic'
                    }`}
                  >
                    <p className="text-sm leading-relaxed">
                      {caption.text}
                    </p>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          )}
        </div>

        {/* Footer Info */}
        {isSupported && (
          <div className="px-4 py-2 border-t border-gray-700 bg-gray-900/50">
            <p className="text-xs text-gray-500 text-center">
              🤖 Powered by browser's Speech Recognition API • Free & Private
            </p>
          </div>
        )}
      </div>
    </motion.div>
  )
}
