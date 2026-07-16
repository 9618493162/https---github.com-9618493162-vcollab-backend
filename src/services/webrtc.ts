// WebRTC Configuration with TURN servers for enterprise firewall traversal
const configuration: RTCConfiguration = {
  iceServers: [
    // Public STUN servers (free)
    { urls: 'stun:stun.l.google.com:19302' },
    { urls: 'stun:stun1.l.google.com:19302' },
    { urls: 'stun:stun2.l.google.com:19302' },
    { urls: 'stun:stun3.l.google.com:19302' },
    { urls: 'stun:stun4.l.google.com:19302' },
    
    // Additional STUN servers for reliability
    { urls: 'stun:stun.nextcloud.com:443' },
    { urls: 'stun:stun.cloudflare.com:3478' },
    
    // TURN servers for enterprise firewall traversal
    // Uncomment and configure when enterprise support is needed
    ...(import.meta.env.VITE_TURN_SERVER_URL ? [
      {
        urls: import.meta.env.VITE_TURN_SERVER_URL,
        username: import.meta.env.VITE_TURN_USERNAME,
        credential: import.meta.env.VITE_TURN_PASSWORD,
      }
    ] : []),
    
    // Free TURN servers (limited capacity, for testing)
    {
      urls: 'turn:openrelay.metered.ca:80',
      username: 'openrelayproject',
      credential: 'openrelayproject',
    },
    {
      urls: 'turn:openrelay.metered.ca:443',
      username: 'openrelayproject', 
      credential: 'openrelayproject',
    },
  ],
  // Optimize for enterprise environments
  iceCandidatePoolSize: 10,
  iceTransportPolicy: 'all', // Use both STUN and TURN
  bundlePolicy: 'max-bundle',
  rtcpMuxPolicy: 'require',
}

export interface WebRTCCallbacks {
  onLocalStream?: (stream: MediaStream) => void
  onRemoteStream?: (userId: string, stream: MediaStream) => void
  onPeerDisconnected?: (userId: string) => void
}

class WebRTCService {
  private peerConnections: Map<string, RTCPeerConnection> = new Map()
  private localStream: MediaStream | null = null
  private callbacks: WebRTCCallbacks = {}
  private socket: any = null

  setSocket(socket: any) {
    this.socket = socket
    this.setupSocketListeners()
  }

  setCallbacks(callbacks: WebRTCCallbacks) {
    this.callbacks = callbacks
  }

