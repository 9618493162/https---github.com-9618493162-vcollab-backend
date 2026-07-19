import { Link } from 'react-router-dom'
import { motion, useScroll, useTransform } from 'framer-motion'
import { useState, useEffect } from 'react'
import {
  VideoCameraIcon,
  ChatBubbleLeftRightIcon,
  UserGroupIcon,
  SparklesIcon,
  CheckIcon,
  ArrowRightIcon,
  Bars3Icon,
  XMarkIcon,
  PlayIcon,
  MicrophoneIcon,
  CameraIcon,
  SignalIcon,
  HandRaisedIcon,
  FaceSmileIcon,
  DocumentTextIcon,
  PresentationChartBarIcon,
  PencilSquareIcon,
  BoltIcon,
  GlobeAltIcon,
  ClockIcon,
  UsersIcon,
  CloudIcon,
  ChartBarIcon
} from '@heroicons/react/24/outline'

export default function Landing() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const { scrollY } = useScroll()
  const opacity = useTransform(scrollY, [0, 200], [1, 0])

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      {/* Sticky Navbar */}
      <Navbar mobileMenuOpen={mobileMenuOpen} setMobileMenuOpen={setMobileMenuOpen} />

      {/* Hero Section */}
      <HeroSection opacity={opacity} />

      {/* Trusted By */}
      <TrustedBySection />

      {/* Meeting Preview */}
      <MeetingPreview />

      {/* Features */}
      <FeaturesSection />

      {/* AI Features */}
      <AIFeaturesSection />

      {/* Collaboration */}
      <CollaborationSection />

      {/* Statistics */}
      <StatisticsSection />

      {/* Testimonials */}
      <TestimonialsSection />

      {/* Pricing */}
      <PricingSection />

      {/* FAQ */}
      <FAQSection />

      {/* CTA */}
      <CTASection />

      {/* Footer */}
      <Footer />

      {/* Animated Background Elements */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
        <motion.div
          animate={{
            scale: [1, 1.2, 1],
            rotate: [0, 90, 0],
          }}
          transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
          className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-br from-blue-400/20 to-indigo-400/20 rounded-full blur-3xl"
        />
        <motion.div
          animate={{
            scale: [1.2, 1, 1.2],
            rotate: [90, 0, 90],
          }}
          transition={{ duration: 25, repeat: Infinity, ease: "linear" }}
          className="absolute bottom-0 left-0 w-96 h-96 bg-gradient-to-br from-cyan-400/20 to-blue-400/20 rounded-full blur-3xl"
        />
      </div>
    </div>
  )
}


