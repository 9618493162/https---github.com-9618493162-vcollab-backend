import {
  VideoCameraIcon,
  ComputerDesktopIcon,
  CircleStackIcon,
  PencilSquareIcon,
  ChatBubbleLeftRightIcon,
  ChartBarIcon,
  UserGroupIcon,
  LanguageIcon,
  EyeSlashIcon,
  PhotoIcon,
  SparklesIcon,
  MagnifyingGlassIcon,
  ClipboardDocumentListIcon,
  ShareIcon,
  LightBulbIcon,
  CodeBracketIcon,
  ClockIcon,
  HandRaisedIcon,
  SignalIcon,
  SpeakerWaveIcon,
  MicrophoneIcon,
  CameraIcon,
  CommandLineIcon,
  RectangleStackIcon,
} from '@heroicons/react/24/outline'

export const NAV_LINKS = [
  { label: 'Features', href: '#features' },
  { label: 'Pricing', href: '#pricing' },
  { label: 'Developers', href: '#developers' },
  { label: 'Docs', href: '#docs' },
  { label: 'About', href: '#about' },
  { label: 'Contact', href: '#contact' },
] as const

export const FEATURES = [
  { icon: VideoCameraIcon, title: 'HD Meetings', description: 'Crystal-clear 1080p video with adaptive bitrate and spatial audio for every participant.' },
  { icon: ComputerDesktopIcon, title: 'Screen Sharing', description: 'Share your entire screen or a single window with low-latency streaming.' },
  { icon: CircleStackIcon, title: 'Recording', description: 'Record meetings locally or to the cloud with automatic chapter markers.' },
  { icon: PencilSquareIcon, title: 'Whiteboard', description: 'Infinite canvas with real-time collaboration, shapes, and sticky notes.' },
  { icon: ChatBubbleLeftRightIcon, title: 'Chat', description: 'Threaded messaging, reactions, file attachments, and @mentions.' },
  { icon: ChartBarIcon, title: 'Polls', description: 'Launch live polls and quizzes to keep your audience engaged.' },
  { icon: UserGroupIcon, title: 'Breakout Rooms', description: 'Split into focused groups and reconvene with one click.' },
  { icon: LanguageIcon, title: 'Live Captions', description: 'Real-time captions powered by browser speech recognition.' },
  { icon: EyeSlashIcon, title: 'Background Blur', description: 'Privacy-first background blur using on-device MediaPipe processing.' },
  { icon: PhotoIcon, title: 'Virtual Background', description: 'Replace your background with images — processed entirely in-browser.' },
  { icon: SparklesIcon, title: 'AI Meeting Notes', description: 'Automatic summaries, action items, and key decisions after every call.' },
  { icon: MagnifyingGlassIcon, title: 'AI Search', description: 'Search across all your meetings, transcripts, and shared files instantly.' },
] as const

