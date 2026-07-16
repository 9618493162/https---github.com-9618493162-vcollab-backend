import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { aiService } from '../../services/ai'

interface ActionItem {
  task: string
  assignee: string | null
  deadline: string | null
  priority: 'high' | 'medium' | 'low'
  done: boolean
}

interface Props {
  transcript: string
}

const PRIORITY_STYLE = {
  high:   'bg-red-500/20 text-red-300 border-red-500/30',
  medium: 'bg-yellow-500/20 text-yellow-300 border-yellow-500/30',
  low:    'bg-green-500/20 text-green-300 border-green-500/30',
}

export default function ActionItems({ transcript }: Props) {
  const [items, setItems] = useState<ActionItem[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const extract = async () => {
    if (transcript.trim().length < 20) {
      setError('Need more transcript text first.')
      return
    }
    setLoading(true)
    setError('')
    try {
      const raw = await aiService.extractActionItems(transcript)
      setItems(raw.map(item => ({ ...item, done: false })))
    } catch (e: any) {
      setError(e.response?.data?.message || 'Failed to extract action items.')
    } finally {
      setLoading(false)
    }
  }

  const toggleDone = (i: number) => {
    setItems(prev => prev.map((item, idx) => idx === i ? { ...item, done: !item.done } : item))
  }

  const removeItem = (i: number) => {
    setItems(prev => prev.filter((_, idx) => idx !== i))
  }

  const copyAll = () => {
    const text = items.map(item =>
      `[ ] ${item.task}${item.assignee ? ` — @${item.assignee}` : ''}${item.deadline ? ` (${item.deadline})` : ''}`
    ).join('\n')
    navigator.clipboard.writeText(text)
  }

  const pending = items.filter(i => !i.done).length

  return (
    <div className="flex flex-col h-full">
      <div className="px-4 py-3 border-b border-gray-700">
        <button
          onClick={extract}
          disabled={loading}
          className="w-full bg-gradient-to-r from-orange-600 to-red-600 hover:opacity-90 disabled:opacity-50 text-white py-2.5 rounded-lg text-sm font-medium transition flex items-center justify-center gap-2"
        >
          {loading ? (
            <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />Extracting…</>
          ) : (
            <>⚡ Extract Action Items</>
          )}
        </button>
        {error && <p className="text-red-400 text-xs mt-2 text-center">{error}</p>}
      </div>

      <div className="flex-1 overflow-y-auto p-4">
        {items.length === 0 && !loading && (
          <div className="text-center text-gray-500 text-sm mt-8">
            <p className="text-3xl mb-3">✅</p>
            <p>Extract action items from your meeting transcript.</p>
            {transcript.length < 20 && (
              <p className="text-yellow-500 text-xs mt-2">⚠️ Start transcription first.</p>
            )}
          </div>
        )}

        {items.length > 0 && (
          <>
            <div className="flex justify-between items-center mb-3">
              <span className="text-gray-400 text-xs">{pending} pending · {items.length - pending} done</span>
              <button onClick={copyAll} className="text-xs text-blue-400 hover:text-blue-300 transition">Copy all</button>
            </div>

            <AnimatePresence initial={false}>
              {items.map((item, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 10 }}
                  className={`mb-2 p-3 rounded-xl border bg-gray-800/50 border-gray-700 transition ${item.done ? 'opacity-50' : ''}`}
                >
                  <div className="flex items-start gap-3">
                    <button
                      onClick={() => toggleDone(i)}
                      className={`mt-0.5 w-5 h-5 rounded-md border-2 flex-shrink-0 flex items-center justify-center transition ${
                        item.done ? 'bg-green-500 border-green-500' : 'border-gray-500 hover:border-blue-400'
                      }`}
                    >
                      {item.done && <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 12 12"><path d="M10 3L5 8.5 2 5.5l-1 1L5 10.5l6-7-1-0.5z"/></svg>}
                    </button>

                    <div className="flex-1 min-w-0">
                      <p className={`text-sm ${item.done ? 'line-through text-gray-500' : 'text-gray-100'}`}>
                        {item.task}
                      </p>
                      <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                        <span className={`text-xs px-2 py-0.5 rounded-full border ${PRIORITY_STYLE[item.priority]}`}>
                          {item.priority}
                        </span>
                        {item.assignee && (
                          <span className="text-xs text-gray-400">👤 {item.assignee}</span>
                        )}
                        {item.deadline && (
                          <span className="text-xs text-gray-400">📅 {item.deadline}</span>
                        )}
                      </div>
                    </div>

                    <button onClick={() => removeItem(i)} className="text-gray-600 hover:text-gray-400 transition flex-shrink-0">
                      <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd"/>
                      </svg>
                    </button>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </>
        )}
      </div>
    </div>
  )
}
