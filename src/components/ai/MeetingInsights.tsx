import { motion } from 'framer-motion'
import { 
  Clock, 
  Users, 
  MessageSquare, 
  TrendingUp, 
  Award,
  Lightbulb,
  AlertCircle,
  CheckCircle
} from 'lucide-react'
import { MeetingInsights, MeetingSuggestion } from '../../services/aiFeatures'

interface MeetingInsightsProps {
  insights: MeetingInsights
  suggestions: MeetingSuggestion[]
}

export default function MeetingInsightsPanel({ insights, suggestions }: MeetingInsightsProps) {
  const formatDuration = (seconds: number): string => {
    const hours = Math.floor(seconds / 3600)
    const minutes = Math.floor((seconds % 3600) / 60)
    const secs = seconds % 60

    if (hours > 0) return `${hours}h ${minutes}m`
    if (minutes > 0) return `${minutes}m ${secs}s`
    return `${secs}s`
  }

  const getEngagementColor = (score: number): string => {
    if (score >= 70) return 'text-green-400'
    if (score >= 40) return 'text-yellow-400'
    return 'text-red-400'
  }

  const getEngagementLabel = (score: number): string => {
    if (score >= 70) return 'Excellent'
    if (score >= 40) return 'Good'
    return 'Needs Improvement'
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center gap-2 mb-4">
        <TrendingUp className="w-5 h-5 text-blue-400" />
        <h3 className="text-lg font-semibold text-white">Meeting Insights</h3>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 gap-3">
        <motion.div
          whileHover={{ scale: 1.02 }}
          className="bg-gray-800/50 rounded-xl p-4 border border-gray-700"
        >
          <div className="flex items-center gap-2 mb-2">
            <Clock className="w-4 h-4 text-blue-400" />
            <span className="text-xs text-gray-400">Duration</span>
          </div>
          <p className="text-2xl font-bold text-white">
            {formatDuration(insights.duration)}
          </p>
        </motion.div>

        <motion.div
          whileHover={{ scale: 1.02 }}
          className="bg-gray-800/50 rounded-xl p-4 border border-gray-700"
        >
          <div className="flex items-center gap-2 mb-2">
            <Users className="w-4 h-4 text-green-400" />
            <span className="text-xs text-gray-400">Participants</span>
          </div>
          <p className="text-2xl font-bold text-white">
            {insights.participantCount}
          </p>
        </motion.div>

        <motion.div
          whileHover={{ scale: 1.02 }}
          className="bg-gray-800/50 rounded-xl p-4 border border-gray-700"
        >
          <div className="flex items-center gap-2 mb-2">
            <MessageSquare className="w-4 h-4 text-purple-400" />
            <span className="text-xs text-gray-400">Messages</span>
          </div>
          <p className="text-2xl font-bold text-white">
            {insights.messagesCount}
          </p>
        </motion.div>

        <motion.div
          whileHover={{ scale: 1.02 }}
          className="bg-gray-800/50 rounded-xl p-4 border border-gray-700"
        >
          <div className="flex items-center gap-2 mb-2">
            <Award className="w-4 h-4 text-yellow-400" />
            <span className="text-xs text-gray-400">Engagement</span>
          </div>
          <div className="flex items-baseline gap-2">
            <p className={`text-2xl font-bold ${getEngagementColor(insights.engagementScore)}`}>
              {insights.engagementScore}%
            </p>
            <span className="text-xs text-gray-500">
              {getEngagementLabel(insights.engagementScore)}
            </span>
          </div>
        </motion.div>
      </div>

      {/* Speaking Time */}
      <div className="bg-gray-800/50 rounded-xl p-4 border border-gray-700">
        <div className="flex items-center justify-between mb-3">
          <span className="text-sm text-gray-400">Speaking Time</span>
          <span className="text-sm text-white font-medium">
            {formatDuration(insights.speakingTime)}
          </span>
        </div>
        <div className="w-full bg-gray-700 rounded-full h-2 overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ 
              width: `${(insights.speakingTime / insights.duration) * 100}%` 
            }}
            transition={{ duration: 0.5 }}
            className="bg-gradient-to-r from-blue-500 to-purple-500 h-full rounded-full"
          />
        </div>
      </div>

      {/* Smart Suggestions */}
      {suggestions.length > 0 && (
        <div className="space-y-2">
          <div className="flex items-center gap-2 mb-2">
            <Lightbulb className="w-4 h-4 text-yellow-400" />
            <h4 className="text-sm font-semibold text-white">Smart Suggestions</h4>
          </div>
          
          {suggestions.map((suggestion, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 }}
              className={`p-3 rounded-xl border ${
                suggestion.type === 'warning'
                  ? 'bg-yellow-900/20 border-yellow-700/50'
                  : suggestion.type === 'success'
                  ? 'bg-green-900/20 border-green-700/50'
                  : 'bg-blue-900/20 border-blue-700/50'
              }`}
            >
              <div className="flex items-start gap-2">
                {suggestion.type === 'warning' && (
                  <AlertCircle className="w-4 h-4 text-yellow-400 flex-shrink-0 mt-0.5" />
                )}
                {suggestion.type === 'success' && (
                  <CheckCircle className="w-4 h-4 text-green-400 flex-shrink-0 mt-0.5" />
                )}
                {suggestion.type === 'info' && (
                  <Lightbulb className="w-4 h-4 text-blue-400 flex-shrink-0 mt-0.5" />
                )}
                
                <div className="flex-1">
                  <p className="text-sm font-medium text-white mb-1">
                    {suggestion.title}
                  </p>
                  <p className="text-xs text-gray-400">
                    {suggestion.message}
                  </p>
                  {suggestion.action && (
                    <button className="mt-2 text-xs px-3 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-white transition">
                      {suggestion.action}
                    </button>
                  )}
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* AI Badge */}
      <div className="mt-4 pt-4 border-t border-gray-700">
        <p className="text-xs text-gray-500 text-center flex items-center justify-center gap-2">
          <span>🤖</span>
          <span>AI-powered insights • 100% free & local</span>
        </p>
      </div>
    </div>
  )
}
