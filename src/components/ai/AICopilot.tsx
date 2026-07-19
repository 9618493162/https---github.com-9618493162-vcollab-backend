import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import LiveTranscription from './LiveTranscription'
import MeetingSummary from './MeetingSummary'
import ActionItems from './ActionItems'
import AIChat from './AIChat'
import MeetingInsightsPanel from './MeetingInsights'
import { 
  meetingInsightsService, 
  smartSuggestionsService,
  MeetingInsights,
  MeetingSuggestion 
} from '../../services/aiFeatures'

type Tab = 'transcript' | 'summary' | 'actions' | 'chat' | 'insights'

const TABS: { id: Tab; label: string; icon: string }[] = [
  { id: 'insights',    label: 'Insights',   icon: '📊' },
  { id: 'transcript', label: 'Transcript', icon: '🎙️' },
  { id: 'summary',    label: 'Summary',    icon: '📝' },
  { id: 'actions',    label: 'Actions',    icon: '✅' },
  { id: 'chat',       label: 'AI Chat',    icon: '✨' },
]

interface Props {
  meetingTitle: string
  currentUserName: string
  onClose: () => void
  participantCount?: number
  messageCount?: number
}

export default function AICopilot({ 
  meetingTitle, 
  currentUserName, 
  onClose,
  participantCount = 1,
  messageCount = 0 
}: Props) {
  const [activeTab, setActiveTab] = useState<Tab>('insights')
  const [transcript, setTranscript] = useState('')
  const [insights, setInsights] = useState<MeetingInsights | null>(null)
  const [suggestions, setSuggestions] = useState<MeetingSuggestion[]>([])

  // Update insights every 5 seconds
  useEffect(() => {
    const updateInsights = () => {
      // Track messages
      if (messageCount > 0) {
        meetingInsightsService.trackMessage()
      }

      const newInsights = meetingInsightsService.getInsights(participantCount)
      setInsights(newInsights)

      const newSuggestions = smartSuggestionsService.getSuggestions(newInsights)
      setSuggestions(newSuggestions)
    }

    updateInsights()
    const interval = setInterval(updateInsights, 5000)

    return () => clearInterval(interval)
  }, [participantCount, messageCount])

  return (
    <div className="flex flex-col h-full bg-gray-900">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-gray-800 bg-gradient-to-r from-purple-900/40 to-indigo-900/40">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-purple-500 to-indigo-600 flex items-center justify-center">
            <span className="text-white text-sm">✨</span>
          </div>
          <div>
            <h2 className="text-white font-semibold text-sm">AI Copilot</h2>
            <p className="text-gray-500 text-xs truncate max-w-[180px]">{meetingTitle}</p>
          </div>
        </div>
        <button onClick={onClose} className="text-gray-500 hover:text-white transition p-1 rounded-lg hover:bg-gray-800">
          <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd"/>
          </svg>
        </button>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-gray-800 bg-gray-900 overflow-x-auto">
        {TABS.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex-1 flex flex-col items-center py-2.5 text-xs font-medium transition relative min-w-[60px] ${
              activeTab === tab.id ? 'text-white' : 'text-gray-500 hover:text-gray-300'
            }`}
          >
            <span className="text-base mb-0.5">{tab.icon}</span>
            <span>{tab.label}</span>
            {activeTab === tab.id && (
              <motion.div layoutId="tab-indicator" className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-500" />
            )}
          </button>
        ))}
      </div>

      {/* Tab content */}
      <div className="flex-1 min-h-0 overflow-y-auto p-4">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -10 }}
            transition={{ duration: 0.15 }}
            className="h-full"
          >
            {activeTab === 'insights' && insights && (
              <MeetingInsightsPanel insights={insights} suggestions={suggestions} />
            )}
            {activeTab === 'transcript' && (
              <LiveTranscription
                currentUserName={currentUserName}
                onTranscriptUpdate={setTranscript}
              />
            )}
            {activeTab === 'summary' && (
              <MeetingSummary transcript={transcript} meetingTitle={meetingTitle} />
            )}
            {activeTab === 'actions' && (
              <ActionItems transcript={transcript} />
            )}
            {activeTab === 'chat' && (
              <AIChat transcript={transcript} meetingTitle={meetingTitle} />
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Footer indicator */}
      {transcript.length > 0 && (
        <div className="px-4 py-2 bg-gray-800/50 border-t border-gray-800">
          <div className="flex items-center gap-2">
            <div className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
            <span className="text-gray-500 text-xs">
              {transcript.split(' ').filter(Boolean).length} words · Real-time AI analysis active
            </span>
          </div>
        </div>
      )}
    </div>
  )
}
