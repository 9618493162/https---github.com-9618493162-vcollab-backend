# Sprint 5 - Component Reference

## 📁 File Structure

```
vcollab-react/
├── src/
│   ├── components/
│   │   ├── security/
│   │   │   ├── SessionTimeoutWarning.tsx      ✅ (existed)
│   │   │   ├── RateLimitIndicator.tsx         ✅ NEW
│   │   │   ├── InputSanitizer.tsx             ✅ NEW
│   │   │   └── CSPMonitor.tsx                 ✅ NEW
│   │   │
│   │   ├── enterprise/
│   │   │   ├── RecordingBadge.tsx             ✅ (existed)
│   │   │   ├── WaitingRoom.tsx                ✅ (existed)
│   │   │   ├── MeetingPasswordProtection.tsx  ✅ NEW
│   │   │   └── MeetingAnalytics.tsx           ✅ NEW
│   │   │
│   │   ├── common/
│   │   │   ├── Toast.tsx                      ✅ ENHANCED
│   │   │   ├── LoadingSkeleton.tsx            ✅ NEW
│   │   │   ├── ThemeToggle.tsx                ✅ NEW
│   │   │   └── PageTransition.tsx             ✅ NEW
│   │   │
│   │   └── mobile/
│   │       ├── BottomNavigation.tsx           ✅ NEW
│   │       ├── TouchGestures.tsx              ✅ NEW
│   │       └── PWAInstallPrompt.tsx           ✅ NEW
│   │
│   ├── pages/
│   │   └── Settings.tsx                       ✅ NEW
│   │
│   ├── utils/
│   │   └── performance.ts                     ✅ NEW
│   │
│   └── App.tsx                                ✅ UPDATED
│
├── public/
│   ├── manifest.json                          ✅ NEW
│   └── sw.js                                  ✅ NEW
│
├── index.html                                 ✅ UPDATED
├── package.json                               ✅ UPDATED
├── SPRINT5_DEPLOYMENT.md                      ✅ NEW
└── SPRINT5_COMPONENTS.md                      ✅ NEW
```

---

## 🔐 Security Components

### 1. SessionTimeoutWarning
**Location**: `src/components/security/SessionTimeoutWarning.tsx`

**Purpose**: Warns users of session expiration due to inactivity

**Features**:
- 30-minute idle timeout
- 2-minute warning before logout
- Reset timer on user activity
- Countdown display
- "Stay logged in" button

**Usage**:
```tsx
import SessionTimeoutWarning from './components/security/SessionTimeoutWarning'

// In App.tsx
<SessionTimeoutWarning />
```

---

### 2. RateLimitIndicator
**Location**: `src/components/security/RateLimitIndicator.tsx`

**Purpose**: Display rate limit warnings when API limits are exceeded

**Features**:
- Listens for custom 'ratelimit' events
- Auto-dismisses after 5 seconds
- Orange alert styling
- Smooth animations

**Usage**:
```tsx
import RateLimitIndicator from './components/security/RateLimitIndicator'

// In App.tsx
<RateLimitIndicator />

// Trigger from API layer
window.dispatchEvent(new CustomEvent('ratelimit', { 
  detail: { message: 'Too many requests' }
}))
```

---

### 3. InputSanitizer
**Location**: `src/components/security/InputSanitizer.tsx`

**Purpose**: Sanitize user inputs to prevent XSS attacks

**Exports**:
- `sanitizeInput(input: string)`: Strip all HTML tags
- `sanitizeHtml(html: string)`: Allow safe HTML tags only
- `validateEmail(email: string)`: Email validation
- `validateMeetingId(id: string)`: Meeting ID validation
- `validateUsername(username: string)`: Username validation
- `SanitizedInput`: React component for auto-sanitized inputs

**Usage**:
```tsx
import { sanitizeInput, SanitizedInput } from './components/security/InputSanitizer'

// Function usage
const clean = sanitizeInput(userInput)

// Component usage
<SanitizedInput 
  value={value}
  onSanitizedChange={(cleaned) => setValue(cleaned)}
/>
```

---

### 4. CSPMonitor
**Location**: `src/components/security/CSPMonitor.tsx`

**Purpose**: Track Content Security Policy violations (dev only)

**Features**:
- Listens for CSP violation events
- Displays violations in floating panel
- Shows violation type, URL, timestamp
- Clear violations button
- Only renders in development mode

**Usage**:
```tsx
import CSPMonitor from './components/security/CSPMonitor'

// In App.tsx (only in dev)
{import.meta.env.DEV && <CSPMonitor />}
```

---

## 🏢 Enterprise Components

### 1. MeetingPasswordProtection
**Location**: `src/components/enterprise/MeetingPasswordProtection.tsx`

