import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { CheckIcon } from '@heroicons/react/24/outline'
import { PRICING } from './constants'

export default function PricingPreview() {
  return (
    <section id="pricing" className="py-20 sm:py-28 px-4 sm:px-6 lg:px-8 bg-white/40 backdrop-blur-sm" aria-labelledby="pricing-heading">
      <div className="max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <h2 id="pricing-heading" className="text-3xl sm:text-4xl lg:text-5xl font-bold text-[#0F172A] mb-4">
            Simple, transparent pricing
          </h2>
          <p className="text-lg text-slate-600">Start free, scale as you grow</p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8 max-w-5xl mx-auto">
          {PRICING.map((plan, index) => (
            <motion.div
              key={plan.name}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
              whileHover={{ y: -4 }}
              className={`relative rounded-2xl p-8 ${
                plan.highlighted
                  ? 'bg-gradient-to-b from-[#2563EB] to-[#4F46E5] text-white shadow-2xl shadow-blue-500/30 scale-105 z-10'
                  : 'bg-white/80 backdrop-blur-sm border border-white/80 shadow-lg'
              }`}
            >
              {plan.highlighted && (
                <span className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 text-xs font-semibold bg-[#06B6D4] text-white rounded-full">
                  Most Popular
                </span>
              )}
              <h3 className={`text-xl font-bold mb-1 ${plan.highlighted ? 'text-white' : 'text-[#0F172A]'}`}>{plan.name}</h3>
              <div className="mb-4">
                <span className={`text-4xl font-bold ${plan.highlighted ? 'text-white' : 'text-[#0F172A]'}`}>{plan.price}</span>
                <span className={`text-sm ml-1 ${plan.highlighted ? 'text-blue-100' : 'text-slate-500'}`}>{plan.period}</span>
              </div>
              <p className={`text-sm mb-6 ${plan.highlighted ? 'text-blue-100' : 'text-slate-600'}`}>{plan.description}</p>
              <ul className="space-y-3 mb-8">
                {plan.features.map((f) => (
                  <li key={f} className="flex items-start gap-2 text-sm">
                    <CheckIcon className={`w-5 h-5 shrink-0 ${plan.highlighted ? 'text-blue-200' : 'text-emerald-500'}`} />
                    <span className={plan.highlighted ? 'text-blue-50' : 'text-slate-600'}>{f}</span>
                  </li>
                ))}
              </ul>
              <Link
                to="/register"
                className={`block w-full text-center py-3 rounded-xl font-semibold transition-all ${
                  plan.highlighted
                    ? 'bg-white text-[#2563EB] hover:bg-blue-50'
                    : 'bg-gradient-to-r from-[#2563EB] to-[#4F46E5] text-white hover:opacity-90'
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
