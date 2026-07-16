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
