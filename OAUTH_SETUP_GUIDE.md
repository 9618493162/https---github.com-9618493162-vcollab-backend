# 🔐 OAuth Social Login Setup Guide (Google + GitHub)

## Overview
Add one-click sign-in with Google and GitHub to your VCollab app using Supabase Auth.

## Architecture

```
User clicks "Google"
    ↓
Supabase redirects to Google
    ↓
User authorizes on Google
    ↓
Google redirects back with token
    ↓
Supabase creates/links user account
    ↓
User logged in to VCollab
```

---

## Step 1: Configure Google OAuth (5 minutes)

### 1.1 Create Google OAuth Credentials

1. **Go to Google Cloud Console**: https://console.cloud.google.com
2. **Create a new project** (or select existing):
   - Click "Select a project" → "New Project"
   - Name: "VCollab"
   - Click "Create"

3. **Enable Google+ API**:
   - Go to "APIs & Services" → "Library"
   - Search for "Google+ API"
   - Click "Enable"

4. **Create OAuth Credentials**:
   - Go to "APIs & Services" → "Credentials"
   - Click "Create Credentials" → "OAuth client ID"
   - Application type: "Web application"
   - Name: "VCollab Web"
   
5. **Add Authorized Redirect URIs**:
   ```
   https://wwdbdstbbpcmcbzwgunj.supabase.co/auth/v1/callback
   http://localhost:3000/auth/callback (for local testing)
   ```

6. **Save credentials**:
   - Copy **Client ID**
   - Copy **Client Secret**

### 1.2 Add Google OAuth to Supabase

1. **Go to Supabase Dashboard**: https://supabase.com/dashboard
2. **Select your project**: wwdbdstbbpcmcbzwgunj
3. **Go to Authentication** → **Providers**
4. **Enable Google**:
   - Toggle "Google Enabled" to ON
   - Paste **Client ID**
   - Paste **Client Secret**
   - Click "Save"

---

## Step 2: Configure GitHub OAuth (5 minutes)

### 2.1 Create GitHub OAuth App

1. **Go to GitHub Settings**: https://github.com/settings/developers
2. **Click "OAuth Apps"** → "New OAuth App"
3. **Fill in details**:
   - Application name: `VCollab`
   - Homepage URL: `https://vcollab-react.vercel.app`
   - Authorization callback URL: 
     ```
     https://wwdbdstbbpcmcbzwgunj.supabase.co/auth/v1/callback
     ```
4. **Click "Register application"**
5. **Generate Client Secret**:
   - Click "Generate a new client secret"
   - Copy **Client ID** and **Client Secret**

### 2.2 Add GitHub OAuth to Supabase

1. **Go to Supabase Dashboard**: https://supabase.com/dashboard
2. **Select your project**: wwdbdstbbpcmcbzwgunj
3. **Go to Authentication** → **Providers**
4. **Enable GitHub**:
   - Toggle "GitHub Enabled" to ON
   - Paste **Client ID**
   - Paste **Client Secret**
   - Click "Save"

---

## Step 3: Update Frontend (10 minutes)

### 3.1 Install Supabase Client

```bash
cd vcollab-react
npm install @supabase/supabase-js
```

### 3.2 Create Supabase Client

Create `src/config/supabase.ts`:
```typescript
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://wwdbdstbbpcmcbzwgunj.supabase.co'
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Ind3ZGJkc3RiYnBjbWNiendndW5qIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODQyMTAyNzIsImV4cCI6MjA5OTc4NjI3Mn0.NC7VUoJNKM3BkP0RagRhi_FScAyP2TDOpx-crPP4OnA'

export const supabase = createClient(supabaseUrl, supabaseAnonKey)
```

### 3.3 Update Auth Service

Add to `src/services/auth.ts`:
```typescript
import { supabase } from '../config/supabase'

// Google Sign In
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

// GitHub Sign In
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

// Handle OAuth callback
export const handleOAuthCallback = async () => {
  const { data, error } = await supabase.auth.getSession()
  if (error) throw error
  
  if (data.session) {
    // Get user profile
    const { data: profile } = await supabase
      .from('users')
      .select('*')
      .eq('email', data.session.user.email)
      .single()
    
    // If no profile, create one from OAuth data
    if (!profile) {
      await supabase.from('users').insert([{
        id: Date.now().toString(),
        full_name: data.session.user.user_metadata.full_name || data.session.user.user_metadata.name,
        email: data.session.user.email,
        avatar: data.session.user.user_metadata.avatar_url,
        created_at: new Date().toISOString(),
      }])
    }
  }
  
  return data.session
}
```

### 3.4 Update Login Page