  async startLocalStream(): Promise<MediaStream> {
    try {
      this.localStream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: 1280 },
          height: { ideal: 720 },
        },
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
        },
      })

      this.callbacks.onLocalStream?.(this.localStream)
      return this.localStream
    } catch (error) {
      console.error('Failed to get local stream:', error)
      throw error
    }
  }

  private setupSocketListeners() {
    if (!this.socket) return

    this.socket.on('user-connected', (data: any) => {
      console.log('User connected:', data.userId)
      this.createPeerConnection(data.userId, true)
    })

    this.socket.on('webrtc-offer', async (data: any) => {
      console.log('Received offer from:', data.userId)
      await this.handleOffer(data.userId, data.offer)
    })

    this.socket.on('webrtc-answer', async (data: any) => {
      console.log('Received answer from:', data.userId)
      await this.handleAnswer(data.userId, data.answer)
    })

    this.socket.on('webrtc-ice-candidate', async (data: any) => {
      console.log('Received ICE candidate from:', data.userId)
      await this.handleIceCandidate(data.userId, data.candidate)
    })

    this.socket.on('user-disconnected', (data: any) => {
      console.log('User disconnected:', data.userId)
      this.removePeer(data.userId)
    })
  }

  private createPeerConnection(userId: string, createOffer: boolean) {
    const pc = new RTCPeerConnection(configuration)
    this.peerConnections.set(userId, pc)

    // Add local tracks
    if (this.localStream) {
      this.localStream.getTracks().forEach((track) => {
        pc.addTrack(track, this.localStream!)
      })
    }

    // Handle remote stream
    pc.ontrack = (event) => {
      console.log('Received remote track from:', userId)
      if (event.streams[0]) {
        this.callbacks.onRemoteStream?.(userId, event.streams[0])
      }
    }

    // Handle ICE candidates
    pc.onicecandidate = (event) => {
      if (event.candidate) {
        this.socket?.emit('webrtc-ice-candidate', {
          userId: userId,
          candidate: event.candidate,
        })
      }
    }

    // Monitor connection state
    pc.onconnectionstatechange = () => {
      console.log(`Connection state with ${userId}:`, pc.connectionState)
      if (pc.connectionState === 'disconnected' || pc.connectionState === 'failed') {
        this.removePeer(userId)
      }
    }

    if (createOffer) {
      this.createOffer(userId)
    }
  }

  private async createOffer(userId: string) {
    const pc = this.peerConnections.get(userId)
    if (!pc) return

    try {
      const offer = await pc.createOffer()
      await pc.setLocalDescription(offer)
      this.socket?.emit('webrtc-offer', { userId, offer })
    } catch (error) {
      console.error('Error creating offer:', error)
    }
  }

  private async handleOffer(userId: string, offer: RTCSessionDescriptionInit) {
    if (!this.peerConnections.has(userId)) {
      this.createPeerConnection(userId, false)
    }

    const pc = this.peerConnections.get(userId)
    if (!pc) return

    try {
      await pc.setRemoteDescription(new RTCSessionDescription(offer))
      const answer = await pc.createAnswer()
      await pc.setLocalDescription(answer)
      this.socket?.emit('webrtc-answer', { userId, answer })
    } catch (error) {
      console.error('Error handling offer:', error)
    }
  }

  private async handleAnswer(userId: string, answer: RTCSessionDescriptionInit) {
    const pc = this.peerConnections.get(userId)
    if (!pc) return

    try {
      await pc.setRemoteDescription(new RTCSessionDescription(answer))
    } catch (error) {
      console.error('Error handling answer:', error)
    }
  }

  private async handleIceCandidate(userId: string, candidate: RTCIceCandidateInit) {
    const pc = this.peerConnections.get(userId)
    if (!pc) return

    try {
      await pc.addIceCandidate(new RTCIceCandidate(candidate))
    } catch (error) {
      console.error('Error handling ICE candidate:', error)
    }
  }

  private removePeer(userId: string) {
    const pc = this.peerConnections.get(userId)
    if (pc) {
      pc.close()
      this.peerConnections.delete(userId)
      this.callbacks.onPeerDisconnected?.(userId)
    }
  }

  toggleAudio(enabled: boolean) {
    if (this.localStream) {
      this.localStream.getAudioTracks().forEach((track) => {
        track.enabled = enabled
      })
    }
  }

  toggleVideo(enabled: boolean) {
    if (this.localStream) {
      this.localStream.getVideoTracks().forEach((track) => {
        track.enabled = enabled
      })
    }
  }

  async shareScreen(): Promise<MediaStream> {
    try {
      const screenStream = await navigator.mediaDevices.getDisplayMedia({
        video: true,
        audio: false,
      })

      const videoTrack = screenStream.getVideoTracks()[0]

      // Replace video track in all peer connections
      this.peerConnections.forEach((pc) => {
        const sender = pc.getSenders().find((s) => s.track?.kind === 'video')
        if (sender) {
          sender.replaceTrack(videoTrack)
        }
      })

      // Revert to camera when screen sharing stops
      videoTrack.onended = () => {
        this.stopScreenShare()
      }

      return screenStream
    } catch (error) {
      console.error('Error sharing screen:', error)
      throw error
    }
  }

  stopScreenShare() {
    if (this.localStream) {
      const videoTrack = this.localStream.getVideoTracks()[0]
      this.peerConnections.forEach((pc) => {
        const sender = pc.getSenders().find((s) => s.track?.kind === 'video')
        if (sender) {
          sender.replaceTrack(videoTrack)
        }
      })
    }
  }

  cleanup() {
    // Stop local stream
    if (this.localStream) {
      this.localStream.getTracks().forEach((track) => track.stop())
      this.localStream = null
    }

    // Close all peer connections
    this.peerConnections.forEach((pc) => pc.close())
    this.peerConnections.clear()
  }
}

export default new WebRTCService()
