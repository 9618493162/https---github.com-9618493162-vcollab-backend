import axios from 'axios'

// HARDCODED for production - using Railway backend
const API_BASE_URL = 'https://vcollab-backend-production.up.railway.app/api'

// Log the API URL being used (helpful for debugging)
console.log('🔧 API Configuration:', {
  VITE_API_URL: import.meta.env.VITE_API_URL,
  API_BASE_URL: API_BASE_URL,
  mode: import.meta.env.MODE
})

export const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 60000, // 60 seconds timeout
  headers: {
    'Content-Type': 'application/json',
  },
})

// Request interceptor - add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('accessToken')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

async function tryOAuthSync(): Promise<string | null> {
  const token = localStorage.getItem('accessToken')
  if (!token) return null

  const apiUrls = [
    API_BASE_URL,
    'https://vcollab-backend-production.up.railway.app/api',
  ]

  for (const base of apiUrls) {
    try {
      const res = await fetch(`${base}/auth/oauth-sync`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      })

      if (!res.ok) continue

      const data = await res.json()
      localStorage.setItem('accessToken', data.accessToken)
      if (data.refreshToken) {
        localStorage.setItem('refreshToken', data.refreshToken)
      }
      return data.accessToken
    } catch {
      continue
    }
  }

  return null
}

// Response interceptor - handle errors
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config
    const requestUrl = originalRequest?.url || ''

    // Handle 401 - try OAuth sync, then refresh token (never hard-redirect)
    if (error.response?.status === 401 && originalRequest && !originalRequest._retry) {
      if (
        requestUrl.includes('/auth/login') ||
        requestUrl.includes('/auth/register') ||
        requestUrl.includes('/auth/oauth-sync')
      ) {
        return Promise.reject(error)
      }

      originalRequest._retry = true

      const syncedToken = await tryOAuthSync()
      if (syncedToken) {
        originalRequest.headers.Authorization = `Bearer ${syncedToken}`
        return api(originalRequest)
      }

      try {
        const refreshToken = localStorage.getItem('refreshToken')
        if (refreshToken) {
          const response = await axios.post(`${API_BASE_URL}/auth/refresh-token`, {
            refreshToken,
          })

          const { accessToken } = response.data
          localStorage.setItem('accessToken', accessToken)
          originalRequest.headers.Authorization = `Bearer ${accessToken}`
          return api(originalRequest)
        }
      } catch {
        // Let callers decide whether to log out; avoid redirect loops
      }
    }

    return Promise.reject(error)
  }
)

export default api
