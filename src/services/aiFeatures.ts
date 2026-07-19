/**
 * Browser-Native AI Features
 * All features use free browser APIs - no paid services required
 */

// ── Voice Activity Detection (WebRTC) ──────────────────────────────────────
export class VoiceActivityDetector {
  private audioContext: AudioContext | null = null
  private analyser: AnalyserNode | null = null
  private dataArray: Uint8Array<ArrayBuffer> | null = null
  private animationId: number | null = null
  private callback: ((isSpeaking: boolean) => void) | null = null
  
  private readonly THRESHOLD = 30 // Volume threshold for speech detection
  private readonly SMOOTHING = 0.8 // Smoothing factor

  async start(stream: MediaStream, callback: (isSpeaking: boolean) => void) {
    this.callback = callback

    try {
      this.audioContext = new AudioContext()
      this.analyser = this.audioContext.createAnalyser()
      this.analyser.fftSize = 256
      this.analyser.smoothingTimeConstant = this.SMOOTHING

      const source = this.audioContext.createMediaStreamSource(stream)
      source.connect(this.analyser)

      const bufferLength = this.analyser.frequencyBinCount
      this.dataArray = new Uint8Array(bufferLength) as Uint8Array<ArrayBuffer>

      this.detect()
    } catch (error) {
      console.error('Voice activity detection failed:', error)
    }
  }

  private detect = () => {
    if (!this.analyser || !this.dataArray || !this.callback) return

    this.analyser.getByteFrequencyData(this.dataArray)
    
    // Calculate average volume
    const average = this.dataArray.reduce((a, b) => a + b) / this.dataArray.length
    const isSpeaking = average > this.THRESHOLD

    this.callback(isSpeaking)
    this.animationId = requestAnimationFrame(this.detect)
  }

  stop() {
    if (this.animationId) {
      cancelAnimationFrame(this.animationId)
    }
    if (this.audioContext) {
      this.audioContext.close()
    }
    this.callback = null
  }
}

// ── Live Captions (Web Speech API) ────────────────────────────────────────
export class LiveCaptionsService {
  private recognition: any = null
  private isSupported = false

  constructor() {
    // Check browser support
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
    this.isSupported = !!SpeechRecognition

    if (this.isSupported) {
      this.recognition = new SpeechRecognition()
      this.recognition.continuous = true
      this.recognition.interimResults = true
      this.recognition.lang = 'en-US'
    }
  }

  isAvailable(): boolean {
    return this.isSupported
  }

  start(onCaption: (text: string, isFinal: boolean) => void) {
    if (!this.recognition) {
      console.warn('Speech recognition not supported')
      return
    }

    this.recognition.onresult = (event: any) => {
      let interimTranscript = ''
      let finalTranscript = ''

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcript = event.results[i][0].transcript
        if (event.results[i].isFinal) {
          finalTranscript += transcript + ' '
        } else {
          interimTranscript += transcript
        }
      }

      if (finalTranscript) {
        onCaption(finalTranscript.trim(), true)
      } else if (interimTranscript) {
        onCaption(interimTranscript.trim(), false)
      }
    }

    this.recognition.onerror = (event: any) => {
      console.error('Speech recognition error:', event.error)
    }

    try {
      this.recognition.start()
    } catch (error) {
      console.error('Could not start speech recognition:', error)
    }
  }

  stop() {
    if (this.recognition) {
      try {
        this.recognition.stop()
      } catch (error) {
        // Already stopped
      }
    }
  }
}

// ── Background Blur (Canvas-based) ─────────────────────────────────────────
export class BackgroundBlurService {
  private canvas: HTMLCanvasElement | null = null
  private ctx: CanvasRenderingContext2D | null = null
  private video: HTMLVideoElement | null = null
  private animationId: number | null = null

