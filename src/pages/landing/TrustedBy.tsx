import { motion } from 'framer-motion'
import { COMPANY_LOGOS } from './components/CompanyLogos'

export default function TrustedBy() {
  return (
    <section className="py-16 sm:py-20 px-4 sm:px-6 lg:px-8 border-y border-slate-200/50 bg-white/40 backdrop-blur-sm" aria-labelledby="trusted-heading">
      <div className="max-w-7xl mx-auto">
        <motion.p
          id="trusted-heading"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="text-center text-sm font-semibold text-slate-500 uppercase tracking-widest mb-10"
        >
          Trusted by teams at
        </motion.p>
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-8 sm:gap-12 items-center justify-items-center">
          {COMPANY_LOGOS.map(({ name, Logo }, i) => (
            <motion.div
              key={name}
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.05 }}
              whileHover={{ scale: 1.05, opacity: 1 }}
              className="text-slate-400 hover:text-slate-600 transition-colors opacity-70"
              aria-label={name}
            >
              <Logo className="h-6 sm:h-7 w-auto max-w-[100px]" />
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
