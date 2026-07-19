import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { PlayIcon } from '@heroicons/react/24/solid'

export default function LandingHero() {
  const scrollToPreview = () => {
    document.getElementById('meeting-preview')?.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <section className="relative min-h-screen flex items-center justify-center pt-20 pb-16 px-4 sm:px-6 lg:px-8" aria-labelledby="hero-heading">
      <div className="max-w-5xl mx-auto text-center">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.1, duration: 0.5 }}
            className="inline-flex items-center gap-2 px-4 py-1.5 mb-8 rounded-full bg-white/70 backdrop-blur-sm border border-slate-200/60 shadow-sm"
          >
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-sm font-medium text-slate-600">AI-powered collaboration platform</span>
          </motion.div>

          <h1 id="hero-heading" className="text-5xl sm:text-6xl lg:text-7xl xl:text-8xl font-bold text-[#0F172A] tracking-tight leading-[1.05] mb-6">
            Meet. Collaborate.{' '}
            <span className="bg-gradient-to-r from-[#2563EB] via-[#4F46E5] to-[#06B6D4] bg-clip-text text-transparent">
              Create.
            </span>
          </h1>

          <p className="text-lg sm:text-xl text-slate-600 mb-10 max-w-2xl mx-auto leading-relaxed">
            Professional video conferencing with AI-powered features for modern teams.
            Host unlimited meetings with crystal-clear video, real-time collaboration, and local AI — no API keys required.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <Link
              to="/register"
              className="w-full sm:w-auto inline-flex items-center justify-center px-8 py-4 text-base font-semibold text-white bg-gradient-to-r from-[#2563EB] to-[#4F46E5] rounded-2xl hover:opacity-90 transition-all shadow-xl shadow-blue-500/25 hover:shadow-blue-500/40 hover:-translate-y-0.5"
            >
              Start Meeting
            </Link>
            <button
              type="button"
              onClick={scrollToPreview}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-4 text-base font-semibold text-[#0F172A] bg-white/80 backdrop-blur-sm rounded-2xl border border-slate-200/80 hover:bg-white transition-all shadow-lg hover:-translate-y-0.5"
              aria-label="Watch demo - scroll to meeting preview"
            >
              <span className="flex items-center justify-center w-8 h-8 rounded-full bg-gradient-to-r from-[#2563EB] to-[#4F46E5]">
                <PlayIcon className="w-4 h-4 text-white ml-0.5" />
              </span>
              Watch Demo
            </button>
          </div>
        </motion.div>
      </div>
    </section>
  )
}
