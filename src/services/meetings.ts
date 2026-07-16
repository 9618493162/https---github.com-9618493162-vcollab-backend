import api from './api'
import { Meeting } from '../types'

export const meetingsService = {
  async createMeeting(data: {
    title: string
    description?: string
    scheduledDate?: string
    scheduledTime?: string
    type: 'instant' | 'scheduled'
    passcode?: string
  }) {
    const response = await api.post('/meetings/create', data)
    return response.data
  },

  async joinMeeting(meetingId: string, passcode?: string) {
    const response = await api.post('/meetings/join', { meetingId, passcode })
    return response.data
  },

  async getMeetings(): Promise<Meeting[]> {
    const response = await api.get('/meetings/list')
    return response.data.meetings || []
  },

  async getMeetingById(meetingId: string): Promise<Meeting> {
    const response = await api.get(`/meetings/${meetingId}`)
    return response.data.meeting
  },

  async endMeeting(meetingId: string) {
    const response = await api.post(`/meetings/${meetingId}/end`)
    return response.data
  },

  async getParticipants(meetingId: string) {
    const response = await api.get(`/meetings/${meetingId}/participants`)
    return response.data.participants || []
  },
}

export default meetingsService
