import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { handleOAuthCallback } from '../services/auth'
import { useAuthStore } from '../store/authStore'
import { useUIStore } from '../store/uiStore'

export default function AuthCallback() {
  const navigate = useNavigate()
  const { showToast } = useUIStore()
  const { setOAuthUser } = useAuthStore()

  useEffect(() => {
    handleCallback()
  }, [])

  const handleCallback = async () => {
    try {
      const session = await handleOAuthCallback()

      if (session) {
        // Use the proper Zustand action — never mutate store directly
        setOAuthUser({
          user: {
            id: session.user.id,
            fullName: session.user.fullName || session.user.email?.split('@')[0] || 'User',
            email: session.user.email || '',
            avatar: session.user.avatar,
            createdAt: new Date().toISOString(),
          },
          accessToken: session.accessToken,
          refreshToken: session.refreshToken || '',
        })

        showToast({
          type: 'success',
          message: `Welcome ${session.user.fullName || 'back'}!`,
        })
        navigate('/dashboard')
      } else {
        showToast({
          type: 'error',
          message: 'Sign-in failed. Please try again.',
        })
        navigate('/login')
      }
    } catch (error: any) {
      console.error('OAuth callback error:', error)
      showToast({
        type: 'error',
        message: error?.message || 'Sign-in failed. Please try again.',
      })
      navigate('/login')
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="text-center">
        <div className="inline-block animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-600 mb-4"></div>
        <p className="text-gray-600 text-lg font-medium">Completing sign-in...</p>
        <p className="text-gray-400 text-sm mt-2">Please wait a moment</p>
      </div>
    </div>
  )
}
