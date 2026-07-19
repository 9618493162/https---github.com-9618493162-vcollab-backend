import { useState } from 'react'
import api from '../services/api'

export default function DebugAuth() {
  const [result, setResult] = useState<any>(null)
  const [loading, setLoading] = useState(false)

  const testAuth = async () => {
    setLoading(true)
    try {
      const response = await api.get('/test-auth')
      setResult(response.data)
    } catch (error: any) {
      setResult({
        error: true,
        message: error.message,
        response: error.response?.data,
        status: error.response?.status
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-900 text-white p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold mb-8">Authentication Debug</h1>
        
        <button
          onClick={testAuth}
          disabled={loading}
          className="bg-blue-600 hover:bg-blue-700 px-6 py-3 rounded-lg font-semibold mb-8"
        >
          {loading ? 'Testing...' : 'Test Authentication'}
        </button>

        {result && (
          <div className="bg-gray-800 rounded-lg p-6">
            <h2 className="text-xl font-bold mb-4">Result:</h2>
            <pre className="whitespace-pre-wrap text-sm overflow-x-auto">
              {JSON.stringify(result, null, 2)}
            </pre>
          </div>
        )}

        <div className="mt-8 bg-gray-800 rounded-lg p-6">
          <h2 className="text-xl font-bold mb-4">LocalStorage Info:</h2>
          <pre className="whitespace-pre-wrap text-sm overflow-x-auto">
            {JSON.stringify({
              accessToken: localStorage.getItem('accessToken')?.substring(0, 50) + '...',
              tokenLength: localStorage.getItem('accessToken')?.length || 0,
              refreshToken: localStorage.getItem('refreshToken') ? 'Present' : 'Missing',
              allKeys: Object.keys(localStorage)
            }, null, 2)}
          </pre>
        </div>
      </div>
    </div>
  )
}
