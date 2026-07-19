import { motion } from 'framer-motion'
import {
  MicrophoneIcon,
  VideoCameraIcon,
  SignalIcon,
  HandRaisedIcon,
  ChatBubbleLeftIcon,
  ComputerDesktopIcon,
  SparklesIcon,
} from '@heroicons/react/24/solid'
import { PARTICIPANTS } from './constants'

const REACTIONS = ['👍', '❤️', '🎉', '👏']

export default function MeetingPreview() {
  return (
    <section id="meeting-preview" className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8" aria-labelledby="preview-heading">
      <div className="max-w-6xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.7 }}
          className="text-center mb-12"
        >
          <h2 id="preview-heading" className="text-3xl sm:text-4xl font-bold text-[#0F172A] mb-4">
            See it in action
          </h2>
          <p className="text-lg text-slate-600 max-w-2xl mx-auto">
            A premium meeting experience with everything your team needs
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true, margin: '-50px' }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          className="relative"
        >
          <div className="bg-white/60 backdrop-blur-xl rounded-3xl shadow-2xl shadow-slate-900/10 border border-white/80 p-4 sm:p-6 overflow-hidden">
            {/* Top bar */}
            <div className="flex items-center justify-between mb-4 px-2">
              <div className="flex items-center gap-3">
                <motion.div
                  animate={{ opacity: [1, 0.5, 1] }}
                  transition={{ duration: 2, repeat: Infinity }}
                  className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-500/10 border border-red-500/20"
                >
                  <span className="w-2 h-2 rounded-full bg-red-500" />
                  <span className="text-xs font-semibold text-red-600">REC</span>
                </motion.div>
                <span className="text-sm font-medium text-slate-600 hidden sm:inline">Team Standup · 12:34</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-1 px-2 py-1 rounded-lg bg-emerald-500/10">
                  <SignalIcon className="w-4 h-4 text-emerald-500" />
                  <span className="text-xs font-medium text-emerald-600 hidden sm:inline">Excellent</span>
                </div>
                <div className="flex items-center gap-1 px-2 py-1 rounded-lg bg-slate-100">
                  <ComputerDesktopIcon className="w-4 h-4 text-[#2563EB]" />
                  <span className="text-xs font-medium text-slate-600 hidden sm:inline">Screen</span>
                </div>
              </div>
            </div>

            {/* Video grid */}
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-4 relative">
              {PARTICIPANTS.map((p, i) => (
                <motion.div
                  key={p.name}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.08, duration: 0.5 }}
                  className={`relative aspect-video rounded-2xl overflow-hidden border ${
                    p.speaking ? 'border-emerald-400/60 ring-2 ring-emerald-400/30' : 'border-white/40'
                  }`}
                >
                  <div className={`absolute inset-0 bg-gradient-to-br ${p.color}`} />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <motion.div
                      animate={p.speaking ? { scale: [1, 1.08, 1] } : {}}
                      transition={{ duration: 1.5, repeat: Infinity }}
                      className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center"
                    >
                      <span className="text-xl sm:text-2xl font-bold text-white">{p.name[0]}</span>
                    </motion.div>
                  </div>

                  {/* Indicators */}
                  <div className="absolute bottom-2 left-2 flex items-center gap-1.5">
                    <span className="text-xs font-medium text-white bg-black/40 backdrop-blur-sm px-2 py-0.5 rounded-md">{p.name}</span>
                    {!p.mic && (
                      <span className="p-1 rounded-md bg-red-500/80">
                        <MicrophoneIcon className="w-3 h-3 text-white" />
                      </span>
                    )}
                    {!p.camera && (
                      <span className="p-1 rounded-md bg-red-500/80">
                        <VideoCameraIcon className="w-3 h-3 text-white" />
                      </span>
                    )}
                    {p.hand && (
                      <motion.span
                        animate={{ y: [0, -4, 0] }}
                        transition={{ duration: 0.8, repeat: Infinity }}
                        className="p-1 rounded-md bg-amber-500/80"
                      >
                        <HandRaisedIcon className="w-3 h-3 text-white" />
                      </motion.span>
                    )}
                  </div>
                </motion.div>
              ))}
            </div>

            {/* Floating self-view */}
            <motion.div
              animate={{ y: [0, -6, 0] }}
              transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
              className="absolute bottom-24 sm:bottom-28 right-8 sm:right-10 w-24 sm:w-32 aspect-video rounded-xl overflow-hidden border-2 border-white shadow-xl z-10 hidden sm:block"
            >
              <div className="absolute inset-0 bg-gradient-to-br from-blue-500 to-indigo-600" />
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-sm font-bold text-white">You</span>
              </div>
            </motion.div>

            {/* Live captions */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1 }}
              className="mt-4 mx-auto max-w-lg"
            >
              <div className="bg-black/70 backdrop-blur-sm rounded-xl px-4 py-2 text-center">
                <p className="text-sm text-white">
                  <span className="text-emerald-400 font-medium">Sarah:</span> Let&apos;s review the sprint goals for this week...
                </p>
              </div>
            </motion.div>

            {/* Bottom controls area */}
            <div className="mt-4 flex items-center justify-center gap-3">
              {[MicrophoneIcon, VideoCameraIcon, HandRaisedIcon, ChatBubbleLeftIcon, ComputerDesktopIcon].map((Icon, i) => (
                <motion.button
                  key={i}
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.95 }}
                  className={`p-3 rounded-full ${i === 0 ? 'bg-[#2563EB] text-white' : 'bg-slate-100 text-slate-600'} shadow-sm`}
                  aria-label={`Control ${i}`}
                  tabIndex={-1}
                >
                  <Icon className="w-5 h-5" />
                </motion.button>
              ))}
            </div>
          </div>

          {/* Chat notification */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 1.2 }}
            className="absolute top-20 right-4 sm:right-8 w-56 bg-white/90 backdrop-blur-xl rounded-2xl shadow-xl border border-white/80 p-3 z-20 hidden md:block"
          >
            <div className="flex items-start gap-2">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center shrink-0">
                <span className="text-xs font-bold text-white">S</span>
              </div>
              <div>
                <p className="text-xs font-semibold text-[#0F172A]">Sarah Chen</p>
                <p className="text-xs text-slate-600 mt-0.5">Can we share the deck?</p>
              </div>
            </div>
          </motion.div>

          {/* Reactions */}
          <div className="absolute top-1/3 left-4 sm:left-8 flex flex-col gap-2 z-20">
            {REACTIONS.map((emoji, i) => (
              <motion.span
                key={emoji}
                initial={{ opacity: 0, scale: 0 }}
                animate={{ opacity: 1, scale: 1, y: [0, -20, 0] }}
                transition={{ delay: 1.5 + i * 0.3, duration: 2, repeat: Infinity, repeatDelay: 3 }}
                className="text-2xl"
                aria-hidden="true"
              >
                {emoji}
              </motion.span>
            ))}
          </div>

          {/* AI Assistant card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.5 }}
            className="absolute bottom-4 left-4 sm:left-8 w-64 bg-white/90 backdrop-blur-xl rounded-2xl shadow-xl border border-white/80 p-4 z-20 hidden lg:block"
          >
            <div className="flex items-center gap-2 mb-2">
              <div className="p-1.5 rounded-lg bg-gradient-to-br from-[#2563EB] to-[#4F46E5]">
                <SparklesIcon className="w-4 h-4 text-white" />
              </div>
              <span className="text-sm font-semibold text-[#0F172A]">AI Assistant</span>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              3 action items detected. Summary ready after meeting ends.
            </p>
          </motion.div>
        </motion.div>
      </div>
    </section>
  )
}