Update `src/pages/Login.tsx`:
```typescript
import { signInWithGoogle, signInWithGitHub } from '../services/auth'

// Add these handlers:
const handleGoogleSignIn = async () => {
  try {
    await signInWithGoogle()
    // User will be redirected to Google
  } catch (error) {
    showToast({
      type: 'error',
      message: 'Google sign-in failed',
    })
  }
}

const handleGitHubSignIn = async () => {
  try {
    await signInWithGitHub()
    // User will be redirected to GitHub
  } catch (error) {
    showToast({
      type: 'error',
      message: 'GitHub sign-in failed',
    })
  }
}

// Add buttons in JSX after the Sign In button:
<div className="mt-6">
  <div className="relative">
    <div className="absolute inset-0 flex items-center">
      <div className="w-full border-t border-gray-300"></div>
    </div>
    <div className="relative flex justify-center text-sm">
      <span className="px-2 bg-white text-gray-500">Or</span>
    </div>
  </div>

  <div className="mt-6 grid grid-cols-2 gap-3">
    <button
      type="button"
      onClick={handleGoogleSignIn}
      className="flex items-center justify-center px-4 py-3 border border-gray-300 rounded-lg hover:bg-gray-50 transition"
    >
      <svg className="w-5 h-5 mr-2" viewBox="0 0 24 24">
        <path
          fill="#4285F4"
          d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
        />
        <path
          fill="#34A853"
          d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
        />
        <path
          fill="#FBBC05"
          d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
        />
        <path
          fill="#EA4335"
          d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
        />
      </svg>
      <span className="text-sm font-medium text-gray-700">Google</span>
    </button>

    <button
      type="button"
      onClick={handleGitHubSignIn}
      className="flex items-center justify-center px-4 py-3 border border-gray-300 rounded-lg hover:bg-gray-50 transition"
    >
      <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 24 24">
        <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/>
      </svg>
      <span className="text-sm font-medium text-gray-700">GitHub</span>
    </button>
  </div>
</div>
```

### 3.5 Create OAuth Callback Handler

Create `src/pages/AuthCallback.tsx`:
```typescript
import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { handleOAuthCallback } from '../services/auth'
import { useAuthStore } from '../store/authStore'
import { useUIStore } from '../store/uiStore'

export default function AuthCallback() {
  const navigate = useNavigate()
  const { showToast } = useUIStore()
  const { setCurrentMeeting } = useAuthStore()

  useEffect(() => {
    handleCallback()
  }, [])

  const handleCallback = async () => {
    try {
      const session = await handleOAuthCallback()
      
      if (session) {
        showToast({
          type: 'success',
          message: 'Welcome! You are now signed in.',
        })
        navigate('/dashboard')
      } else {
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
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <div className="inline-block animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-600"></div>
        <p className="mt-4 text-gray-600">Completing sign-in...</p>
      </div>
    </div>
  )
}
```

### 3.6 Add Route

Update `src/App.tsx`:
```typescript
import AuthCallback from './pages/AuthCallback'

// Add route:
<Route path="/auth/callback" element={<AuthCallback />} />
```

---

## Step 4: Update Environment Variables

### 4.1 Local Development

Update `vcollab-react/.env`:
```env
VITE_API_URL=http://localhost:5003
VITE_SUPABASE_URL=https://wwdbdstbbpcmcbzwgunj.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Ind3ZGJkc3RiYnBjbWNiendndW5qIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODQyMTAyNzIsImV4cCI6MjA5OTc4NjI3Mn0.NC7VUoJNKM3BkP0RagRhi_FScAyP2TDOpx-crPP4OnA
```

### 4.2 Production (Vercel)

1. Go to Vercel Dashboard → vcollab-react → Settings → Environment Variables
2. Add:
   ```
   VITE_SUPABASE_URL=https://wwdbdstbbpcmcbzwgunj.supabase.co
   VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
   ```
3. Redeploy: `vercel --prod`

---

## Step 5: Test OAuth Login (5 minutes)

### 5.1 Local Testing
```bash
cd vcollab-react
npm run dev
# Open http://localhost:3000/login
# Click "Google" or "GitHub"
```

### 5.2 Production Testing
1. Visit: https://vcollab-react.vercel.app/login
2. Click "Google" button
3. Sign in with your Google account
4. Should redirect to dashboard

---

## Troubleshooting

### Error: "redirect_uri_mismatch"
**Cause**: Redirect URI not configured correctly  
**Fix**: Add exact callback URL to Google/GitHub OAuth app:
```
https://wwdbdstbbpcmcbzwgunj.supabase.co/auth/v1/callback
```

### Error: "User not found"
**Cause**: Supabase user not synced to your users table  
**Fix**: The `handleOAuthCallback` function automatically creates user

### Error: "Invalid client"
**Cause**: Client ID/Secret incorrect  
**Fix**: Double-check credentials in Supabase dashboard

### Users table conflict
**Cause**: ID generation conflict  
**Fix**: Use Supabase user ID instead:
```typescript
id: data.session.user.id  // Use Supabase UUID
```

---

## Security Considerations

1. **Never expose Client Secrets** in frontend code
2. **Use HTTPS** in production (Vercel provides this)
3. **Validate email domains** if needed (enterprise only)
4. **Store minimal data** from OAuth providers
5. **Handle token refresh** properly

---

## Production Checklist

- [ ] Google OAuth app created
- [ ] GitHub OAuth app created
- [ ] Supabase OAuth providers enabled
- [ ] Redirect URIs configured
- [ ] Environment variables added
- [ ] Frontend code updated
- [ ] Callback route added
- [ ] Tested in production
- [ ] User data syncs correctly

---

## What Users Will See

1. **Login page** with Google and GitHub buttons
2. **Click button** → Redirect to provider (Google/GitHub)
3. **Authorize** on provider site
4. **Redirect back** → Automatically logged in
5. **Dashboard** opens with user profile

---

## Benefits of OAuth

✅ **One-click sign-in** - No password needed  
✅ **Trusted providers** - Users trust Google/GitHub  
✅ **No password storage** - More secure  
✅ **Quick onboarding** - Faster user registration  
✅ **Profile data** - Get name, email, avatar automatically  

---

## Next Steps

After OAuth is working:
- [ ] Add profile picture from OAuth
- [ ] Link OAuth accounts to existing users
- [ ] Add Microsoft/Apple OAuth
- [ ] Implement account unlinking
- [ ] Add OAuth audit logs