export const FREE_AI_FEATURES = [
  { icon: EyeSlashIcon, title: 'Background Blur', tech: 'MediaPipe', check: () => typeof navigator !== 'undefined' && !!navigator.mediaDevices },
  { icon: PhotoIcon, title: 'Virtual Background', tech: 'MediaPipe', check: () => typeof navigator !== 'undefined' && !!navigator.mediaDevices },
  { icon: CameraIcon, title: 'Face Detection', tech: 'MediaPipe Face Mesh', check: () => typeof navigator !== 'undefined' && !!navigator.mediaDevices },
  { icon: HandRaisedIcon, title: 'Gesture Detection', tech: 'MediaPipe Hands', check: () => typeof navigator !== 'undefined' && !!navigator.mediaDevices },
  { icon: CameraIcon, title: 'Camera Auto Framing', tech: 'MediaPipe', check: () => typeof navigator !== 'undefined' && !!navigator.mediaDevices },
  { icon: MicrophoneIcon, title: 'Voice Activity Detection', tech: 'WebRTC', check: () => typeof RTCPeerConnection !== 'undefined' },
  { icon: SignalIcon, title: 'Network Quality', tech: 'WebRTC', check: () => typeof RTCPeerConnection !== 'undefined' },
  { icon: SpeakerWaveIcon, title: 'Noise Detection', tech: 'Web Audio', check: () => typeof AudioContext !== 'undefined' || typeof (window as unknown as { webkitAudioContext?: unknown }).webkitAudioContext !== 'undefined' },
  { icon: LanguageIcon, title: 'Speech Recognition', tech: 'Browser API', check: () => typeof (window as unknown as { SpeechRecognition?: unknown; webkitSpeechRecognition?: unknown }).SpeechRecognition !== 'undefined' || typeof (window as unknown as { webkitSpeechRecognition?: unknown }).webkitSpeechRecognition !== 'undefined' },
  { icon: SpeakerWaveIcon, title: 'Speech Synthesis', tech: 'Browser API', check: () => typeof speechSynthesis !== 'undefined' },
  { icon: LanguageIcon, title: 'Local Live Captions', tech: 'Browser API', check: () => typeof (window as unknown as { SpeechRecognition?: unknown; webkitSpeechRecognition?: unknown }).SpeechRecognition !== 'undefined' || typeof (window as unknown as { webkitSpeechRecognition?: unknown }).webkitSpeechRecognition !== 'undefined' },
  { icon: ClockIcon, title: 'Meeting Timer', tech: 'Native', check: () => true },
  { icon: MicrophoneIcon, title: 'Speaking Indicator', tech: 'WebRTC', check: () => typeof RTCPeerConnection !== 'undefined' },
  { icon: HandRaisedIcon, title: 'Reaction Detection UI', tech: 'MediaPipe', check: () => typeof navigator !== 'undefined' && !!navigator.mediaDevices },
  { icon: CommandLineIcon, title: 'Keyboard Shortcuts', tech: 'Native', check: () => true },
  { icon: RectangleStackIcon, title: 'Picture-in-Picture', tech: 'Browser API', check: () => typeof document !== 'undefined' && 'pictureInPictureEnabled' in document },
] as const

export const COLLABORATION = [
  { icon: PencilSquareIcon, title: 'Whiteboard', description: 'Draw, annotate, and brainstorm together in real time.', color: 'from-blue-500 to-indigo-500' },
  { icon: ClipboardDocumentListIcon, title: 'Shared Notes', description: 'Collaborative documents that update live for every participant.', color: 'from-indigo-500 to-purple-500' },
  { icon: ChartBarIcon, title: 'Kanban', description: 'Visual task boards to track progress during and after meetings.', color: 'from-cyan-500 to-blue-500' },
  { icon: ClipboardDocumentListIcon, title: 'Tasks', description: 'Assign action items with due dates directly from your meeting.', color: 'from-emerald-500 to-teal-500' },
  { icon: ShareIcon, title: 'File Sharing', description: 'Drag-and-drop files with instant preview and version history.', color: 'from-orange-500 to-amber-500' },
  { icon: LightBulbIcon, title: 'Mind Map', description: 'Visualize ideas and connections with interactive mind maps.', color: 'from-pink-500 to-rose-500' },
  { icon: CodeBracketIcon, title: 'Code Editor', description: 'Live code editing with syntax highlighting for pair programming.', color: 'from-slate-600 to-slate-800' },
] as const

export const STATS = [
  { label: 'Countries', value: 120, suffix: '+' },
  { label: 'Meetings', value: 2500000, suffix: '+', format: 'compact' as const },
  { label: 'Users', value: 500000, suffix: '+', format: 'compact' as const },
  { label: 'Hours', value: 18000000, suffix: '+', format: 'compact' as const },
  { label: 'Availability', value: 99.9, suffix: '%', decimals: 1 },
] as const

