import { Room, RoomEvent, Track, RemoteTrack, RemoteTrackPublication, Participant } from 'livekit-client'
import api from './api'

export interface LiveKitConfig {
  token: string
  url: string
  roomName: string
  identity: string
  name: string
  isHost: boolean
}

export interface LiveKitTokenResponse {
  success: boolean
  token: string
  url: string
  roomName: string
  identity: string
  name: string
  isHost: boolean
}

class LiveKitService {
  private room: Room | null = null

  /**
   * Get LiveKit access token from backend
   */
  async getToken(meetingId: string): Promise<LiveKitConfig> {
    try {
      const response = await api.post<LiveKitTokenResponse>('/livekit/token', { meetingId })
      
      if (!response.data.success) {
        throw new Error('Failed to get LiveKit token')
      }

      return {
        token: response.data.token,
        url: response.data.url,
        roomName: response.data.roomName,
        identity: response.data.identity,
        name: response.data.name,
        isHost: response.data.isHost
      }
    } catch (error: any) {
      console.error('Failed to get LiveKit token:', error)
      throw new Error(error.response?.data?.message || 'Failed to get meeting access')
    }
  }

  /**
   * Connect to LiveKit room
   */
  async connect(config: LiveKitConfig): Promise<Room> {
    try {
      this.room = new Room({
        // Adaptive streaming for better quality
        adaptiveStream: true,
        
        // Dynamic broadcasting for bandwidth optimization
        dynacast: true,
        
        // Video quality settings
        videoCaptureDefaults: {
          resolution: {
            width: 1280,
            height: 720,
            frameRate: 30,
          },
        },
        
        // Audio quality settings
        audioCaptureDefaults: {
          autoGainControl: true,
          echoCancellation: true,
          noiseSuppression: true,
        },
      })

      // Set up event listeners before connecting
      this.setupEventListeners()

      // Connect to LiveKit room
      await this.room.connect(config.url, config.token)

      console.log('✅ Connected to LiveKit room:', config.roomName)
      console.log('👤 Participant identity:', config.identity)
      console.log('🎭 Role:', config.isHost ? 'Host' : 'Participant')

      return this.room
    } catch (error) {
      console.error('❌ Failed to connect to LiveKit:', error)
      throw error
    }
  }

  /**
   * Set up room event listeners
   */
  private setupEventListeners() {
    if (!this.room) return

    this.room
      .on(RoomEvent.TrackSubscribed, (
        track: RemoteTrack,
        _publication: RemoteTrackPublication,
        participant: Participant
      ) => {
        console.log('📹 Track subscribed:', track.kind, 'from', participant.identity)
        
        // Auto-attach video/audio tracks to DOM elements
        if (track.kind === Track.Kind.Video || track.kind === Track.Kind.Audio) {
          const element = track.attach()
          element.setAttribute('data-participant', participant.identity)
          // The LiveKit React components will handle DOM attachment
        }
      })
      .on(RoomEvent.TrackUnsubscribed, (
        track: RemoteTrack,
        _publication: RemoteTrackPublication,
        participant: Participant
      ) => {
        console.log('📹 Track unsubscribed:', track.kind, 'from', participant.identity)
        track.detach()
      })
      .on(RoomEvent.ParticipantConnected, (participant: Participant) => {
        console.log('✅ Participant connected:', participant.identity, participant.name)
      })
      .on(RoomEvent.ParticipantDisconnected, (participant: Participant) => {
        console.log('👋 Participant disconnected:', participant.identity, participant.name)
      })
      .on(RoomEvent.Disconnected, () => {
        console.log('🔌 Disconnected from room')
      })
      .on(RoomEvent.Reconnecting, () => {
        console.log('🔄 Reconnecting to room...')
      })
      .on(RoomEvent.Reconnected, () => {
        console.log('✅ Reconnected to room')
      })
      .on(RoomEvent.LocalTrackPublished, (publication) => {
        console.log('📤 Local track published:', publication.kind)
      })
      .on(RoomEvent.LocalTrackUnpublished, (publication) => {
        console.log('📤 Local track unpublished:', publication.kind)
      })
      .on(RoomEvent.DataReceived, (payload: Uint8Array, participant?: Participant) => {
        const decoder = new TextDecoder()
        const message = decoder.decode(payload)
        console.log('💬 Data received from', participant?.identity, ':', message)
      })
      .on(RoomEvent.ConnectionQualityChanged, (quality, participant) => {
        console.log('📶 Connection quality:', quality, 'for', participant.identity)
      })
  }

  /**
   * Enable/disable camera
   */
  async enableCamera(enabled: boolean): Promise<void> {
    if (!this.room) {
      throw new Error('Not connected to room')
    }
    await this.room.localParticipant.setCameraEnabled(enabled)
    console.log('📹 Camera:', enabled ? 'ON' : 'OFF')
  }

  /**
   * Enable/disable microphone
   */
  async enableMicrophone(enabled: boolean): Promise<void> {
    if (!this.room) {
      throw new Error('Not connected to room')
    }
    await this.room.localParticipant.setMicrophoneEnabled(enabled)
    console.log('🎤 Microphone:', enabled ? 'ON' : 'OFF')
  }

  /**
   * Enable/disable screen sharing
   */
  async shareScreen(enabled: boolean): Promise<void> {
    if (!this.room) {
      throw new Error('Not connected to room')
    }
    await this.room.localParticipant.setScreenShareEnabled(enabled)
    console.log('🖥️ Screen share:', enabled ? 'ON' : 'OFF')
  }

  /**
   * Send chat message via data channel
   */
  async sendMessage(message: string): Promise<void> {
    if (!this.room) {
      throw new Error('Not connected to room')
    }
    
    const encoder = new TextEncoder()
    const data = encoder.encode(message)
    await this.room.localParticipant.publishData(data, { reliable: true })
    console.log('💬 Message sent:', message)
  }

  /**
   * Get current room
   */
  getRoom(): Room | null {
    return this.room
  }

  /**
   * Check if connected
   */
  isConnected(): boolean {
    return this.room?.state === 'connected'
  }

  /**
   * Disconnect from room
   */
  disconnect(): void {
    if (this.room) {
      console.log('👋 Disconnecting from room...')
      this.room.disconnect()
      this.room = null
    }
  }
}

// Export singleton instance
export const livekitService = new LiveKitService()
export default livekitService
