import { useState, useEffect, useCallback } from 'react'
import { motion } from 'framer-motion'
import { TrendingUp, Users, Clock, MessageSquare, Video, Activity } from 'lucide-react'

interface AnalyticsData {
  totalParticipants: number
  averageDuration: number
  totalMessages: number
  totalMinutes: number
  peakParticipants: number
  videoOnPercentage: number
}

interface MeetingAnalyticsProps {
  meetingId: string
}

export default function MeetingAnalytics({ meetingId }: MeetingAnalyticsProps) {
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null)
  const [loading, setLoading] = useState(true)

  const fetchAnalytics = useCallback(async () => {
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/api/meetings/${meetingId}/analytics`, {
        credentials: 'include'
      })
      const data = await res.json()
      if (res.ok) {
        setAnalytics(data.analytics)
      }
    } catch (err) {
      console.error('Failed to fetch analytics:', err)
    } finally {
      setLoading(false)
    }
  }, [meetingId])

  useEffect(() => {
    fetchAnalytics()
  }, [fetchAnalytics])

  if (loading) {
    return (
      <div className="bg-gray-800/50 rounded-2xl p-6">
        <div className="animate-pulse space-y-4">
          <div className="h-6 bg-gray-700 rounded w-1/3"></div>
          <div className="grid grid-cols-3 gap-4">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="h-20 bg-gray-700 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    )
  }

  if (!analytics) {
    return (
      <div className="bg-gray-800/50 rounded-2xl p-6 text-center">
        <Activity className="w-12 h-12 text-gray-600 mx-auto mb-2" />
        <p className="text-gray-400 text-sm">No analytics data available yet</p>
      </div>
    )
  }

  const stats = [
    { icon: Users, label: 'Total Participants', value: analytics.totalParticipants, color: 'text-blue-400' },
    { icon: TrendingUp, label: 'Peak Participants', value: analytics.peakParticipants, color: 'text-green-400' },
    { icon: Clock, label: 'Total Minutes', value: Math.round(analytics.totalMinutes), color: 'text-purple-400' },
    { icon: MessageSquare, label: 'Messages Sent', value: analytics.totalMessages, color: 'text-yellow-400' },
    { icon: Video, label: 'Video On %', value: `${analytics.videoOnPercentage}%`, color: 'text-pink-400' },
    { icon: Clock, label: 'Avg Duration', value: `${Math.round(analytics.averageDuration)}m`, color: 'text-indigo-400' }
  ]

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-gray-800/50 rounded-2xl p-6 border border-gray-700"
    >
      <div className="flex items-center gap-2 mb-6">
        <TrendingUp className="w-5 h-5 text-blue-400" />
        <h3 className="text-white font-semibold text-lg">Meeting Analytics</h3>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        {stats.map((stat, index) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: index * 0.05 }}
            className="bg-gray-900/50 rounded-xl p-4 border border-gray-700"
          >
            <stat.icon className={`w-5 h-5 ${stat.color} mb-2`} />
            <div className="text-2xl font-bold text-white mb-1">{stat.value}</div>
            <div className="text-xs text-gray-400">{stat.label}</div>
          </motion.div>
        ))}
      </div>
    </motion.div>
  )
}
