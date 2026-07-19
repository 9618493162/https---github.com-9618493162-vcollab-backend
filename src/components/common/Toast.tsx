import { motion, AnimatePresence } from 'framer-motion'
import { useUIStore } from '../../store/uiStore'
import {
  CheckCircleIcon,
  XCircleIcon,
  InformationCircleIcon,
  ExclamationTriangleIcon,
  XMarkIcon,
} from '@heroicons/react/24/solid'

export default function Toast() {
  const { toasts, hideToast } = useUIStore()

  const icons = {
    success: CheckCircleIcon,
    error: XCircleIcon,
    info: InformationCircleIcon,
    warning: ExclamationTriangleIcon,
  }

  // Dark theme colors with glass morphism
  const colors = {
    success: 'bg-green-500/10 border-green-500/50 text-green-400 backdrop-blur-xl',
    error: 'bg-red-500/10 border-red-500/50 text-red-400 backdrop-blur-xl',
    info: 'bg-blue-500/10 border-blue-500/50 text-blue-400 backdrop-blur-xl',
    warning: 'bg-yellow-500/10 border-yellow-500/50 text-yellow-400 backdrop-blur-xl',
  }

  const iconColors = {
    success: 'text-green-400',
    error: 'text-red-400',
    info: 'text-blue-400',
    warning: 'text-yellow-400',
  }

  const progressColors = {
    success: 'bg-green-500',
    error: 'bg-red-500',
    info: 'bg-blue-500',
    warning: 'bg-yellow-500',
  }

  return (
    <div className="fixed top-4 right-4 z-[999] flex flex-col space-y-3 max-w-sm pointer-events-none">
      <AnimatePresence>
        {toasts.map((toast) => {
          const Icon = icons[toast.type]
          return (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, x: 100, scale: 0.9, y: -20 }}
              animate={{ opacity: 1, x: 0, scale: 1, y: 0 }}
              exit={{ opacity: 0, x: 100, scale: 0.9 }}
              transition={{ type: 'spring', stiffness: 500, damping: 30 }}
              className={`relative flex items-start space-x-3 p-4 rounded-xl border shadow-2xl pointer-events-auto ${
                colors[toast.type]
              }`}
            >
              {/* Icon with subtle animation */}
              <motion.div
                initial={{ scale: 0, rotate: -180 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ delay: 0.1, type: 'spring', stiffness: 200 }}
              >
                <Icon className={`w-6 h-6 flex-shrink-0 ${iconColors[toast.type]}`} />
              </motion.div>

              {/* Message */}
              <div className="flex-1 pt-0.5">
                <p className="text-sm font-semibold text-white">{toast.message}</p>
              </div>

              {/* Close button */}
              <button
                onClick={() => hideToast(toast.id)}
                className="flex-shrink-0 text-gray-400 hover:text-white transition-colors rounded-lg p-1 hover:bg-white/10"
              >
                <XMarkIcon className="w-5 h-5" />
              </button>

              {/* Progress bar */}
              <motion.div
                initial={{ width: '100%' }}
                animate={{ width: '0%' }}
                transition={{ duration: 5, ease: 'linear' }}
                className={`absolute bottom-0 left-0 h-1 rounded-b-xl ${progressColors[toast.type]}`}
              />
            </motion.div>
          )
        })}
      </AnimatePresence>
    </div>
  )
}