export const TESTIMONIALS = [
  { name: 'Sarah Chen', role: 'VP Engineering', company: 'Google', rating: 5, quote: 'VCollab transformed how our distributed teams collaborate. The AI notes alone save us hours every week.' },
  { name: 'Marcus Johnson', role: 'Product Lead', company: 'Microsoft', rating: 5, quote: 'The best meeting experience we\'ve used. Crystal-clear video and the whiteboard integration is seamless.' },
  { name: 'Elena Rodriguez', role: 'CTO', company: 'GitHub', rating: 5, quote: 'We switched from three different tools to VCollab. One platform for everything — meetings, notes, and tasks.' },
  { name: 'David Park', role: 'Head of Design', company: 'Adobe', rating: 5, quote: 'The design quality is outstanding. Our team actually enjoys joining meetings now.' },
  { name: 'Lisa Wang', role: 'Engineering Manager', company: 'OpenAI', rating: 5, quote: 'Local AI features with zero API keys — that\'s exactly what our security team needed.' },
  { name: 'James Miller', role: 'Director of Ops', company: 'Netflix', rating: 5, quote: '99.9% uptime and sub-100ms latency globally. VCollab scales with our production needs.' },
] as const

export const PRICING = [
  {
    name: 'Starter',
    price: 'Free',
    period: 'forever',
    description: 'Perfect for individuals and small teams getting started.',
    features: ['Up to 10 participants', '40-minute meetings', 'HD video & audio', 'Screen sharing', 'Chat & reactions', 'Local AI features'],
    cta: 'Start Free',
    highlighted: false,
  },
  {
    name: 'Pro',
    price: '$12',
    period: '/user/mo',
    description: 'For growing teams that need advanced collaboration tools.',
    features: ['Up to 100 participants', 'Unlimited meeting duration', 'Cloud recording', 'AI meeting notes', 'Breakout rooms', 'Admin dashboard', 'Priority support'],
    cta: 'Start Pro Trial',
    highlighted: true,
  },
  {
    name: 'Enterprise',
    price: 'Custom',
    period: 'contact us',
    description: 'Advanced security and control for large organizations.',
    features: ['Unlimited participants', 'SSO & SAML', 'Dedicated infrastructure', 'Custom integrations', 'SLA guarantee', 'Dedicated CSM', 'On-premise option'],
    cta: 'Contact Sales',
    highlighted: false,
  },
] as const

export const FAQ_ITEMS = [
  { question: 'How is VCollab different from Zoom or Google Meet?', answer: 'VCollab combines video conferencing with built-in collaboration tools — whiteboard, shared notes, kanban, and AI-powered meeting intelligence — all in one platform. Plus, our local AI features run entirely in your browser with no API keys required.' },
  { question: 'Do I need to install anything?', answer: 'No installation required. VCollab runs entirely in your browser. For the best experience, we recommend Chrome or Edge for local AI features like background blur and live captions.' },
  { question: 'Are the AI features really free?', answer: 'Yes! Features like background blur, virtual backgrounds, face detection, gesture detection, voice activity detection, and browser speech recognition run locally on your device using MediaPipe and WebRTC — no paid APIs or API keys needed.' },
  { question: 'Is my data secure?', answer: 'Absolutely. End-to-end encryption for all meetings, SOC 2 Type II compliance, and local-only processing for AI features means your data never leaves your control unnecessarily.' },
  { question: 'Can I use VCollab on mobile?', answer: 'Yes, VCollab is fully responsive and works on desktop, tablet, and mobile browsers. Picture-in-Picture mode is supported on compatible devices.' },
  { question: 'What happens when my free meeting ends?', answer: 'Free Starter meetings have a 40-minute limit. You can immediately start a new meeting or upgrade to Pro for unlimited duration with no interruptions.' },
] as const

export const PARTICIPANTS = [
  { name: 'You', color: 'from-blue-500 to-indigo-600', speaking: true, mic: true, camera: true, hand: false },
  { name: 'Sarah', color: 'from-purple-500 to-pink-500', speaking: false, mic: true, camera: true, hand: false },
  { name: 'Marcus', color: 'from-emerald-500 to-teal-500', speaking: false, mic: false, camera: true, hand: true },
  { name: 'Elena', color: 'from-orange-500 to-red-500', speaking: false, mic: true, camera: false, hand: false },
  { name: 'David', color: 'from-cyan-500 to-blue-500', speaking: false, mic: true, camera: true, hand: false },
  { name: 'Lisa', color: 'from-amber-500 to-yellow-500', speaking: false, mic: true, camera: true, hand: false },
] as const
