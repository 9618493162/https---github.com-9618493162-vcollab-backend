// User types
export interface User {
  id: string
  fullName: string
  email: string
  avatar?: string
  createdAt: string
}

// Auth types
export interface AuthState {
  user: User | null
  accessToken: string | null
  refreshToken: string | null
  isAuthenticated: boolean
}

export interface LoginCredentials {
  email: string
  password: string
}

export interface RegisterData {
  fullName: string
  email: string
  password: string
}

// Meeting types
export interface Meeting {
  id: string
  meetingId: string
  title: string
  description?: string
  hostId: string
  hostName: string
  scheduledDate?: string
  scheduledTime?: string
  type: 'instant' | 'scheduled'
  status: 'waiting' | 'active' | 'ended' | 'scheduled'
  participants: Participant[]
  createdAt: string
}

export interface Participant {
  id: string
  userId: string
  userName: string
  avatar?: string
  isHost: boolean
  isMuted: boolean
  isVideoOff: boolean
  isHandRaised: boolean
  isScreenSharing: boolean
  joinedAt: string
  networkQuality?: 'excellent' | 'good' | 'fair' | 'poor'
}

// Chat types
export interface ChatMessage {
  id: string
  senderId: string
  senderName: string
  text: string
  timestamp: string
  type: 'text' | 'file'
  fileUrl?: string
  fileName?: string
}

// Sprint 2 — Emoji Reaction
export type EmojiType = '👍' | '❤️' | '😂' | '😮' | '👏' | '🎉' | '🔥' | '💯'

export interface EmojiReaction {
  id: string
  userId: string
  userName: string
  emoji: EmojiType
  timestamp: number
}

// Sprint 2 — Network Quality
export type NetworkQuality = 'excellent' | 'good' | 'fair' | 'poor' | 'unknown'

export interface NetworkStats {
  quality: NetworkQuality
  rtt?: number        // round-trip time in ms
  packetLoss?: number // percentage 0-100
  bitrate?: number    // kbps
}

// Meeting room types
export type ViewMode = 'gallery' | 'speaker' | 'sidebar'

export interface MediaDevices {
  audioInput: MediaDeviceInfo[]
  audioOutput: MediaDeviceInfo[]
  videoInput: MediaDeviceInfo[]
}

export interface MediaSettings {
  selectedAudioInput?: string
  selectedAudioOutput?: string
  selectedVideoInput?: string
  isBackgroundBlurred: boolean
  isNoiseCancellationEnabled: boolean
}

// WebRTC types
export interface PeerConnection {
  peerId: string
  connection: RTCPeerConnection
  stream?: MediaStream
}

// UI types
export interface Toast {
  id: string
  type: 'success' | 'error' | 'info' | 'warning'
  message: string
  duration?: number
}

export interface Modal {
  isOpen: boolean
  title?: string
  content?: React.ReactNode
  onClose?: () => void
}
