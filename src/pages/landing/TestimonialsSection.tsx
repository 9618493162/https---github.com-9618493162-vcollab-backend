import { motion } from 'framer-motion'
import { StarIcon } from '@heroicons/react/24/solid'
import { TESTIMONIALS } from './constants'
import { COMPANY_LOGOS } from './components/CompanyLogos'

function getCompanyLogo(company: string) {
  return COMPANY_LOGOS.find((c) => c.name === company)?.Logo
}

export default function TestimonialsSection() {
  return (
    <section className="py-20 sm:py-28 px-4 sm:px-6 lg:px-8" aria-labelledby="testimonials-heading">
      <div className="max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <h2 id="testimonials-heading" className="text-3xl sm:text-4xl lg:text-5xl font-bold text-[#0F172A] mb-4">
            Loved by teams everywhere
          </h2>
          <p className="text-lg text-slate-600">See what industry leaders are saying</p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {TESTIMONIALS.map((t, index) => {
            const Logo = getCompanyLogo(t.company)
            return (
              <motion.article
                key={t.name}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-40px' }}
                transition={{ delay: index * 0.08 }}
                whileHover={{ y: -4 }}
                className="p-6 sm:p-8 rounded-2xl bg-white/70 backdrop-blur-sm border border-white/80 shadow-lg hover:shadow-xl transition-shadow"
              >
                <div className="flex items-center justify-between mb-4">
                  <div className="flex gap-0.5" aria-label={`${t.rating} out of 5 stars`}>
                    {[...Array(t.rating)].map((_, i) => (
                      <StarIcon key={i} className="w-4 h-4 text-amber-400" />
                    ))}
                  </div>
                  {Logo && <Logo className="h-5 w-auto text-slate-400 opacity-60" />}
                </div>
                <blockquote className="text-slate-700 leading-relaxed mb-6">&ldquo;{t.quote}&rdquo;</blockquote>
                <footer className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#2563EB] to-[#4F46E5] flex items-center justify-center">
                    <span className="text-sm font-bold text-white">{t.name.split(' ').map((n) => n[0]).join('')}</span>
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-[#0F172A]">{t.name}</p>
                    <p className="text-xs text-slate-500">{t.role}, {t.company}</p>
                  </div>
                </footer>
              </motion.article>
            )
          })}
        </div>
      </div>
    </section>
  )
}
