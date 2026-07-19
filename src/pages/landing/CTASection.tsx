import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'

export default function CTASection() {
  return (
    <section id="contact" className="py-20 sm:py-28 px-4 sm:px-6 lg:px-8" aria-labelledby="cta-heading">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        whileInView={{ opacity: 1, scale: 1 }}
        viewport={{ once: true }}
        className="max-w-4xl mx-auto text-center rounded-3xl bg-gradient-to-br from-[#2563EB] via-[#4F46E5] to-[#06B6D4] p-10 sm:p-16 shadow-2xl shadow-blue-500/30 relative overflow-hidden"
      >
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGRlZnM+PHBhdHRlcm4gaWQ9ImdyaWQiIHdpZHRoPSI2MCIgaGVpZ2h0PSI2MCIgcGF0dGVyblVuaXRzPSJ1c2VyU3BhY2VPblVzZSI+PHBhdGggZD0iTSA2MCAwIEwgMCAwIDAgNjAiIGZpbGw9Im5vbmUiIHN0cm9rZT0icmdiYSgyNTUsMjU1LDI1NSwwLjA4KSIgc3Ryb2tlLXdpZHRoPSIxIi8+PC9wYXR0ZXJuPjwvZGVmcz48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSJ1cmwoI2dyaWQpIi8+PC9zdmc+')] opacity-40" aria-hidden="true" />
        <div className="relative">
          <h2 id="cta-heading" className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white mb-4">
            Ready to collaborate?
          </h2>
          <p className="text-lg text-blue-100 mb-8 max-w-xl mx-auto">
            Join thousands of teams already using VCollab. Start your first meeting in seconds.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              to="/register"
              className="inline-flex items-center justify-center px-8 py-4 text-base font-semibold text-[#2563EB] bg-white rounded-2xl hover:bg-blue-50 transition-all shadow-lg hover:-translate-y-0.5"
            >
              Start Free
            </Link>
            <a
              href="mailto:demo@vcollab.com"
              className="inline-flex items-center justify-center px-8 py-4 text-base font-semibold text-white bg-white/15 backdrop-blur-sm rounded-2xl border border-white/30 hover:bg-white/25 transition-all hover:-translate-y-0.5"
            >
              Book Demo
            </a>
          </div>
        </div>
      </motion.div>
    </section>
  )
}
