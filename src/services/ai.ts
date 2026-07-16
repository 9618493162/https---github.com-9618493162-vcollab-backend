import api from './api'

export const aiService = {
  async generateSummary(transcript: string, meetingTitle: string) {
    const res = await api.post('/ai/summary', { transcript, meetingTitle })
    return res.data.summary as string
  },

  async extractActionItems(transcript: string) {
    const res = await api.post('/ai/action-items', { transcript })
    return res.data.items as Array<{
      task: string
      assignee: string | null
      deadline: string | null
      priority: 'high' | 'medium' | 'low'
    }>
  },

  async chat(messages: Array<{ role: string; content: string }>, transcript: string, meetingTitle: string) {
    const res = await api.post('/ai/chat', { messages, transcript, meetingTitle })
    return res.data.reply as string
  },

  async saveTranscript(meetingId: string, text: string) {
    await api.post('/ai/transcript', { meetingId, text })
  },
}
