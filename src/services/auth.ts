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
    // Get user profile from Supabase
    const user = data.session.user
    
    // Check if user exists in our users table
    const { data: profile } = await supabase
      .from('users')
      .select('*')
      .eq('email', user.email)
      .single()
    
    // If no profile, create one from OAuth data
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
    
    // Return session data
    return {
      user: {
        id: user.id,
        fullName: user.user_metadata.full_name || user.user_metadata.name,
        email: user.email,
        avatar: user.user_metadata.avatar_url || user.user_metadata.picture,
      },
      accessToken: data.session.access_token,
      refreshToken: data.session.refresh_token,
    }
  }
  
  return null
}
