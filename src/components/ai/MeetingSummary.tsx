import { useState } from 'react'
import { motion } from 'framer-motion'
import { aiService } from '../../services/ai'

interface Props {
  transcript: string
  meetingTitle: string
}

export default function MeetingSummary({ transcript, meetingTitle }: Props) {
  const [summary, setSummary] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const generate = async () => {
    if (transcript.trim().length < 20) {
      setError('Need more transcript text. Start transcription and speak first.')
      return
    }
    setLoading(true)
    setError('')
    try {
      const result = await aiService.generateSummary(transcript, meetingTitle)
      setSummary(result)
    } catch (e: any) {
      setError(e.response?.data?.message || 'Failed to generate summary. Check your OpenAI API key.')
    } finally {
      setLoading(false)
    }
  }

  const copyToClipboard = () => {
    navigator.clipboard.writeText(summary)
  }

  // Simple markdown renderer (bold, bullets, headers)
  const renderMarkdown = (text: string) => {
    return text.split('\n').map((line, i) => {
      if (line.startsWith('## ')) return <h3 key={i} className="text-white font-semibold mt-4 mb-1 text-sm">{line.slice(3)}</h3>
      if (line.startsWith('- ') || line.startsWith('* ')) return (
        <div key={i} className="flex gap-2 text-gray-300 text-sm">
          <span className="text-blue-400 mt-0.5">•</span>
          <span>{line.slice(2)}</span>
        </div>
      )
      if (line.trim() === '') return <div key={i} className="h-1" />
      return <p key={i} className="text-gray-300 text-sm">{line}</p>
    })
  }

  return (
    <div className="flex flex-col h-full">
      <div className="px-4 py-3 border-b border-gray-700">
        <button
          onClick={generate}
          disabled={loading}
          className="w-full bg-gradient-to-r from-purple-600 to-indigo-600 hover:opacity-90 disabled:opacity-50 text-white py-2.5 rounded-lg text-sm font-medium transition flex items-center justify-center gap-2"
        >
          {loading ? (
            <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />Generating…</>
          ) : (
            <>✨ Generate Summary</>
          )}
        </button>
        {error && <p className="text-red-400 text-xs mt-2 text-center">{error}</p>}
      </div>

      <div className="flex-1 overflow-y-auto p-4">
        {!summary && !loading && (
          <div className="text-center text-gray-500 text-sm mt-8">
            <p className="text-3xl mb-3">📝</p>
            <p>Click "Generate Summary" to get an AI-powered summary of your meeting.</p>
            {transcript.length < 20 && (
              <p className="text-yellow-500 text-xs mt-2">⚠️ Start transcription first to capture meeting content.</p>
            )}
          </div>
        )}

        {summary && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
            <div className="flex justify-between items-center mb-3">
              <span className="text-gray-400 text-xs">AI-generated summary</span>
              <button onClick={copyToClipboard} className="text-xs text-blue-400 hover:text-blue-300 transition">
                Copy
              </button>
            </div>
            <div className="space-y-1">{renderMarkdown(summary)}</div>
          </motion.div>
        )}
      </div>
    </div>
  )
}
