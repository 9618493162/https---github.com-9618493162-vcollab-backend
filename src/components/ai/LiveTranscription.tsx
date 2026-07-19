import { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

interface TranscriptLine {
  id: string
  speaker: string
  text: string
  time: string
  final: boolean
}

interface Props {
  currentUserName: string
  onTranscriptUpdate: (fullText: string) => void
}

// Web Speech API types
declare global {
  interface Window {
    SpeechRecognition: any
    webkitSpeechRecognition: any
  }
}

export default function LiveTranscription({ currentUserName, onTranscriptUpdate }: Props) {
  const [lines, setLines] = useState<TranscriptLine[]>([])
  const [isListening, setIsListening] = useState(false)
  const [supported, setSupported] = useState(true)
  const [interim, setInterim] = useState('')
  const recognitionRef = useRef<any>(null)
  const scrollRef = useRef<HTMLDivElement>(null)
  const fullTextRef = useRef('')

  useEffect(() => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!SR) { setSupported(false); return }

    const recognition = new SR()
    recognition.continuous = true
    recognition.interimResults = true
    recognition.lang = 'en-US'

    recognition.onresult = (event: any) => {
      let interimText = ''
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const result = event.results[i]
        if (result.isFinal) {
          const text = result[0].transcript.trim()
          if (!text) continue
          const line: TranscriptLine = {
            id: Date.now().toString(),
            speaker: currentUserName,
            text,
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            final: true,
          }
          setLines(prev => {
            const next = [...prev, line]
            // Keep last 100 lines to avoid memory issues
            return next.slice(-100)
          })
          fullTextRef.current += `${currentUserName}: ${text}\n`
          onTranscriptUpdate(fullTextRef.current)
          setInterim('')
        } else {
          interimText += result[0].transcript
        }
      }
      setInterim(interimText)
    }

    recognition.onerror = (e: any) => {
      if (e.error !== 'no-speech') console.warn('Speech recognition error:', e.error)
    }

    recognition.onend = () => {
      // Auto-restart if still supposed to be active
      if (isListening) {
        try { 
          recognition.start() 
        } catch (err) {
          console.warn('Failed to restart recognition:', err)
        }
      }
    }

    recognitionRef.current = recognition
    return () => { 
      try { 
        recognition.stop() 
      } catch (err) {
        console.warn('Failed to stop recognition:', err)
      }
    }
  }, [currentUserName])

  // Auto-scroll
  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lines, interim])

  const toggle = () => {
    if (!recognitionRef.current) return
    if (isListening) {
      recognitionRef.current.stop()
      setIsListening(false)
      setInterim('')
    } else {
      try {
        recognitionRef.current.start()
        setIsListening(true)
      } catch (e) {
        console.warn('Speech recognition start error:', e)
      }
    }
  }

  const clearTranscript = () => {
    setLines([])
    fullTextRef.current = ''
    onTranscriptUpdate('')
  }

  if (!supported) {
    return (
      <div className="p-4 text-center text-gray-400 text-sm">
        <p className="text-2xl mb-2">🎤</p>
        <p>Live transcription requires Chrome or Edge.</p>
      </div>
    )
  }

  return (
    <div className="flex flex-col h-full">
      {/* Controls */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-gray-700">
        <button
          onClick={toggle}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition ${
            isListening
              ? 'bg-red-600 hover:bg-red-700 text-white'
              : 'bg-blue-600 hover:bg-blue-700 text-white'
          }`}
        >
          {isListening ? (
            <>
              <span className="w-2 h-2 rounded-full bg-white animate-pulse" />
              Stop recording
            </>
          ) : (
            <>🎤 Start transcription</>
          )}
        </button>
        {lines.length > 0 && (
          <button onClick={clearTranscript} className="text-gray-400 hover:text-white text-xs transition">
            Clear
          </button>
        )}
      </div>

      {/* Transcript */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-3">
        {lines.length === 0 && !interim && (
          <div className="text-center text-gray-500 text-sm mt-8">
            <p className="text-3xl mb-3">🎙️</p>
            <p>{isListening ? 'Listening… start speaking' : 'Press "Start transcription" to begin'}</p>
          </div>
        )}

        <AnimatePresence initial={false}>
          {lines.map((line) => (
            <motion.div
              key={line.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="group"
            >
              <div className="flex items-baseline gap-2 mb-0.5">
                <span className="text-blue-400 text-xs font-semibold">{line.speaker}</span>
                <span className="text-gray-600 text-xs">{line.time}</span>
              </div>
              <p className="text-gray-200 text-sm leading-relaxed">{line.text}</p>
            </motion.div>
          ))}
        </AnimatePresence>

        {/* Interim (in-progress) text */}
        {interim && (
          <div className="opacity-50">
            <div className="flex items-baseline gap-2 mb-0.5">
              <span className="text-blue-400 text-xs font-semibold">{currentUserName}</span>
              <span className="text-gray-600 text-xs">now</span>
            </div>
            <p className="text-gray-400 text-sm italic">{interim}</p>
          </div>
        )}
      </div>

      {/* Footer stats */}
      {lines.length > 0 && (
        <div className="px-4 py-2 border-t border-gray-700 text-gray-500 text-xs">
          {lines.length} utterance{lines.length !== 1 ? 's' : ''} · {fullTextRef.current.split(' ').length} words
        </div>
      )}
    </div>
  )
}
