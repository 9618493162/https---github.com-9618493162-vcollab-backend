import { create } from 'zustand'
import { Meeting, Participant, ChatMessage, ViewMode } from '../types'

interface MeetingStore {
  currentMeeting: Meeting | null
  participants: Participant[]
  chatMessages: ChatMessage[]
  viewMode: ViewMode
  isMuted: boolean
  isVideoOff: boolean
  isScreenSharing: boolean
  isHandRaised: boolean
  isChatOpen: boolean
  isParticipantsOpen: boolean
  localStream: MediaStream | null

  setCurrentMeeting: (meeting: Meeting | null) => void
  addParticipant: (participant: Participant) => void
  removeParticipant: (participantId: string) => void
  updateParticipant: (participantId: string, updates: Partial<Participant>) => void
  addChatMessage: (message: ChatMessage) => void
  setViewMode: (mode: ViewMode) => void
  toggleMute: () => void
  toggleVideo: () => void
  toggleScreenShare: () => void
  toggleHandRaise: () => void
  toggleChat: () => void
  toggleParticipants: () => void
  setLocalStream: (stream: MediaStream | null) => void
  reset: () => void
}

export const useMeetingStore = create<MeetingStore>((set) => ({
  currentMeeting: null,
  participants: [],
  chatMessages: [],
  viewMode: 'gallery',
  isMuted: false,
  isVideoOff: false,
  isScreenSharing: false,
  isHandRaised: false,
  isChatOpen: false,
  isParticipantsOpen: true,
  localStream: null,

  setCurrentMeeting: (meeting) => set({ currentMeeting: meeting }),

  addParticipant: (participant) =>
    set((state) => ({
      participants: [...state.participants, participant],
    })),

  removeParticipant: (participantId) =>
    set((state) => ({
      participants: state.participants.filter((p) => p.id !== participantId),
    })),

  updateParticipant: (participantId, updates) =>
    set((state) => ({
      participants: state.participants.map((p) =>
        p.id === participantId ? { ...p, ...updates } : p
      ),
    })),

  addChatMessage: (message) =>
    set((state) => ({
      chatMessages: [...state.chatMessages, message],
    })),

  setViewMode: (mode) => set({ viewMode: mode }),

  toggleMute: () => set((state) => ({ isMuted: !state.isMuted })),

  toggleVideo: () => set((state) => ({ isVideoOff: !state.isVideoOff })),

  toggleScreenShare: () =>
    set((state) => ({ isScreenSharing: !state.isScreenSharing })),

  toggleHandRaise: () =>
    set((state) => ({ isHandRaised: !state.isHandRaised })),

  toggleChat: () => set((state) => ({ isChatOpen: !state.isChatOpen })),

  toggleParticipants: () =>
    set((state) => ({ isParticipantsOpen: !state.isParticipantsOpen })),

  setLocalStream: (stream) => set({ localStream: stream }),

  reset: () =>
    set({
      currentMeeting: null,
      participants: [],
      chatMessages: [],
      viewMode: 'gallery',
      isMuted: false,
      isVideoOff: false,
      isScreenSharing: false,
      isHandRaised: false,
      isChatOpen: false,
      isParticipantsOpen: true,
      localStream: null,
    }),
}))
