# VCollab React - Professional Video Conferencing Platform

## 🚀 Modern Stack

- **React 18** + **TypeScript**
- **Vite** - Lightning fast build tool
- **Tailwind CSS** - Utility-first styling
- **React Router** - Client-side routing
- **Zustand** - State management
- **Axios** - HTTP client
- **Framer Motion** - Animations
- **Socket.IO Client** - Real-time communication
- **Simple Peer** - WebRTC wrapper

## 📦 Installation

```bash
cd vcollab-react
npm install
```

## 🏃 Development

```bash
npm run dev
```

Server runs on: http://localhost:3000

## 🏗️ Build for Production

```bash
npm run build
npm run preview
```

## 📁 Project Structure

```
src/
├── components/       # Reusable UI components
│   ├── common/      # Buttons, Inputs, Cards, etc.
│   ├── meeting/     # Meeting-specific components
│   └── dashboard/   # Dashboard widgets
├── pages/           # Route pages
│   ├── Landing.tsx
│   ├── Login.tsx
│   ├── Register.tsx
│   ├── Dashboard.tsx
│   └── MeetingRoom.tsx
├── layouts/         # Layout components
│   ├── MainLayout.tsx
│   └── AuthLayout.tsx
├── store/           # Zustand stores
│   ├── authStore.ts
│   ├── meetingStore.ts
│   └── uiStore.ts
├── services/        # API services
│   ├── api.ts
│   ├── auth.ts
│   ├── meetings.ts
│   └── socket.ts
├── hooks/           # Custom hooks
│   ├── useWebRTC.ts
│   ├── useSocket.ts
│   └── useMediaDevices.ts
├── types/           # TypeScript types
│   └── index.ts
├── utils/           # Utility functions
│   └── helpers.ts
└── assets/          # Images, icons, etc.
```

## 🎨 Features

### ✅ Iteration 1 (Current)
- Modern React + TypeScript setup
- Tailwind CSS styling
- Responsive layouts
- Authentication pages
- Dashboard
- Meeting room shell

### 🔄 Iteration 2 (Next)
- Complete Zoom/Teams-style meeting room
- Gallery/Speaker view toggle
- Draggable video tiles
- Floating self-view
- Chat & Participants sidebars
- Reactions & Raise hand
- Device settings
- Network quality indicator

### 🚀 Future Iterations
- AI features (transcription, summaries)
- Collaboration tools (whiteboard, notes)
- Enterprise features
- Mobile optimization

## 🔌 Backend Integration

Backend API: `https://vcollab-backend-production.up.railway.app`

Vite proxy configuration handles API calls and WebSocket connections automatically.

## 📝 Notes

- All environment variables are in `.env` (create from `.env.example`)
- API endpoints are configured in `src/services/api.ts`
- WebSocket connection is in `src/services/socket.ts`
- Authentication state is managed with Zustand in `src/store/authStore.ts`
