import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { CheckCircleIcon, ExclamationTriangleIcon } from '@heroicons/react/24/outline'
import { FREE_AI_FEATURES } from './constants'

export default function FreeAiFeatures() {
  const [support, setSupport] = useState<boolean[]>([])

  useEffect(() => {
    setSupport(FREE_AI_FEATURES.map((f) => f.check()))
  }, [])

  return (
    <section id="developers" className="py-20 sm:py-28 px-4 sm:px-6 lg:px-8 bg-gradient-to-b from-white/60 to-[#F8FAFC]" aria-labelledby="ai-features-heading">
      <div className="max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-6"
        >
          <span className="inline-block px-4 py-1.5 mb-4 text-sm font-semibold text-[#2563EB] bg-blue-50 rounded-full border border-blue-100">
            100% Free · No API Keys
          </span>
          <h2 id="ai-features-heading" className="text-3xl sm:text-4xl lg:text-5xl font-bold text-[#0F172A] mb-4">
            Local AI Features
          </h2>
          <p className="text-lg text-slate-600 max-w-3xl mx-auto">
            Powered by MediaPipe, WebRTC, and browser APIs — all processing happens on your device.
            Graceful fallbacks when features aren&apos;t supported.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5 mt-12">
          {FREE_AI_FEATURES.map((feature, index) => {
            const supported = support[index] ?? true
            return (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, scale: 0.95 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true, margin: '-30px' }}
                transition={{ delay: (index % 4) * 0.05 }}
                className={`relative p-5 rounded-2xl border transition-all ${
                  supported
                    ? 'bg-white/80 backdrop-blur-sm border-emerald-200/60 shadow-sm hover:shadow-md'
                    : 'bg-slate-50/80 border-slate-200/60 opacity-75'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <div className={`p-2 rounded-lg ${supported ? 'bg-gradient-to-br from-[#06B6D4]/10 to-[#2563EB]/10' : 'bg-slate-100'}`}>
                      <feature.icon className={`w-5 h-5 ${supported ? 'text-[#2563EB]' : 'text-slate-400'}`} aria-hidden="true" />
                    </div>
                    <div>
                      <h3 className="text-sm font-semibold text-[#0F172A]">{feature.title}</h3>
                      <p className="text-xs text-slate-500 mt-0.5">{feature.tech}</p>
                    </div>
                  </div>
                  {supported ? (
                    <CheckCircleIcon className="w-5 h-5 text-emerald-500 shrink-0" aria-label="Supported" />
                  ) : (
                    <ExclamationTriangleIcon className="w-5 h-5 text-amber-500 shrink-0" aria-label="Not supported in this browser" />
                  )}
                </div>
                {!supported && (
                  <p className="text-xs text-amber-600 mt-2 pl-11">Fallback mode — limited functionality</p>
                )}
              </motion.div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
