import { create } from 'zustand'
import { Meeting, Participant, ChatMessage, ViewMode, EmojiReaction, NetworkStats } from '../types'

interface MeetingStore {
  // Core meeting state
  currentMeeting: Meeting | null
  participants: Participant[]
  chatMessages: ChatMessage[]

  // View
  viewMode: ViewMode
  activeSpeakerId: string | null

  // Local media state
  isMuted: boolean
  isVideoOff: boolean
  isScreenSharing: boolean
  isHandRaised: boolean
  localStream: MediaStream | null

  // Panels
  isChatOpen: boolean
  isParticipantsOpen: boolean

  // Unread chat badge
  unreadCount: number

  // Sprint 2 — Emoji reactions
  activeReactions: EmojiReaction[]

  // Sprint 2 — Network quality
  networkStats: NetworkStats

  // Actions
  setCurrentMeeting: (meeting: Meeting | null) => void
  addParticipant: (participant: Participant) => void
  removeParticipant: (participantId: string) => void
  updateParticipant: (participantId: string, updates: Partial<Participant>) => void
  addChatMessage: (message: ChatMessage) => void
  setViewMode: (mode: ViewMode) => void
  setActiveSpeaker: (userId: string | null) => void
  toggleMute: () => void
  toggleVideo: () => void
  toggleScreenShare: () => void
  toggleHandRaise: () => void
  toggleChat: () => void
  toggleParticipants: () => void
  setLocalStream: (stream: MediaStream | null) => void
  incrementUnread: () => void
  clearUnread: () => void
  addReaction: (reaction: EmojiReaction) => void
  removeReaction: (reactionId: string) => void
  setNetworkStats: (stats: NetworkStats) => void
  reset: () => void
}

const initialState = {
  currentMeeting: null,
  participants: [],
  chatMessages: [],
  viewMode: 'gallery' as ViewMode,
  activeSpeakerId: null,
  isMuted: false,
  isVideoOff: false,
  isScreenSharing: false,
  isHandRaised: false,
  isChatOpen: false,
  isParticipantsOpen: false,
  localStream: null,
  unreadCount: 0,
  activeReactions: [],
  networkStats: { quality: 'unknown' as const },
}

export const useMeetingStore = create<MeetingStore>((set) => ({
  ...initialState,

  setCurrentMeeting: (meeting) => set({ currentMeeting: meeting }),

  addParticipant: (participant) =>
    set((state) => ({ participants: [...state.participants, participant] })),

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
    set((state) => ({ chatMessages: [...state.chatMessages, message] })),

  setViewMode: (mode) => set({ viewMode: mode }),

  setActiveSpeaker: (userId) => set({ activeSpeakerId: userId }),

  toggleMute: () => set((state) => ({ isMuted: !state.isMuted })),

  toggleVideo: () => set((state) => ({ isVideoOff: !state.isVideoOff })),

  toggleScreenShare: () => set((state) => ({ isScreenSharing: !state.isScreenSharing })),

  toggleHandRaise: () => set((state) => ({ isHandRaised: !state.isHandRaised })),

  toggleChat: () =>
    set((state) => ({
      isChatOpen: !state.isChatOpen,
      isParticipantsOpen: state.isChatOpen ? state.isParticipantsOpen : false,
      unreadCount: !state.isChatOpen ? 0 : state.unreadCount,
    })),

  toggleParticipants: () =>
    set((state) => ({
      isParticipantsOpen: !state.isParticipantsOpen,
      isChatOpen: state.isParticipantsOpen ? state.isChatOpen : false,
    })),

  setLocalStream: (stream) => set({ localStream: stream }),

  incrementUnread: () =>
    set((state) => ({
      unreadCount: state.isChatOpen ? 0 : state.unreadCount + 1,
    })),

  clearUnread: () => set({ unreadCount: 0 }),

  addReaction: (reaction) =>
    set((state) => ({ activeReactions: [...state.activeReactions, reaction] })),

  removeReaction: (reactionId) =>
    set((state) => ({
      activeReactions: state.activeReactions.filter((r) => r.id !== reactionId),
    })),

  setNetworkStats: (stats) => set({ networkStats: stats }),

  reset: () => set(initialState),
}))
