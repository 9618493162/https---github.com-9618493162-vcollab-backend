import { useState } from 'react'
import { useAuthStore } from '../store/authStore'
import api from '../services/api'

// LiveKit Diagnostic Tool with Media Publication Test
export default function LiveKitTest() {
  const { user } = useAuthStore()
  const [results, setResults] = useState<any>({})
  const [loading, setLoading] = useState(false)
  const [meetingId, setMeetingId] = useState('')

  const runTest = async (testName: string, testFn: () => Promise<any>) => {
    setLoading(true)
    try {
      const result = await testFn()
      setResults((prev: any) => ({
        ...prev,
        [testName]: { success: true, data: result }
      }))
    } catch (error: any) {
      setResults((prev: any) => ({
        ...prev,
        [testName]: { 
          success: false, 
          error: error.message,
          status: error.response?.status,
          data: error.response?.data
        }
      }))
    }
    setLoading(false)
  }

  const testBackendHealth = () => runTest('health', async () => {
    // Health endpoint is at root level, not under /api
    const baseUrl = import.meta.env.VITE_API_URL?.replace('/api', '') || 'https://vcollab-backend.vercel.app'
    const response = await fetch(`${baseUrl}/health`)
    if (!response.ok) throw new Error(`HTTP ${response.status}: ${response.statusText}`)
    return await response.json()
  })

  const testLiveKitConfig = () => runTest('config', async () => {
    const response = await api.get('/livekit/config')
    return response.data
  })

  const testAuth = () => runTest('auth', async () => {
    const token = localStorage.getItem('accessToken')
    return {
      hasToken: !!token,
      token: token ? `${token.substring(0, 20)}...` : null,
      user: user
    }
  })

  const testJoinMeeting = () => runTest('joinMeeting', async () => {
    if (!meetingId) throw new Error('Please enter a meeting ID')
    
    const response = await api.get(`/meetings/${meetingId}`)
    return response.data
  })

  const testLiveKitToken = () => runTest('livekitToken', async () => {
    if (!meetingId) throw new Error('Please enter a meeting ID')
    
    const response = await api.post('/livekit/token', { meetingId })
    return response.data
  })

  const testMediaPublication = () => runTest('mediaPublication', async () => {
    // Test if browser can access camera and microphone
    try {
      // Check if getUserMedia is supported
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error('getUserMedia is not supported in this browser')
      }

      // Check available devices
      const devices = await navigator.mediaDevices.enumerateDevices()
      const videoDevices = devices.filter(d => d.kind === 'videoinput')
      const audioDevices = devices.filter(d => d.kind === 'audioinput')

      if (videoDevices.length === 0) {
        throw new Error('No camera detected')
      }
      if (audioDevices.length === 0) {
        throw new Error('No microphone detected')
      }

      // Try to get media stream (this will trigger permission prompt)
      const stream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: true
      })

      // Stop all tracks immediately (we're just testing)
      stream.getTracks().forEach(track => track.stop())

      return {
        success: true,
        cameras: videoDevices.length,
        microphones: audioDevices.length,
        cameraLabel: videoDevices[0]?.label || 'Camera (permission required to see label)',
        microphoneLabel: audioDevices[0]?.label || 'Microphone (permission required to see label)',
        permissions: 'Granted'
      }
    } catch (error: any) {
      if (error.name === 'NotAllowedError' || error.name === 'PermissionDeniedError') {
        throw new Error('Camera/Microphone permission denied. Please allow access and try again.')
      } else if (error.name === 'NotFoundError') {
        throw new Error('No camera or microphone found on this device')
      } else if (error.name === 'NotReadableError') {
        throw new Error('Camera/Microphone is already in use by another application')
      } else {
        throw error
      }
    }
  })

  const runAllTests = async () => {
    await testBackendHealth()
    await testLiveKitConfig()
    await testAuth()
    if (meetingId) {
      await testJoinMeeting()
      await testLiveKitToken()
    }
    await testMediaPublication()
  }

  return (
    <div className="min-h-screen bg-gray-950 text-white p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold mb-8">LiveKit Diagnostic Tool</h1>
        
        {/* User Info */}
        <div className="bg-gray-900 rounded-lg p-6 mb-6">
          <h2 className="text-xl font-bold mb-4">User Info</h2>
          <div className="space-y-2 text-sm">
            <p>Name: {user?.fullName || 'Not logged in'}</p>
            <p>Email: {user?.email || 'N/A'}</p>
            <p>ID: {user?.id || 'N/A'}</p>
          </div>
        </div>

        {/* Meeting ID Input */}
        <div className="bg-gray-900 rounded-lg p-6 mb-6">
          <h2 className="text-xl font-bold mb-4">Meeting ID</h2>
          <input
            type="text"
            value={meetingId}
            onChange={(e) => setMeetingId(e.target.value)}
            placeholder="Enter meeting ID (e.g., abc-123-xyz)"
            className="w-full bg-gray-800 border border-gray-700 rounded px-4 py-2 text-white"
          />
          <p className="text-xs text-gray-400 mt-2">
            Create a meeting from dashboard first, then paste the ID here
          </p>
        </div>

        {/* Test Buttons */}
        <div className="bg-gray-900 rounded-lg p-6 mb-6">
          <h2 className="text-xl font-bold mb-4">Tests</h2>
          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={testBackendHealth}
              disabled={loading}
              className="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-700 px-4 py-2 rounded transition"
            >
              1. Backend Health
            </button>
            <button
              onClick={testLiveKitConfig}
              disabled={loading}
              className="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-700 px-4 py-2 rounded transition"
            >
              2. LiveKit Config
            </button>
            <button
              onClick={testAuth}
              disabled={loading}
              className="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-700 px-4 py-2 rounded transition"
            >
              3. Auth Check
            </button>
            <button
              onClick={testJoinMeeting}
              disabled={loading || !meetingId}
              className="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-700 px-4 py-2 rounded transition"
            >
              4. Join Meeting
            </button>
            <button
              onClick={testLiveKitToken}
              disabled={loading || !meetingId}
              className="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-700 px-4 py-2 rounded transition"
            >
              5. Get LiveKit Token
            </button>
            <button
              onClick={testMediaPublication}
              disabled={loading}
              className="bg-purple-600 hover:bg-purple-700 disabled:bg-gray-700 px-4 py-2 rounded transition"
            >
              6. Test Camera/Mic
            </button>
            <button
              onClick={runAllTests}
              disabled={loading}
              className="bg-green-600 hover:bg-green-700 disabled:bg-gray-700 px-4 py-2 rounded transition col-span-2"
            >
              Run All Tests
            </button>
          </div>
        </div>

        {/* Results */}
        <div className="bg-gray-900 rounded-lg p-6">
          <h2 className="text-xl font-bold mb-4">Results</h2>
          {Object.keys(results).length === 0 ? (
            <p className="text-gray-400 text-sm">No tests run yet. Click a button above to start.</p>
          ) : (
            <div className="space-y-4">
              {Object.entries(results).map(([name, result]: [string, any]) => (
                <div key={name} className="border border-gray-700 rounded p-4">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="font-bold">{name}</h3>
                    {result.success ? (
                      <span className="text-green-500">✅ PASS</span>
                    ) : (
                      <span className="text-red-500">❌ FAIL</span>
                    )}
                  </div>
                  
                  {result.success ? (
                    <pre className="bg-gray-800 p-3 rounded text-xs overflow-x-auto">
                      {JSON.stringify(result.data, null, 2)}
                    </pre>
                  ) : (
                    <div className="bg-red-900/20 border border-red-500/50 p-3 rounded">
                      <p className="text-red-400 text-sm mb-2">Error: {result.error}</p>
                      {result.status && <p className="text-red-400 text-xs">Status: {result.status}</p>}
                      {result.data && (
                        <pre className="text-red-300 text-xs mt-2 overflow-x-auto">
                          {JSON.stringify(result.data, null, 2)}
                        </pre>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Instructions */}
        <div className="bg-blue-900/20 border border-blue-500/50 rounded-lg p-6 mt-6">
          <h3 className="font-bold mb-2">📋 How to Use:</h3>
          <ol className="text-sm space-y-1 list-decimal list-inside text-gray-300">
            <li>Make sure you're logged in</li>
            <li>Create a meeting from dashboard</li>
            <li>Copy the meeting ID and paste above</li>
            <li>Click "Run All Tests"</li>
            <li>Send me a screenshot of the results</li>
          </ol>
        </div>
      </div>
    </div>
  )
}
