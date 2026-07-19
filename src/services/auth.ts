import api from './api'
import { LoginCredentials, RegisterData, User } from '../types'

export const authService = {
  async login(credentials: LoginCredentials) {
    const response = await api.post('/auth/login', credentials)
    return response.data
  },

  async register(data: RegisterData) {
    const response = await api.post('/auth/register', data)
    return response.data
  },

  async logout() {
    try {
      await api.post('/auth/logout')
    } finally {
      localStorage.removeItem('accessToken')
      localStorage.removeItem('refreshToken')
      localStorage.removeItem('user')
    }
  },

  async getProfile(): Promise<User> {
    const response = await api.get('/auth/profile')
    return response.data.user
  },

  async updateProfile(data: Partial<User>) {
    const response = await api.put('/auth/profile', data)
    return response.data
  },

  async changePassword(oldPassword: string, newPassword: string) {
    const response = await api.post('/auth/change-password', {
      oldPassword,
      newPassword,
    })
    return response.data
  },
}

export default authService

// OAuth Services
import { supabase } from '../config/supabase'

function getApiBaseUrl(): string {
  const raw = import.meta.env.VITE_API_URL || 'https://vcollab-backend-production.up.railway.app'
  const trimmed = raw.replace(/\/$/, '')
  return trimmed.endsWith('/api') ? trimmed : `${trimmed}/api`
}

export const syncOAuthSessionIfNeeded = async () => {
  const token = localStorage.getItem('accessToken')
  if (!token) return null

  const apiUrls = [
    getApiBaseUrl(),
    'https://vcollab-backend.vercel.app/api',
  ]

  for (const apiBase of apiUrls) {
    try {
      const syncResponse = await fetch(`${apiBase}/auth/oauth-sync`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      })

      if (!syncResponse.ok) continue

      const synced = await syncResponse.json()
      localStorage.setItem('accessToken', synced.accessToken)
      if (synced.refreshToken) {
        localStorage.setItem('refreshToken', synced.refreshToken)
      }
      return synced
    } catch {
      continue
    }
  }

  return null
}

export const signInWithGoogle = async () => {
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo: `${window.location.origin}/auth/callback`,
    },
  })
  if (error) throw error
  return data
}

export const signInWithGitHub = async () => {
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'github',
    options: {
      redirectTo: `${window.location.origin}/auth/callback`,
    },
  })
  if (error) throw error
  return data
}

export const handleOAuthCallback = async () => {
  const { data, error } = await supabase.auth.getSession()
  if (error) throw error
  
  if (data.session) {
    const user = data.session.user
    
    const { data: profile } = await supabase
      .from('users')
      .select('*')
      .eq('email', user.email)
      .single()
    
    if (!profile) {
      const newUser = {
        id: user.id,
        full_name: user.user_metadata.full_name || user.user_metadata.name || user.email?.split('@')[0],
        email: user.email,
        avatar: user.user_metadata.avatar_url || user.user_metadata.picture,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      }
      
      const { error: insertError } = await supabase
        .from('users')
        .insert([newUser])
      
      if (insertError) {
        console.error('Error creating user profile:', insertError)
      }
    }

    const oauthUser = {
      id: user.id,
      fullName: user.user_metadata.full_name || user.user_metadata.name || user.email?.split('@')[0] || 'User',
      email: user.email || '',
      avatar: user.user_metadata.avatar_url || user.user_metadata.picture,
    }

    // Exchange Supabase token for backend JWT so API calls work
    const apiUrls = [
      getApiBaseUrl(),
      'https://vcollab-backend.vercel.app/api',
    ]

    for (const apiBase of apiUrls) {
      try {
        const syncResponse = await fetch(`${apiBase}/auth/oauth-sync`, {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${data.session.access_token}`,
            'Content-Type': 'application/json',
          },
        })

        if (syncResponse.ok) {
          const synced = await syncResponse.json()
          return {
            user: synced.user || oauthUser,
            accessToken: synced.accessToken,
            refreshToken: synced.refreshToken || data.session.refresh_token,
          }
        }

        console.warn('OAuth sync failed on', apiBase, await syncResponse.text())
      } catch (syncError) {
        console.warn('OAuth sync request failed on', apiBase, syncError)
      }
    }
    
    return {
      user: oauthUser,
      accessToken: data.session.access_token,
      refreshToken: data.session.refresh_token,
    }
  }
  
  return null
}
