# 📹 WebRTC Video Conferencing Integration Guide

## Overview
This guide helps you integrate real-time video/audio calling into VCollab using WebRTC.

## Current Status
✅ WebRTC Manager class exists (backend/public/js/webrtc.js)
✅ Socket.IO configured for signaling
✅ Meeting Room UI complete (React)
⚠️ Need to connect WebRTC to React components

## Architecture

```
User A (Browser)          Backend (Socket.IO)         User B (Browser)
     |                           |                            |
     |-------- join-meeting ---->|                            |
     |                           |<---- join-meeting ---------|
     |                           |                            |
     |<--- user-connected -------|                            |
     |                           |                            |
     |------- WebRTC Offer ----->|                            |
     |                           |------- offer ------------->|
     |                           |                            |
     |                           |<------ answer -------------|
     |<------ WebRTC Answer -----|                            |
     |                           |                            |
     |<===== Video/Audio Stream ==========================>|
```

## Step 1: Add WebRTC Service to React

Create `src/services/webrtc.ts`:

```typescript
// WebRTC Configuration
const configuration: RTCConfiguration = {
  iceServers: [
    { urls: 'stun:stun.l.google.com:19302' },
    { urls: 'stun:stun1.l.google.com:19302' },
    { urls: 'stun:stun2.l.google.com:19302' },
  ],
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
        video: {
          cursor: 'always',
        },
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
```

## Step 2: Update Backend Socket Events

Add these events to `backend/src/socket.js`:

```javascript
// WebRTC signaling
socket.on('webrtc-offer', (data) => {
  socket.to(currentMeetingId).emit('webrtc-offer', {
    userId: socket.userId,
    offer: data.offer
  });
});

socket.on('webrtc-answer', (data) => {
  socket.to(currentMeetingId).emit('webrtc-answer', {
    userId: socket.userId,
    answer: data.answer
  });
});

socket.on('webrtc-ice-candidate', (data) => {
  socket.to(currentMeetingId).emit('webrtc-ice-candidate', {
    userId: socket.userId,
    candidate: data.candidate
  });
});
```

## Step 3: Test WebRTC

1. **Open two browser windows** (or use private mode)
2. **Register two different users**
3. **User 1 creates a meeting**
4. **User 2 joins with meeting ID**
5. **Both should see each other's video**

## Troubleshooting

### No Video/Audio
- Check browser permissions (camera/microphone)
- Open browser console for errors
- Verify HTTPS (WebRTC requires secure context)

### Connection Issues
- Check STUN/TURN server configuration
- Verify firewall settings
- Test on local network first

### One-Way Audio/Video
- Check `addTrack()` is called before creating offer
- Verify `ontrack` event handler is set up
- Check ICE candidates are exchanging

## Production Considerations

1. **TURN Server (for NAT traversal)**:
   ```javascript
   {
     urls: 'turn:your-turn-server.com:3478',
     username: 'user',
     credential: 'pass'
   }
   ```

2. **SSL Certificate**: Required for getUserMedia()
3. **Bandwidth**: Adjust video quality based on connection
4. **Recording**: Use MediaRecorder API
5. **Scalability**: Consider SFU (Selective Forwarding Unit) like Jitsi/Janus

## Next Steps

- [ ] Add screen sharing button
- [ ] Implement chat
- [ ] Add meeting recording
- [ ] Virtual backgrounds
- [ ] Noise cancellation
- [ ] Hand raise feature
