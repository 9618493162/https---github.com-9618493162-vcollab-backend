import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Shield, X } from 'lucide-react'

export default function CSPMonitor() {
  const [violations, setViolations] = useState<Array<{ type: string; url: string; time: Date }>>([])
  const [showPanel, setShowPanel] = useState(false)

  useEffect(() => {
    const handleCSPViolation = (e: SecurityPolicyViolationEvent) => {
      const violation = {
        type: e.violatedDirective,
        url: e.blockedURI,
        time: new Date()
      }
      
      setViolations(prev => [...prev.slice(-9), violation]) // Keep last 10
      
      // Auto-show panel on first violation
      if (violations.length === 0) {
        setShowPanel(true)
        setTimeout(() => setShowPanel(false), 5000)
      }

      // Log to console in development
      if (import.meta.env.DEV) {
        console.warn('CSP Violation:', violation)
      }
    }

    document.addEventListener('securitypolicyviolation', handleCSPViolation as EventListener)
    return () => document.removeEventListener('securitypolicyviolation', handleCSPViolation as EventListener)
  }, [violations.length])

  if (violations.length === 0) return null

  return (
    <>
      {/* Indicator Button */}
      <button
        onClick={() => setShowPanel(!showPanel)}
        className="fixed bottom-4 right-4 z-[998] bg-orange-500/20 hover:bg-orange-500/30 border border-orange-500/50 rounded-full p-3 backdrop-blur-lg transition-all shadow-lg"
        title="Security Policy Violations"
      >
        <Shield className="w-5 h-5 text-orange-400" />
        {violations.length > 0 && (
          <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
            {violations.length}
          </span>
        )}
      </button>

      {/* Violations Panel */}
      <AnimatePresence>
        {showPanel && (
          <motion.div
            initial={{ opacity: 0, x: 400 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 400 }}
            className="fixed bottom-20 right-4 z-[999] w-96 bg-gray-900/95 border border-orange-500/30 rounded-2xl shadow-2xl backdrop-blur-xl overflow-hidden"
          >
            <div className="p-4 border-b border-gray-800 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Shield className="w-5 h-5 text-orange-400" />
                <h3 className="text-white font-semibold">Security Violations</h3>
              </div>
              <button onClick={() => setShowPanel(false)} className="text-gray-400 hover:text-white transition">
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="max-h-96 overflow-y-auto p-4 space-y-2">
              {violations.map((v, i) => (
                <div key={i} className="bg-gray-800/50 rounded-lg p-3 text-xs">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-orange-400 font-semibold">{v.type}</span>
                    <span className="text-gray-500">{v.time.toLocaleTimeString()}</span>
                  </div>
                  <div className="text-gray-400 break-all">{v.url || 'inline'}</div>
                </div>
              ))}
            </div>

            <div className="p-3 border-t border-gray-800 text-center">
              <button
                onClick={() => setViolations([])}
                className="text-xs text-gray-400 hover:text-white transition"
              >
                Clear All
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
