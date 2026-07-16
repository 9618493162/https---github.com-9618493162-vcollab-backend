import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { handleOAuthCallback } from '../services/auth'
import { useAuthStore } from '../store/authStore'
import { useUIStore } from '../store/uiStore'

export default function AuthCallback() {
  const navigate = useNavigate()
  const { showToast } = useUIStore()
  const authStore = useAuthStore()

  useEffect(() => {
    handleCallback()
  }, [])

  const handleCallback = async () => {
    try {
      const session = await handleOAuthCallback()
      
      if (session) {
        // Save to auth store
        authStore.user = {
          id: session.user.id,
          fullName: session.user.fullName || 'User',
          email: session.user.email || '',
          avatar: session.user.avatar,
          createdAt: new Date().toISOString(),
        }
        authStore.accessToken = session.accessToken
        authStore.refreshToken = session.refreshToken
        authStore.isAuthenticated = true
        
        // Save to localStorage
        localStorage.setItem('accessToken', session.accessToken)
        localStorage.setItem('refreshToken', session.refreshToken || '')
        localStorage.setItem('user', JSON.stringify(authStore.user))
        
        showToast({
          type: 'success',
          message: `Welcome ${session.user.fullName}! You are now signed in.`,
        })
        navigate('/dashboard')
      } else {
        showToast({
          type: 'error',
          message: 'Sign-in failed. Please try again.',
        })
        navigate('/login')
      }
    } catch (error) {
      console.error('OAuth callback error:', error)
      showToast({
        type: 'error',
        message: 'Sign-in failed. Please try again.',
      })
      navigate('/login')
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="text-center">
        <div className="inline-block animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-600 mb-4"></div>
        <p className="text-gray-600 text-lg">Completing sign-in...</p>
        <p className="text-gray-400 text-sm mt-2">Please wait</p>
      </div>
    </div>
  )
}