**Purpose**: Password-protect meeting rooms

**Features**:
- Password input with show/hide toggle
- API verification
- Error handling
- Beautiful modal UI

**Props**:
```typescript
interface MeetingPasswordProtectionProps {
  onPasswordVerified: () => void
  meetingId: string
}
```

**Usage**:
```tsx
import MeetingPasswordProtection from './components/enterprise/MeetingPasswordProtection'

{isPasswordProtected && (
  <MeetingPasswordProtection 
    meetingId={meetingId}
    onPasswordVerified={() => setVerified(true)}
  />
)}
```

**Backend Endpoint Needed**:
```
POST /api/meetings/:meetingId/verify-password
Body: { password: string }
Response: { success: boolean, message?: string }
```

---

### 2. MeetingAnalytics
**Location**: `src/components/enterprise/MeetingAnalytics.tsx`

**Purpose**: Display meeting statistics and analytics

**Features**:
- Total participants count
- Peak participants
- Total minutes
- Messages sent
- Video on percentage
- Average duration
- Loading skeleton
- Animated stat cards

**Props**:
```typescript
interface MeetingAnalyticsProps {
  meetingId: string
}
```

**Usage**:
```tsx
import MeetingAnalytics from './components/enterprise/MeetingAnalytics'

<MeetingAnalytics meetingId={meetingId} />
```

**Backend Endpoint Needed**:
```
GET /api/meetings/:meetingId/analytics
Response: {
  analytics: {
    totalParticipants: number
    averageDuration: number
    totalMessages: number
    totalMinutes: number
    peakParticipants: number
    videoOnPercentage: number
  }
}
```

---

## 🎨 UI Polish Components

### 1. Enhanced Toast
**Location**: `src/components/common/Toast.tsx`

**Enhancements**:
- Dark theme with glass morphism
- Progress bar animation
- Spring animations
- Icon animations
- 4 types: success, error, info, warning

**Usage**: (No change, managed by uiStore)
```tsx
import { useUIStore } from './store/uiStore'

const { showToast } = useUIStore()

showToast({ 
  message: 'Success!', 
  type: 'success',
  duration: 3000 
})
```

---

### 2. LoadingSkeleton
**Location**: `src/components/common/LoadingSkeleton.tsx`

**Purpose**: Beautiful loading placeholders

**Variants**:
- `text`: Single line skeleton
- `avatar`: Circular avatar skeleton
- `card`: Full card skeleton
- `list`: Multiple list items
- `dashboard`: Complete dashboard grid

**Props**:
```typescript
interface LoadingSkeletonProps {
  variant?: 'text' | 'card' | 'avatar' | 'list' | 'dashboard'
  className?: string
}
```

**Usage**:
```tsx
import LoadingSkeleton from './components/common/LoadingSkeleton'

{loading ? (
  <LoadingSkeleton variant="dashboard" />
) : (
  <Dashboard />
)}
```

---

### 3. ThemeToggle
**Location**: `src/components/common/ThemeToggle.tsx`

**Purpose**: Switch between dark and light themes

**Features**:
- Smooth toggle animation
- Persists to localStorage
- Sun/Moon icons
- Spring animation

**Usage**:
```tsx
import ThemeToggle from './components/common/ThemeToggle'

<ThemeToggle />
```

---

### 4. PageTransition
**Location**: `src/components/common/PageTransition.tsx`

**Purpose**: Smooth transitions between pages

**Features**:
- Fade in/out
- Slide up/down
- Anticipate easing

**Props**:
```typescript
interface PageTransitionProps {
  children: ReactNode
  className?: string
}
```

**Usage**:
```tsx
import PageTransition from './components/common/PageTransition'

function Dashboard() {
  return (
    <PageTransition>
      <div>Dashboard content</div>
    </PageTransition>
  )
}
```

---

## 📱 Mobile Components

### 1. BottomNavigation
**Location**: `src/components/mobile/BottomNavigation.tsx`

**Purpose**: Mobile-optimized bottom navigation bar

**Features**:
- Only shows on mobile (<768px)
- 4 nav items: Home, Meetings, Settings, Profile
- Active tab indicator with smooth animation
- Safe area padding for notched devices

**Usage**:
```tsx
import BottomNavigation from './components/mobile/BottomNavigation'

// In App.tsx
{isAuthenticated && <BottomNavigation />}
```

---

### 2. TouchGestures
**Location**: `src/components/mobile/TouchGestures.tsx`

**Purpose**: Add swipe and pinch gesture support

**Props**:
```typescript
interface TouchGesturesProps {
  children: ReactNode
  onSwipeLeft?: () => void
  onSwipeRight?: () => void
  onSwipeUp?: () => void
  onSwipeDown?: () => void
  onPinch?: (scale: number) => void
  className?: string
  threshold?: number // default: 50
}
```