// Navbar Component
function Navbar({ mobileMenuOpen, setMobileMenuOpen }: { mobileMenuOpen: boolean; setMobileMenuOpen: (open: boolean) => void }) {
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  return (
    <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
      scrolled ? 'bg-white/80 backdrop-blur-xl shadow-lg' : 'bg-transparent'
    }`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg">
              <span className="text-white font-bold text-xl">V</span>
            </div>
            <span className="text-xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
              VCollab
            </span>
          </div>

          {/* Desktop Menu */}
          <div className="hidden md:flex items-center space-x-8">
            <a href="#features" className="text-gray-700 hover:text-blue-600 transition font-medium">Features</a>
            <a href="#pricing" className="text-gray-700 hover:text-blue-600 transition font-medium">Pricing</a>
            <a href="#developers" className="text-gray-700 hover:text-blue-600 transition font-medium">Developers</a>
            <a href="#about" className="text-gray-700 hover:text-blue-600 transition font-medium">About</a>
          </div>

          <div className="hidden md:flex items-center space-x-4">
            <Link
              to="/login"
              className="text-gray-700 hover:text-gray-900 px-4 py-2 rounded-lg hover:bg-gray-100 transition font-medium"
            >
              Sign In
            </Link>
            <Link
              to="/register"
              className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-6 py-2.5 rounded-lg hover:opacity-90 transition font-medium shadow-lg shadow-blue-500/30"
            >
              Get Started
            </Link>
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 rounded-lg hover:bg-gray-100"
          >
            {mobileMenuOpen ? <XMarkIcon className="w-6 h-6" /> : <Bars3Icon className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="md:hidden bg-white border-t border-gray-200"
        >
          <div className="px-4 py-6 space-y-4">
            <a href="#features" className="block text-gray-700 hover:text-blue-600 font-medium">Features</a>
            <a href="#pricing" className="block text-gray-700 hover:text-blue-600 font-medium">Pricing</a>
            <a href="#developers" className="block text-gray-700 hover:text-blue-600 font-medium">Developers</a>
            <a href="#about" className="block text-gray-700 hover:text-blue-600 font-medium">About</a>
            <Link to="/login" className="block text-gray-700 hover:text-blue-600 font-medium">Sign In</Link>
            <Link
              to="/register"
              className="block text-center bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-6 py-3 rounded-lg font-medium"
            >
              Get Started
            </Link>
          </div>
        </motion.div>
      )}
    </nav>
  )
}

// Hero Section
function HeroSection({ opacity }: { opacity: any }) {
  return (
    <section className="relative min-h-screen flex items-center justify-center px-4 pt-20 overflow-hidden">
      <motion.div style={{ opacity }} className="absolute inset-0 z-0">
        <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-blue-500/30 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-1/4 right-1/4 w-64 h-64 bg-indigo-500/30 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
      </motion.div>

      <div className="max-w-7xl mx-auto text-center relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          <motion.h1 
            className="text-6xl sm:text-7xl lg:text-8xl font-bold text-gray-900 mb-6 leading-tight"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
          >
            Meet.
            <br />
            <span className="bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 bg-clip-text text-transparent">
              Collaborate.
            </span>
            <br />
            Create.
          </motion.h1>

          <motion.p
            className="text-xl sm:text-2xl text-gray-600 mb-12 max-w-3xl mx-auto leading-relaxed"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
          >
            Build modern meetings powered by intelligent collaboration.
            <br />
            AI-driven features that transform how teams connect.
          </motion.p>

          <motion.div
            className="flex flex-col sm:flex-row gap-4 justify-center"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.6 }}
          >
            <Link
              to="/register"
              className="group relative bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-8 py-4 rounded-xl font-semibold text-lg shadow-2xl shadow-blue-500/50 hover:shadow-blue-500/70 transition-all duration-300 overflow-hidden"
            >
              <span className="relative z-10 flex items-center justify-center gap-2">
                Start Meeting
                <ArrowRightIcon className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </span>
              <div className="absolute inset-0 bg-gradient-to-r from-indigo-600 to-purple-600 opacity-0 group-hover:opacity-100 transition-opacity" />
            </Link>
            <button className="group bg-white/80 backdrop-blur-sm text-gray-900 px-8 py-4 rounded-xl font-semibold text-lg border-2 border-gray-200 hover:border-blue-300 transition-all duration-300 shadow-xl hover:shadow-2xl flex items-center justify-center gap-2">
              <PlayIcon className="w-5 h-5 group-hover:scale-110 transition-transform" />
              Watch Demo
            </button>
          </motion.div>
        </motion.div>
      </div>

      {/* Scroll Indicator */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.5 }}
        className="absolute bottom-10 left-1/2 transform -translate-x-1/2"
      >
        <motion.div
          animate={{ y: [0, 10, 0] }}
          transition={{ duration: 1.5, repeat: Infinity }}
          className="w-6 h-10 border-2 border-gray-400 rounded-full flex justify-center pt-2"
        >
          <motion.div className="w-1 h-2 bg-gray-400 rounded-full" />
        </motion.div>
      </motion.div>
    </section>
  )
}


// Trusted By Section
function TrustedBySection() {
  const companies = ['Google', 'Microsoft', 'GitHub', 'OpenAI', 'Meta', 'Amazon', 'Adobe', 'Netflix']

  return (
    <section className="relative py-20 px-4 bg-white/50 backdrop-blur-sm">
      <div className="max-w-7xl mx-auto">
        <motion.p
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="text-center text-sm font-semibold text-gray-500 uppercase tracking-wider mb-12"
        >
          Trusted by industry leaders
        </motion.p>
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-8 items-center">
          {companies.map((company, index) => (
            <motion.div
              key={company}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
              className="flex items-center justify-center"
            >
              <div className="text-2xl font-bold text-gray-300 hover:text-gray-600 transition-colors cursor-pointer">
                {company}
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}

// Meeting Preview Section
function MeetingPreview() {
  const participants = [
    { name: 'You', active: true, speaking: true },
    { name: 'Sarah Chen', active: true, speaking: false },
    { name: 'Alex Kumar', active: true, speaking: false },
    { name: 'Maria Garcia', active: false, speaking: false },
    { name: 'James Wilson', active: true, speaking: false },
    { name: 'Emma Brown', active: true, speaking: false },
  ]

  return (
    <section className="relative py-32 px-4">
      <div className="max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <h2 className="text-5xl font-bold text-gray-900 mb-6">
            Experience seamless
            <span className="bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent"> collaboration</span>
          </h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Crystal-clear video, intelligent features, and intuitive controls
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          className="relative"
        >
          {/* Meeting Window */}
          <div className="bg-gradient-to-br from-gray-900 to-gray-800 rounded-3xl shadow-2xl overflow-hidden border border-gray-700">
            {/* Meeting Header */}
            <div className="bg-gray-800/50 backdrop-blur-sm px-6 py-4 flex items-center justify-between border-b border-gray-700">
              <div className="flex items-center gap-3">
                <div className="flex gap-2">
                  <div className="w-3 h-3 rounded-full bg-red-500" />
                  <div className="w-3 h-3 rounded-full bg-yellow-500" />
                  <div className="w-3 h-3 rounded-full bg-green-500" />
                </div>
                <span className="text-white font-medium ml-4">Team Standup • 00:12:34</span>
              </div>
              <div className="flex items-center gap-2">
                <motion.div
                  animate={{ scale: [1, 1.2, 1] }}
                  transition={{ duration: 2, repeat: Infinity }}
                  className="flex items-center gap-2 bg-red-500/20 px-3 py-1 rounded-full"
                >
                  <div className="w-2 h-2 bg-red-500 rounded-full" />
                  <span className="text-red-500 text-sm font-medium">REC</span>
                </motion.div>
                <SignalIcon className="w-5 h-5 text-green-500" />
              </div>
            </div>

            {/* Participants Grid */}
            <div className="grid grid-cols-3 gap-4 p-6 aspect-video">
              {participants.map((participant, index) => (
                <motion.div
                  key={participant.name}
                  initial={{ opacity: 0, scale: 0.9 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 }}
                  className={`relative rounded-xl overflow-hidden ${
                    participant.speaking ? 'ring-4 ring-blue-500' : 'ring-1 ring-gray-700'
                  } transition-all duration-300`}
                >
                  {/* Participant Video */}
                  <div className="absolute inset-0 bg-gradient-to-br from-blue-900/50 to-indigo-900/50 flex items-center justify-center">
                    <motion.div
                      animate={participant.active ? { scale: [1, 1.05, 1] } : {}}
                      transition={{ duration: 3, repeat: Infinity }}
                      className="w-24 h-24 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white text-2xl font-bold"
                    >
                      {participant.name.split(' ').map(n => n[0]).join('')}
                    </motion.div>
                  </div>

                  {/* Participant Controls */}
                  <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-3">
                    <div className="flex items-center justify-between">
                      <span className="text-white text-sm font-medium">{participant.name}</span>
                      <div className="flex gap-2">
                        <MicrophoneIcon className={`w-4 h-4 ${participant.active ? 'text-white' : 'text-red-500'}`} />
                        <CameraIcon className={`w-4 h-4 ${participant.active ? 'text-white' : 'text-gray-400'}`} />
                      </div>
                    </div>
                  </div>

                  {/* Speaking Indicator */}
                  {participant.speaking && (
                    <motion.div
                      animate={{ opacity: [0.5, 1, 0.5] }}
                      transition={{ duration: 1.5, repeat: Infinity }}
                      className="absolute top-3 left-3 flex items-center gap-1 bg-blue-500 px-2 py-1 rounded-full"
                    >
                      <div className="flex gap-0.5">
                        {[...Array(3)].map((_, i) => (
                          <motion.div
                            key={i}
                            animate={{ height: ['8px', '16px', '8px'] }}
                            transition={{ duration: 0.8, repeat: Infinity, delay: i * 0.2 }}
                            className="w-1 bg-white rounded-full"
                          />
                        ))}
                      </div>
                    </motion.div>
                  )}

                  {/* Reaction */}
                  {index === 2 && (
                    <motion.div
                      initial={{ scale: 0, y: 0 }}
                      animate={{ scale: [0, 1.5, 1], y: [0, -20, -40] }}
                      transition={{ duration: 2, repeat: Infinity, repeatDelay: 3 }}
                      className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-4xl"
                    >
                      👍
                    </motion.div>
                  )}

                  {/* Hand Raised */}
                  {index === 4 && (
                    <motion.div
                      animate={{ rotate: [0, 15, -15, 0] }}
                      transition={{ duration: 1, repeat: Infinity }}
                      className="absolute top-3 right-3 bg-yellow-500 p-2 rounded-full"
                    >
                      <HandRaisedIcon className="w-4 h-4 text-white" />
                    </motion.div>
                  )}
                </motion.div>
              ))}
            </div>

            {/* Meeting Controls */}
            <div className="bg-gray-800/50 backdrop-blur-sm px-6 py-4 flex items-center justify-center gap-4 border-t border-gray-700">
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.95 }}
                className="p-4 bg-gray-700 hover:bg-gray-600 rounded-full transition-colors"
              >
                <MicrophoneIcon className="w-6 h-6 text-white" />
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.95 }}
                className="p-4 bg-gray-700 hover:bg-gray-600 rounded-full transition-colors"
              >
                <CameraIcon className="w-6 h-6 text-white" />
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.95 }}
                className="p-4 bg-gray-700 hover:bg-gray-600 rounded-full transition-colors"
              >
                <PresentationChartBarIcon className="w-6 h-6 text-white" />
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.95 }}
                className="p-4 bg-gray-700 hover:bg-gray-600 rounded-full transition-colors"
              >
                <ChatBubbleLeftRightIcon className="w-6 h-6 text-white" />
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.95 }}
                className="p-4 bg-red-600 hover:bg-red-700 rounded-full transition-colors"
              >
                <span className="text-white font-bold">End</span>
              </motion.button>
            </div>
          </div>

          {/* Floating Elements */}
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.5 }}
            className="absolute -left-4 top-1/4 bg-white/90 backdrop-blur-xl rounded-2xl shadow-2xl p-4 border border-gray-200 max-w-xs"
          >
            <div className="flex items-start gap-3">
              <SparklesIcon className="w-6 h-6 text-blue-600 flex-shrink-0" />
              <div>
                <p className="font-semibold text-gray-900 mb-1">AI Meeting Notes</p>
                <p className="text-sm text-gray-600">• Discussed Q4 roadmap...</p>
                <p className="text-sm text-gray-600">• Action: Update docs by Friday</p>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.7 }}
            className="absolute -right-4 bottom-1/4 bg-white/90 backdrop-blur-xl rounded-2xl shadow-2xl p-4 border border-gray-200"
          >
            <div className="flex items-center gap-3">
              <DocumentTextIcon className="w-6 h-6 text-indigo-600" />
              <div>
                <p className="font-semibold text-gray-900">Live Captions</p>
                <p className="text-sm text-gray-600 max-w-xs">Let's review the design mockups...</p>
              </div>
            </div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  )
}


// Features Section
function FeaturesSection() {
  const features = [
    { icon: VideoCameraIcon, title: 'HD Meetings', description: 'Crystal-clear 1080p video with intelligent bandwidth optimization' },
    { icon: PresentationChartBarIcon, title: 'Screen Sharing', description: 'Share your entire screen or specific windows with one click' },
    { icon: DocumentTextIcon, title: 'Recording', description: 'Record meetings locally or to cloud with automatic transcription' },
    { icon: PencilSquareIcon, title: 'Whiteboard', description: 'Collaborate visually with built-in whiteboard and drawing tools' },
    { icon: ChatBubbleLeftRightIcon, title: 'Chat', description: 'Real-time messaging with file sharing and emoji reactions' },
    { icon: ChartBarIcon, title: 'Polls', description: 'Create instant polls and gather feedback during meetings' },
    { icon: UserGroupIcon, title: 'Breakout Rooms', description: 'Split into smaller groups for focused discussions' },
    { icon: DocumentTextIcon, title: 'Live Captions', description: 'Browser-based speech recognition for real-time captions' },
    { icon: SparklesIcon, title: 'Background Blur', description: 'MediaPipe-powered background blur without green screens' },
    { icon: CameraIcon, title: 'Virtual Background', description: 'Replace your background using MediaPipe segmentation' },
    { icon: SparklesIcon, title: 'AI Meeting Notes', description: 'Automatically capture key points and action items' },
    { icon: BoltIcon, title: 'AI Search', description: 'Find any moment in your meeting history instantly' },
  ]

  return (
    <section id="features" className="relative py-32 px-4 bg-white">
      <div className="max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-20"
        >
          <h2 className="text-5xl font-bold text-gray-900 mb-6">
            Everything you need.
            <span className="bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent"> Nothing you don't.</span>
          </h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Professional-grade features built for modern teams
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.05 }}
              whileHover={{ y: -8 }}
              className="group relative bg-gradient-to-br from-white to-gray-50 p-8 rounded-2xl border border-gray-200 hover:border-blue-300 hover:shadow-2xl transition-all duration-300"
            >
              <div className="w-14 h-14 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform shadow-lg">
                <feature.icon className="w-7 h-7 text-white" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-3">{feature.title}</h3>
              <p className="text-gray-600 leading-relaxed">{feature.description}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}


// AI Features Section
function AIFeaturesSection() {
  const aiFeatures = [
    { title: 'Background Blur', tech: 'MediaPipe', icon: SparklesIcon },
    { title: 'Virtual Background', tech: 'MediaPipe Segmentation', icon: CameraIcon },
    { title: 'Face Detection', tech: 'MediaPipe Face Mesh', icon: FaceSmileIcon },
    { title: 'Voice Activity', tech: 'WebRTC', icon: MicrophoneIcon },
    { title: 'Network Quality', tech: 'WebRTC Stats', icon: SignalIcon },
    { title: 'Live Captions', tech: 'Web Speech API', icon: DocumentTextIcon },
    { title: 'Speech Synthesis', tech: 'Web Speech API', icon: SparklesIcon },
    { title: 'Gesture Detection', tech: 'MediaPipe Hands', icon: HandRaisedIcon },
  ]

  return (
    <section className="relative py-32 px-4 bg-gradient-to-br from-blue-50 to-indigo-50">
      <div className="max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-20"
        >
          <div className="inline-block bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-4 py-2 rounded-full text-sm font-semibold mb-6">
            100% FREE • NO API KEYS REQUIRED
          </div>
          <h2 className="text-5xl font-bold text-gray-900 mb-6">
            Intelligent features.
            <br />
            <span className="bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
              Powered locally.
            </span>
          </h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Advanced AI features running in your browser. No external APIs, no privacy concerns.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {aiFeatures.map((feature, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.05 }}
              className="bg-white/80 backdrop-blur-sm p-6 rounded-2xl border border-blue-200 hover:border-blue-400 hover:shadow-xl transition-all duration-300 group"
            >
              <feature.icon className="w-10 h-10 text-blue-600 mb-4 group-hover:scale-110 transition-transform" />
              <h3 className="font-semibold text-gray-900 mb-2">{feature.title}</h3>
              <p className="text-sm text-blue-600 font-medium">{feature.tech}</p>
              <div className="mt-3 flex items-center gap-2 text-xs text-green-600 font-medium">
                <CheckIcon className="w-4 h-4" />
                Free & Local
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}


// Collaboration Section
function CollaborationSection() {
  const tools = [
    { title: 'Whiteboard', icon: PencilSquareIcon, color: 'from-blue-500 to-cyan-500' },
    { title: 'Shared Notes', icon: DocumentTextIcon, color: 'from-indigo-500 to-purple-500' },
    { title: 'Kanban', icon: ChartBarIcon, color: 'from-purple-500 to-pink-500' },
    { title: 'Tasks', icon: CheckIcon, color: 'from-pink-500 to-rose-500' },
    { title: 'File Sharing', icon: CloudIcon, color: 'from-rose-500 to-orange-500' },
    { title: 'Mind Map', icon: SparklesIcon, color: 'from-orange-500 to-amber-500' },
  ]

  return (
    <section className="relative py-32 px-4 bg-white">
      <div className="max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-20"
        >
          <h2 className="text-5xl font-bold text-gray-900 mb-6">
            Built for
            <span className="bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent"> collaboration</span>
          </h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Real-time tools that bring your ideas to life
          </p>
        </motion.div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6">
          {tools.map((tool, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, scale: 0.8 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
              whileHover={{ scale: 1.05, rotate: 2 }}
              className="group relative aspect-square bg-gradient-to-br from-white to-gray-50 rounded-3xl p-8 border border-gray-200 hover:border-transparent hover:shadow-2xl transition-all duration-300 flex flex-col items-center justify-center text-center overflow-hidden"
            >
              <div className={`absolute inset-0 bg-gradient-to-br ${tool.color} opacity-0 group-hover:opacity-10 transition-opacity`} />
              <tool.icon className="w-12 h-12 text-gray-700 group-hover:text-blue-600 mb-4 transition-colors relative z-10" />
              <h3 className="font-semibold text-gray-900 relative z-10">{tool.title}</h3>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}


// Statistics Section
function StatisticsSection() {
  const [counts, setCounts] = useState({ countries: 0, meetings: 0, users: 0, hours: 0 })

  useEffect(() => {
    const targets = { countries: 150, meetings: 1000000, users: 500000, hours: 10000000 }
    const duration = 2000
    const steps = 60
    const increment = duration / steps

    let step = 0
    const timer = setInterval(() => {
      step++
      const progress = step / steps
      setCounts({
        countries: Math.floor(targets.countries * progress),
        meetings: Math.floor(targets.meetings * progress),
        users: Math.floor(targets.users * progress),
        hours: Math.floor(targets.hours * progress),
      })
      if (step >= steps) clearInterval(timer)
    }, increment)

    return () => clearInterval(timer)
  }, [])

  const stats = [
    { label: 'Countries', value: counts.countries, suffix: '+', icon: GlobeAltIcon },
    { label: 'Meetings', value: counts.meetings.toLocaleString(), suffix: '+', icon: VideoCameraIcon },
    { label: 'Active Users', value: counts.users.toLocaleString(), suffix: '+', icon: UsersIcon },
    { label: 'Meeting Hours', value: counts.hours.toLocaleString(), suffix: '+', icon: ClockIcon },
  ]

  return (
    <section className="relative py-32 px-4 bg-gradient-to-br from-gray-900 via-blue-900 to-indigo-900 text-white overflow-hidden">
      <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmYiIGZpbGwtb3BhY2l0eT0iMC4wNSI+PHBhdGggZD0iTTM2IDE2YzAtMi4yMS0xLjc5LTQtNC00cy00IDEuNzktNCA0IDEuNzkgNCA0IDQgNC0xLjc5IDQtNHptMCAxNmMwLTIuMjEtMS43OS00LTQtNHMtNCAxLjc5LTQgNCA' +
        'xLjc5IDQgNCA0IDQtMS43OSA0LTR6bTE2IDE2YzAtMi4yMS0xLjc5LTQtNC00cy00IDEuNzktNCA0IDEuNzkgNCA0IDQgNC0xLjc5IDQtNHptMC0xNmMwLTIuMjEtMS43OS00LTQtNHMtNCAxLjc5LTQgNHMxLjc5IDQgNCA0IDQtMS43OSA0LTR6bS0xNiAwYzAtMi4yMS0xLjc5LTQtNC00cy00IDEuNzktNCA0IDEuNzkgNCA0IDQgNC0xLjc5IDQtNHptMC0xNmMwLTIuMjEtMS43OS00LTQtNHMtNCAxLjc5LTQgNHMxLjc5IDQgNCA0IDQtMS43OSA0LTR6TTQgNDhjMC0yLjIxLTEuNzktNC00LTRzLTQgMS43OS00IDRzMS43OSA0IDQgNCA0LTEuNzkgNC00em0wLTE2YzAtMi4yMS0xLjc5LTQtNC00cy00IDEuNzktNCA0czEuNzkgNCA0IDQgNC0xLjc5IDQtNHptMTYgMGMwLTIuMjEtMS43OS00LTQtNHMtNCAxLjc5LTQgNHMxLjc5IDQgNCA0IDQtMS43OSA0LTR6bS0xNiAwYzAtMi4yMS0xLjc5LTQtNC00cy00IDEuNzktNCA0czEuNzkgNCA0IDQgNC0xLjc5IDQtNHoiLz48L2c+PC9nPjwvc3ZnPg==')] opacity-20" />
      
      <div className="max-w-7xl mx-auto relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-20"
        >
          <h2 className="text-5xl font-bold mb-6">
            Trusted worldwide.
            <br />
            <span className="bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent">
              Built for scale.
            </span>
          </h2>
          <p className="text-xl text-blue-100 max-w-3xl mx-auto">
            Join millions of teams collaborating on VCollab
          </p>
        </motion.div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
          {stats.map((stat, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
              className="text-center"
            >
              <stat.icon className="w-12 h-12 mx-auto mb-4 text-blue-400" />
              <div className="text-5xl font-bold mb-2 bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent">
                {stat.value}{stat.suffix}
              </div>
              <div className="text-blue-200 font-medium">{stat.label}</div>
            </motion.div>
          ))}
        </div>

        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="mt-16 text-center"
        >
          <div className="inline-flex items-center gap-2 bg-green-500/20 text-green-300 px-6 py-3 rounded-full border border-green-500/30">
            <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
            <span className="font-semibold">99.9% Uptime • 24/7 Support</span>
          </div>
        </motion.div>
      </div>
    </section>
  )
}


// Testimonials Section
function TestimonialsSection() {
  const testimonials = [
    { name: 'Sarah Chen', role: 'Engineering Lead', company: 'TechCorp', rating: 5, text: 'VCollab transformed how our distributed team collaborates. The AI features are game-changing.' },
    { name: 'Michael Rodriguez', role: 'Product Manager', company: 'StartupXYZ', rating: 5, text: 'Best video platform we\'ve used. Crystal clear quality and the AI notes save hours every week.' },
    { name: 'Emily Watson', role: 'Design Director', company: 'CreativeStudio', rating: 5, text: 'The whiteboard and screen sharing are seamless. Our design reviews have never been smoother.' },
  ]

  return (
    <section className="relative py-32 px-4 bg-white">
      <div className="max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-20"
        >
          <h2 className="text-5xl font-bold text-gray-900 mb-6">
            Loved by
            <span className="bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent"> teams everywhere</span>
          </h2>
          <p className="text-xl text-gray-600">
            See what people are saying about VCollab
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {testimonials.map((testimonial, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
              whileHover={{ y: -8 }}
              className="bg-gradient-to-br from-white to-gray-50 p-8 rounded-2xl border border-gray-200 hover:border-blue-300 hover:shadow-2xl transition-all duration-300"
            >
              <div className="flex gap-1 mb-4">
                {[...Array(testimonial.rating)].map((_, i) => (
                  <svg key={i} className="w-5 h-5 text-yellow-400 fill-current" viewBox="0 0 20 20">
                    <path d="M10 15l-5.878 3.09 1.123-6.545L.489 6.91l6.572-.955L10 0l2.939 5.955 6.572.955-4.756 4.635 1.123 6.545z" />
                  </svg>
                ))}
              </div>
              <p className="text-gray-700 mb-6 leading-relaxed italic">"{testimonial.text}"</p>
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center text-white font-bold">
                  {testimonial.name.split(' ').map(n => n[0]).join('')}
                </div>
                <div>
                  <div className="font-semibold text-gray-900">{testimonial.name}</div>
                  <div className="text-sm text-gray-600">{testimonial.role} • {testimonial.company}</div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}


// Pricing Section
function PricingSection() {
  const plans = [
    {
      name: 'Starter',
      price: 'Free',
      description: 'Perfect for individuals and small teams',
      features: ['Up to 50 participants', '40-minute meetings', 'HD video & audio', 'Screen sharing', 'Chat & reactions', 'Recording (local)'],
      cta: 'Start Free',
      popular: false,
    },
    {
      name: 'Pro',
      price: '$12',
      period: '/user/month',
      description: 'For growing teams that need more',
      features: ['Up to 100 participants', 'Unlimited meetings', 'Cloud recording', 'AI transcription', 'Advanced analytics', 'Priority support'],
      cta: 'Start Free Trial',
      popular: true,
    },
    {
      name: 'Enterprise',
      price: 'Custom',
      description: 'Advanced features for large organizations',
      features: ['Unlimited participants', 'Custom integrations', 'SSO & SAML', 'Dedicated support', 'SLA guarantee', 'Custom contracts'],
      cta: 'Contact Sales',
      popular: false,
    },
  ]

  return (
    <section id="pricing" className="relative py-32 px-4 bg-gradient-to-br from-blue-50 to-indigo-50">
      <div className="max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-20"
        >
          <h2 className="text-5xl font-bold text-gray-900 mb-6">
            Simple,
            <span className="bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent"> transparent pricing</span>
          </h2>
          <p className="text-xl text-gray-600">
            Choose the plan that works for you
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {plans.map((plan, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
              whileHover={{ y: -8 }}
              className={`relative bg-white rounded-3xl p-8 border-2 transition-all duration-300 ${
                plan.popular 
                  ? 'border-blue-600 shadow-2xl shadow-blue-500/30' 
                  : 'border-gray-200 hover:border-blue-300 hover:shadow-xl'
              }`}
            >
              {plan.popular && (
                <div className="absolute -top-4 left-1/2 transform -translate-x-1/2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-4 py-1 rounded-full text-sm font-semibold">
                  Most Popular
                </div>
              )}

              <div className="text-center mb-8">
                <h3 className="text-2xl font-bold text-gray-900 mb-2">{plan.name}</h3>
                <div className="mb-2">
                  <span className="text-5xl font-bold text-gray-900">{plan.price}</span>
                  {plan.period && <span className="text-gray-600">{plan.period}</span>}
                </div>
                <p className="text-gray-600">{plan.description}</p>
              </div>

              <ul className="space-y-4 mb-8">
                {plan.features.map((feature, i) => (
                  <li key={i} className="flex items-start gap-3">
                    <CheckIcon className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                    <span className="text-gray-700">{feature}</span>
                  </li>
                ))}
              </ul>

              <Link
                to="/register"
                className={`block text-center py-4 rounded-xl font-semibold transition-all duration-300 ${
                  plan.popular
                    ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg hover:shadow-xl'
                    : 'bg-gray-100 text-gray-900 hover:bg-gray-200'
                }`}
              >
                {plan.cta}
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}


// FAQ Section
function FAQSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(null)

  const faqs = [
    {
      question: 'How many participants can join a meeting?',
      answer: 'Free accounts support up to 50 participants with 40-minute meetings. Pro accounts support 100 participants with unlimited duration, and Enterprise supports unlimited participants.',
    },
    {
      question: 'Do you require credit card for free plan?',
      answer: 'No! You can start using VCollab completely free without entering any payment information. Upgrade anytime when you need more features.',
    },
    {
      question: 'Are the AI features really free?',
      answer: 'Yes! Features like background blur, virtual backgrounds, and face detection run locally in your browser using MediaPipe and Web APIs. No API keys or external services required.',
    },
    {
      question: 'Can I record meetings?',
      answer: 'Yes! Free accounts can record locally to their device. Pro and Enterprise accounts get cloud recording with automatic transcription and searchable archives.',
    },
    {
      question: 'What browsers are supported?',
      answer: 'VCollab works best on Chrome, Edge, Firefox, and Safari. Some AI features may have limited support on older browsers.',
    },
    {
      question: 'How secure is VCollab?',
      answer: 'We use end-to-end encryption for all meetings, secure data storage, and comply with GDPR and SOC 2 standards. Enterprise plans include SSO and advanced security features.',
    },
  ]

  return (
    <section className="relative py-32 px-4 bg-white">
      <div className="max-w-4xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <h2 className="text-5xl font-bold text-gray-900 mb-6">
            Frequently asked
            <span className="bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent"> questions</span>
          </h2>
          <p className="text-xl text-gray-600">
            Everything you need to know about VCollab
          </p>
        </motion.div>

        <div className="space-y-4">
          {faqs.map((faq, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.05 }}
              className="bg-white border border-gray-200 rounded-2xl overflow-hidden hover:border-blue-300 transition-colors"
            >
              <button
                onClick={() => setOpenIndex(openIndex === index ? null : index)}
                className="w-full px-8 py-6 flex items-center justify-between text-left hover:bg-gray-50 transition-colors"
              >
                <span className="font-semibold text-gray-900 pr-8">{faq.question}</span>
                <motion.div
                  animate={{ rotate: openIndex === index ? 180 : 0 }}
                  transition={{ duration: 0.3 }}
                  className="flex-shrink-0"
                >
                  <svg className="w-6 h-6 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </motion.div>
              </button>
              <motion.div
                initial={false}
                animate={{
                  height: openIndex === index ? 'auto' : 0,
                  opacity: openIndex === index ? 1 : 0,
                }}
                transition={{ duration: 0.3 }}
                className="overflow-hidden"
              >
                <div className="px-8 pb-6 text-gray-600 leading-relaxed">
                  {faq.answer}
                </div>
              </motion.div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}


// CTA Section
function CTASection() {
  return (
    <section className="relative py-32 px-4 bg-gradient-to-br from-blue-600 via-indigo-600 to-purple-600 overflow-hidden">
      <div className="absolute inset-0">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-white/10 rounded-full blur-3xl" />
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-white/10 rounded-full blur-3xl" />
      </div>

      <div className="max-w-4xl mx-auto text-center relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          <h2 className="text-5xl sm:text-6xl font-bold text-white mb-6">
            Ready to collaborate?
          </h2>
          <p className="text-xl text-blue-100 mb-12 max-w-2xl mx-auto">
            Join thousands of teams using VCollab to transform their meetings.
            Start for free, no credit card required.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              to="/register"
              className="group bg-white text-blue-600 px-8 py-4 rounded-xl font-semibold text-lg shadow-2xl hover:shadow-3xl hover:scale-105 transition-all duration-300 flex items-center justify-center gap-2"
            >
              Start Free
              <ArrowRightIcon className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </Link>
            <button className="bg-white/10 backdrop-blur-sm text-white px-8 py-4 rounded-xl font-semibold text-lg border-2 border-white/30 hover:bg-white/20 transition-all duration-300">
              Book Demo
            </button>
          </div>

          <p className="mt-8 text-blue-100 text-sm">
            🎉 No credit card required • ✨ Free forever plan • 🚀 Setup in 2 minutes
          </p>
        </motion.div>
      </div>
    </section>
  )
}


// Footer Component
function Footer() {
  const productLinks = ['Features', 'Pricing', 'Security', 'Roadmap', 'Changelog']
  const companyLinks = ['About', 'Blog', 'Careers', 'Press', 'Partners']
  const developerLinks = ['API Docs', 'SDKs', 'Webhooks', 'GitHub', 'Status']
  const resourcesLinks = ['Help Center', 'Community', 'Tutorials', 'Webinars', 'Contact']

  return (
    <footer className="bg-gray-900 text-gray-400 py-20 px-4">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-12 mb-16">
          <div className="col-span-2 md:col-span-1">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-xl flex items-center justify-center">
                <span className="text-white font-bold text-xl">V</span>
              </div>
              <span className="text-xl font-bold text-white">VCollab</span>
            </div>
            <p className="text-sm leading-relaxed mb-6">
              Modern video collaboration platform built for teams that want to move fast.
            </p>
            <div className="flex gap-4">
              <a href="#" className="w-10 h-10 bg-gray-800 rounded-lg flex items-center justify-center hover:bg-gray-700 transition-colors">
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/></svg>
              </a>
              <a href="#" className="w-10 h-10 bg-gray-800 rounded-lg flex items-center justify-center hover:bg-gray-700 transition-colors">
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"/></svg>
              </a>
            </div>
          </div>

          <div>
            <h3 className="text-white font-semibold mb-4">Product</h3>
            <ul className="space-y-3">
              {productLinks.map(link => (
                <li key={link}>
                  <a href="#" className="hover:text-white transition-colors text-sm">{link}</a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-white font-semibold mb-4">Company</h3>
            <ul className="space-y-3">
              {companyLinks.map(link => (
                <li key={link}>
                  <a href="#" className="hover:text-white transition-colors text-sm">{link}</a>
                </li>
              ))}
            </ul>
          </div>

          <div id="developers">
            <h3 className="text-white font-semibold mb-4">Developers</h3>
            <ul className="space-y-3">
              {developerLinks.map(link => (
                <li key={link}>
                  <a href="#" className="hover:text-white transition-colors text-sm">{link}</a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-white font-semibold mb-4">Resources</h3>
            <ul className="space-y-3">
              {resourcesLinks.map(link => (
                <li key={link}>
                  <a href="#" className="hover:text-white transition-colors text-sm">{link}</a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div id="about" className="border-t border-gray-800 pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-sm">© 2026 VCollab. All rights reserved.</p>
          <div className="flex gap-6 text-sm">
            <a href="#" className="hover:text-white transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-white transition-colors">Terms of Service</a>
            <a href="#" className="hover:text-white transition-colors">Cookies</a>
          </div>
        </div>
      </div>
    </footer>
  )
}
