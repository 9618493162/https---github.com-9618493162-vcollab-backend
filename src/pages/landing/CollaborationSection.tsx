import { motion } from 'framer-motion'
import { COLLABORATION } from './constants'

export default function CollaborationSection() {
  return (
    <section className="py-20 sm:py-28 px-4 sm:px-6 lg:px-8" aria-labelledby="collab-heading">
      <div className="max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <h2 id="collab-heading" className="text-3xl sm:text-4xl lg:text-5xl font-bold text-[#0F172A] mb-4">
            Collaborate beyond video
          </h2>
          <p className="text-lg text-slate-600 max-w-2xl mx-auto">
            Built-in tools that keep your team productive during and after every meeting
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {COLLABORATION.map((item, index) => (
            <motion.div
              key={item.title}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-40px' }}
              transition={{ delay: index * 0.08 }}
              whileHover={{ y: -6 }}
              className="group relative overflow-hidden rounded-2xl bg-white/70 backdrop-blur-sm border border-white/80 shadow-lg p-6"
            >
              <div className={`absolute top-0 left-0 right-0 h-1 bg-gradient-to-r ${item.color}`} />
              <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${item.color} flex items-center justify-center mb-4 shadow-lg group-hover:scale-110 transition-transform`}>
                <item.icon className="w-6 h-6 text-white" aria-hidden="true" />
              </div>
              <h3 className="text-lg font-semibold text-[#0F172A] mb-2">{item.title}</h3>
              <p className="text-sm text-slate-600 leading-relaxed">{item.description}</p>

              {item.title === 'Code Editor' && (
                <div className="mt-4 rounded-lg bg-[#0F172A] p-3 font-mono text-xs overflow-hidden">
                  <div className="flex gap-1.5 mb-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-red-400" />
                    <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
                  </div>
                  <p className="text-emerald-400"><span className="text-purple-400">function</span> <span className="text-blue-400">collaborate</span>() {'{'}</p>
                  <p className="text-slate-400 pl-4">return <span className="text-amber-300">&apos;live&apos;</span>;</p>
                  <p className="text-emerald-400">{'}'}</p>
                </div>
              )}

              {item.title === 'Whiteboard' && (
                <div className="mt-4 h-20 rounded-lg bg-slate-50 border border-dashed border-slate-200 flex items-center justify-center">
                  <svg className="w-full h-full p-2 opacity-40" viewBox="0 0 100 60" aria-hidden="true">
                    <circle cx="20" cy="30" r="8" fill="#2563EB" opacity="0.3" />
                    <rect x="40" y="20" width="20" height="20" rx="2" fill="#4F46E5" opacity="0.3" />
                    <path d="M70 40 L85 20 L95 35" stroke="#06B6D4" strokeWidth="2" fill="none" opacity="0.5" />
                  </svg>
                </div>
              )}
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