  async applyBlur(videoElement: HTMLVideoElement, blurAmount: number = 10): Promise<MediaStream | null> {
    try {
      this.video = videoElement
      this.canvas = document.createElement('canvas')
      this.ctx = this.canvas.getContext('2d', { willReadFrequently: true })

      if (!this.ctx) return null

      this.canvas.width = videoElement.videoWidth
      this.canvas.height = videoElement.videoHeight

      const processFrame = () => {
        if (!this.ctx || !this.video || !this.canvas) return

        // Draw video frame
        this.ctx.drawImage(this.video, 0, 0, this.canvas.width, this.canvas.height)

        // Apply blur filter
        this.ctx.filter = `blur(${blurAmount}px)`
        
        // Draw blurred background
        const imageData = this.ctx.getImageData(0, 0, this.canvas.width, this.canvas.height)
        this.ctx.putImageData(imageData, 0, 0)

        // Reset filter for foreground
        this.ctx.filter = 'none'
        
        // Draw original video in center (simple implementation)
        const centerWidth = this.canvas.width * 0.6
        const centerHeight = this.canvas.height * 0.8
        const x = (this.canvas.width - centerWidth) / 2
        const y = (this.canvas.height - centerHeight) / 2
        
        this.ctx.drawImage(this.video, x, y, centerWidth, centerHeight)

        this.animationId = requestAnimationFrame(processFrame)
      }

      processFrame()

      // Return canvas stream
      return this.canvas.captureStream(30)
    } catch (error) {
      console.error('Background blur failed:', error)
      return null
    }
  }

  stop() {
    if (this.animationId) {
      cancelAnimationFrame(this.animationId)
    }
  }
}

// ── Network Quality Detection (WebRTC Stats) ───────────────────────────────
export interface NetworkQualityStats {
  quality: 'excellent' | 'good' | 'fair' | 'poor'
  rtt: number // Round trip time in ms
  packetLoss: number // Percentage
  jitter: number // ms
  bandwidth: number // kbps
}

export class NetworkQualityService {
  async getStats(peerConnection: RTCPeerConnection): Promise<NetworkQualityStats> {
    const stats = await peerConnection.getStats()
    
    let rtt = 0
    let packetLoss = 0
    let jitter = 0
    let bandwidth = 0

    stats.forEach((report: any) => {
      if (report.type === 'candidate-pair' && report.state === 'succeeded') {
        rtt = (report.currentRoundTripTime || 0) * 1000
      }
      
      if (report.type === 'inbound-rtp') {
        packetLoss = report.packetsLost || 0
        jitter = (report.jitter || 0) * 1000
      }

      if (report.type === 'outbound-rtp') {
        bandwidth = Math.floor((report.bytesSent || 0) / 1024)
      }
    })

    // Determine quality based on RTT
    let quality: NetworkQualityStats['quality'] = 'excellent'
    if (rtt > 400) quality = 'poor'
    else if (rtt > 200) quality = 'fair'
    else if (rtt > 80) quality = 'good'

    return { quality, rtt, packetLoss, jitter, bandwidth }
  }
}

// ── Meeting Insights (Local Analysis) ──────────────────────────────────────
export interface MeetingInsights {
  duration: number // seconds
  participantCount: number
  messagesCount: number
  speakingTime: number // seconds
  silenceTime: number // seconds
  dominantSpeaker: string
  engagementScore: number // 0-100
}

export class MeetingInsightsService {
  private startTime: number = Date.now()
  private speakingEvents: Map<string, number> = new Map()
  private messageCount: number = 0

  trackSpeaking(userId: string, duration: number) {
    const current = this.speakingEvents.get(userId) || 0
    this.speakingEvents.set(userId, current + duration)
  }

  trackMessage() {
    this.messageCount++
  }

  getInsights(participantCount: number): MeetingInsights {
    const duration = Math.floor((Date.now() - this.startTime) / 1000)
    const totalSpeaking = Array.from(this.speakingEvents.values()).reduce((a, b) => a + b, 0)
    const silenceTime = duration - totalSpeaking

    // Find dominant speaker
    let dominantSpeaker = 'None'
    let maxTime = 0
    this.speakingEvents.forEach((time, userId) => {
      if (time > maxTime) {
        maxTime = time
        dominantSpeaker = userId
      }
    })

    // Calculate engagement score (0-100)
    const messageScore = Math.min(this.messageCount * 5, 40)
    const speakingScore = Math.min((totalSpeaking / duration) * 60, 60)
    const engagementScore = Math.floor(messageScore + speakingScore)

    return {
      duration,
      participantCount,
      messagesCount: this.messageCount,
      speakingTime: totalSpeaking,
      silenceTime,
      dominantSpeaker,
      engagementScore: Math.min(engagementScore, 100)
    }
  }