**Usage**:
```tsx
import TouchGestures from './components/mobile/TouchGestures'

<TouchGestures
  onSwipeLeft={() => console.log('Swiped left')}
  onSwipeRight={() => console.log('Swiped right')}
  onPinch={(scale) => console.log('Pinch scale:', scale)}
>
  <div>Swipeable content</div>
</TouchGestures>
```

---

### 3. PWAInstallPrompt
**Location**: `src/components/mobile/PWAInstallPrompt.tsx`

**Purpose**: Prompt users to install the PWA

**Features**:
- Auto-shows after 3 seconds
- Respects dismiss preference
- Gradient design
- "Install Now" and "Later" buttons
- Triggers native install prompt

**Usage**:
```tsx
import PWAInstallPrompt from './components/mobile/PWAInstallPrompt'

// In App.tsx
<PWAInstallPrompt />
```

---

## ⚙️ Settings Page

**Location**: `src/pages/Settings.tsx`

**Features**:
5 settings tabs:

1. **Profile**
   - Display name
   - Email (read-only)

2. **Notifications**
   - Email notifications
   - Sound notifications
   - Desktop notifications
   - Meeting reminders

3. **Audio & Video**
   - Microphone selection
   - Camera selection
   - Speaker selection
   - Auto-detects available devices

4. **Appearance**
   - Theme toggle
   - Language selection (5 languages)

5. **Privacy**
   - Show online status
   - Allow meeting recording

**Backend Endpoints Needed**:
```
PUT /api/users/settings
GET /api/users/settings
```

---

## 🚀 Performance Utilities

**Location**: `src/utils/performance.ts`

### Functions:

1. **lazyLoad(importFunc, minLoadTime)**
   ```tsx
   const Settings = lazyLoad(() => import('./pages/Settings'))
   ```

2. **debounce(func, wait)**
   ```tsx
   const debouncedSearch = debounce(handleSearch, 300)
   ```

3. **throttle(func, limit)**
   ```tsx
   const throttledScroll = throttle(handleScroll, 100)
   ```

4. **measurePerformance(componentName, callback)**
   ```tsx
   measurePerformance('Dashboard', () => renderDashboard())
   ```

5. **preloadImage(src)**
   ```tsx
   await preloadImage('/hero-image.jpg')
   ```

6. **prefetchRoute(importFunc)**
   ```tsx
   prefetchRoute(() => import('./pages/Settings'))
   ```

7. **isSlowConnection()**
   ```tsx
   if (isSlowConnection()) {
     // Load low-res images
   }
   ```

8. **getVisibleItems(items, scrollTop, containerHeight, itemHeight)**
   ```tsx
   const { visibleItems } = getVisibleItems(allItems, scrollTop, 600, 50)
   ```

9. **memoize(fn)**
   ```tsx
   const expensiveCalc = memoize((a, b) => a * b)
   ```

10. **runWhenIdle(callback)**
    ```tsx
    runWhenIdle(() => trackAnalytics())
    ```

---

## 📦 New Dependencies

Added to `package.json`:
- `dompurify`: ^3.0.8 (input sanitization)
- `@types/dompurify`: ^3.0.5 (TypeScript types)
- `lucide-react`: ^0.344.0 (icons)

---

## 🌐 PWA Files

### manifest.json
**Location**: `public/manifest.json`

Complete PWA manifest with:
- App name and description
- Display mode: standalone
- Theme colors
- Icon placeholders
- Shortcuts for quick actions

### Service Worker
**Location**: `public/sw.js`

Features:
- Network-first caching strategy
- Offline fallback
- Push notification support
- Notification click handling

---

## 🔄 Updated Files

### App.tsx
**Changes**:
- Added all security components
- Added PWA install prompt
- Added bottom navigation
- Added Settings route
- Wrapped with all global components

### index.html
**Changes**:
- Added PWA meta tags
- Added manifest link
- Added service worker registration
- Added Apple mobile web app tags

---

## 💡 Usage Tips

1. **Security**: Always use `sanitizeInput()` for user inputs
2. **Performance**: Use `lazyLoad()` for heavy components
3. **Mobile**: Test with Chrome DevTools mobile emulation
4. **PWA**: Use Lighthouse to test PWA score
5. **Theme**: Dark theme is default, test both themes
6. **Settings**: Requires backend endpoints to persist

---

## 🎯 Next Steps

1. Implement backend endpoints
2. Add real app icons
3. Test PWA installation
4. Optimize bundle with code splitting
5. Add E2E tests
6. Deploy to production

---

**Sprint 5 Complete! 🎉**
