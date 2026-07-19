import { useEffect, useState } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { useAuthStore } from './store/authStore'
import '@livekit/components-styles/index.css'

// Layouts
import AuthLayout from './layouts/AuthLayout'
import MainLayout from './layouts/MainLayout'

// Pages
import Landing from './pages/Landing'
import Login from './pages/Login'
import Register from './pages/Register'
import Dashboard from './pages/Dashboard'
import MeetingRoom from './pages/MeetingRoom'
import MeetingRoomLiveKit from './pages/MeetingRoomLiveKit'
import LiveKitTest from './pages/LiveKitTest'
import DebugConfig from './pages/DebugConfig'
import DebugAuth from './pages/DebugAuth'
import AuthCallback from './pages/AuthCallback'
import ForgotPassword from './pages/ForgotPassword'
import ResetPassword from './pages/ResetPassword'
import Settings from './pages/Settings'
import Calendar from './pages/Calendar'

// Components
import ProtectedRoute from './components/ProtectedRoute'
import Toast from './components/common/Toast'
import SessionTimeoutWarning from './components/security/SessionTimeoutWarning'
import RateLimitIndicator from './components/security/RateLimitIndicator'
import CSPMonitor from './components/security/CSPMonitor'
import PWAInstallPrompt from './components/mobile/PWAInstallPrompt'
import BottomNavigation from './components/mobile/BottomNavigation'

function App() {
  const { loadUser, isAuthenticated } = useAuthStore()
  const [authReady, setAuthReady] = useState(false)

  useEffect(() => {
    const initAuth = async () => {
      if (!useAuthStore.persist.hasHydrated()) {
        await new Promise<void>((resolve) => {
          const unsub = useAuthStore.persist.onFinishHydration(() => {
            unsub()
            resolve()
          })
        })
      }
      await loadUser()
      setAuthReady(true)
    }

    initAuth()
  }, [loadUser])

  return (
    <BrowserRouter>
      <Toast />
      <SessionTimeoutWarning />
      <RateLimitIndicator />
      {import.meta.env.DEV && <CSPMonitor />}
      <PWAInstallPrompt />
      
      <Routes>
        {/* Public Routes */}
        <Route element={<AuthLayout />}>
          <Route path="/" element={<Landing />} />
          <Route
            path="/login"
            element={
              authReady && isAuthenticated ? <Navigate to="/dashboard" replace /> : <Login />
            }
          />
          <Route
            path="/register"
            element={
              authReady && isAuthenticated ? <Navigate to="/dashboard" replace /> : <Register />
            }
          />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ResetPassword />} />
        </Route>

        {/* OAuth Callback */}
        <Route path="/auth/callback" element={<AuthCallback />} />

        {/* Protected Routes */}
        <Route element={<MainLayout />}>
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/meeting/:meetingId"
            element={
              <ProtectedRoute>
                <MeetingRoom />
              </ProtectedRoute>
            }
          />
          <Route
            path="/meeting-livekit/:meetingId"
            element={
              <ProtectedRoute>
                <MeetingRoomLiveKit />
              </ProtectedRoute>
            }
          />
          <Route
            path="/livekit-test"
            element={
              <ProtectedRoute>
                <LiveKitTest />
              </ProtectedRoute>
            }
          />
          <Route
            path="/debug-config"
            element={<DebugConfig />}
          />
          <Route
            path="/debug-auth"
            element={<DebugAuth />}
          />
          <Route
            path="/settings"
            element={
              <ProtectedRoute>
                <Settings />
              </ProtectedRoute>
            }
          />
          <Route
            path="/calendar"
            element={
              <ProtectedRoute>
                <Calendar />
              </ProtectedRoute>
            }
          />
        </Route>

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>

      {/* Mobile Bottom Navigation */}
      {isAuthenticated && <BottomNavigation />}
    </BrowserRouter>
  )
}

export default App