  reset() {
    this.startTime = Date.now()
    this.speakingEvents.clear()
    this.messageCount = 0
  }
}

// ── Smart Meeting Suggestions (Rule-based) ─────────────────────────────────
export interface MeetingSuggestion {
  type: 'warning' | 'info' | 'success'
  title: string
  message: string
  action?: string
}

export class SmartSuggestionsService {
  getSuggestions(insights: MeetingInsights): MeetingSuggestion[] {
    const suggestions: MeetingSuggestion[] = []

    // Long meeting warning
    if (insights.duration > 3600) { // 1 hour
      suggestions.push({
        type: 'warning',
        title: 'Long Meeting',
        message: 'Consider taking a break or scheduling a follow-up meeting.',
        action: 'Take Break'
      })
    }

    // Low engagement warning
    if (insights.engagementScore < 30 && insights.duration > 600) {
      suggestions.push({
        type: 'warning',
        title: 'Low Engagement',
        message: 'Try asking questions or using polls to increase participation.',
        action: 'Start Poll'
      })
    }

    // Dominant speaker
    if (insights.speakingTime > insights.duration * 0.7) {
      suggestions.push({
        type: 'info',
        title: 'One Speaker Dominating',
        message: 'Consider giving others a chance to speak.',
      })
    }

    // Good engagement
    if (insights.engagementScore > 70) {
      suggestions.push({
        type: 'success',
        title: 'Great Engagement!',
        message: 'Everyone is actively participating.',
      })
    }

    // Too much silence
    if (insights.silenceTime > insights.duration * 0.5 && insights.duration > 300) {
      suggestions.push({
        type: 'info',
        title: 'Quiet Meeting',
        message: 'Start a discussion or share your screen to engage participants.',
        action: 'Share Screen'
      })
    }

    return suggestions
  }
}

// ── Noise Detection (Web Audio API) ────────────────────────────────────────
export class NoiseDetectionService {
  private audioContext: AudioContext | null = null
  private analyser: AnalyserNode | null = null
  private dataArray: Uint8Array<ArrayBuffer> | null = null

  async detectNoise(stream: MediaStream): Promise<{ hasNoise: boolean; level: number }> {
    try {
      if (!this.audioContext) {
        this.audioContext = new AudioContext()
        this.analyser = this.audioContext.createAnalyser()
        this.analyser.fftSize = 2048

        const source = this.audioContext.createMediaStreamSource(stream)
        source.connect(this.analyser)

        this.dataArray = new Uint8Array(this.analyser.frequencyBinCount) as Uint8Array<ArrayBuffer>
      }

      if (!this.analyser || !this.dataArray) return { hasNoise: false, level: 0 }

      this.analyser.getByteFrequencyData(this.dataArray)
      
      // Calculate noise level
      const average = this.dataArray.reduce((a, b) => a + b) / this.dataArray.length
      const hasNoise = average > 20 // Threshold for background noise

      return { hasNoise, level: Math.floor(average) }
    } catch (error) {
      console.error('Noise detection failed:', error)
      return { hasNoise: false, level: 0 }
    }
  }

  stop() {
    if (this.audioContext) {
      this.audioContext.close()
    }
  }
}

// Export singleton instances
export const voiceActivityDetector = new VoiceActivityDetector()
export const liveCaptionsService = new LiveCaptionsService()
export const backgroundBlurService = new BackgroundBlurService()
export const networkQualityService = new NetworkQualityService()
export const meetingInsightsService = new MeetingInsightsService()
export const smartSuggestionsService = new SmartSuggestionsService()
export const noiseDetectionService = new NoiseDetectionService()
