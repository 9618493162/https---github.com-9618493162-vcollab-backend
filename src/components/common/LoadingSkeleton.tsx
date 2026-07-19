import { motion } from 'framer-motion'

interface LoadingSkeletonProps {
  variant?: 'text' | 'card' | 'avatar' | 'list' | 'dashboard'
  className?: string
}

export default function LoadingSkeleton({ variant = 'text', className = '' }: LoadingSkeletonProps) {
  const shimmer = {
    animate: {
      backgroundPosition: ['200% 0', '-200% 0'],
    },
    transition: {
      duration: 2,
      ease: 'linear',
      repeat: Infinity,
    },
  }

  if (variant === 'text') {
    return (
      <motion.div
        className={`h-4 bg-gradient-to-r from-gray-800 via-gray-700 to-gray-800 rounded ${className}`}
        style={{ backgroundSize: '200% 100%' }}
        {...shimmer}
      />
    )
  }

  if (variant === 'avatar') {
    return (
      <motion.div
        className={`w-10 h-10 rounded-full bg-gradient-to-r from-gray-800 via-gray-700 to-gray-800 ${className}`}
        style={{ backgroundSize: '200% 100%' }}
        {...shimmer}
      />
    )
  }

  if (variant === 'card') {
    return (
      <motion.div className={`bg-gray-800/50 rounded-2xl p-6 space-y-4 ${className}`}>
        <motion.div
          className="h-6 bg-gradient-to-r from-gray-800 via-gray-700 to-gray-800 rounded w-2/3"
          style={{ backgroundSize: '200% 100%' }}
          {...shimmer}
        />
        <motion.div
          className="h-4 bg-gradient-to-r from-gray-800 via-gray-700 to-gray-800 rounded w-full"
          style={{ backgroundSize: '200% 100%' }}
          {...shimmer}
        />
        <motion.div
          className="h-4 bg-gradient-to-r from-gray-800 via-gray-700 to-gray-800 rounded w-5/6"
          style={{ backgroundSize: '200% 100%' }}
          {...shimmer}
        />
      </motion.div>
    )
  }

  if (variant === 'list') {
    return (
      <div className={`space-y-3 ${className}`}>
        {[...Array(5)].map((_, i) => (
          <div key={i} className="flex items-center gap-3">
            <motion.div
              className="w-10 h-10 rounded-full bg-gradient-to-r from-gray-800 via-gray-700 to-gray-800"
              style={{ backgroundSize: '200% 100%' }}
              {...shimmer}
            />
            <div className="flex-1 space-y-2">
              <motion.div
                className="h-4 bg-gradient-to-r from-gray-800 via-gray-700 to-gray-800 rounded w-1/2"
                style={{ backgroundSize: '200% 100%' }}
                {...shimmer}
              />
              <motion.div
                className="h-3 bg-gradient-to-r from-gray-800 via-gray-700 to-gray-800 rounded w-3/4"
                style={{ backgroundSize: '200% 100%' }}
                {...shimmer}
              />
            </div>
          </div>
        ))}
      </div>
    )
  }

  if (variant === 'dashboard') {
    return (
      <div className={`space-y-6 ${className}`}>
        {/* Header */}
        <div className="flex items-center justify-between">
          <motion.div
            className="h-8 w-48 bg-gradient-to-r from-gray-800 via-gray-700 to-gray-800 rounded"
            style={{ backgroundSize: '200% 100%' }}
            {...shimmer}
          />
          <motion.div
            className="h-10 w-32 bg-gradient-to-r from-gray-800 via-gray-700 to-gray-800 rounded-xl"
            style={{ backgroundSize: '200% 100%' }}
            {...shimmer}
          />
        </div>

        {/* Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, i) => (
            <motion.div
              key={i}
              className="bg-gray-800/50 rounded-2xl p-6 space-y-4"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
            >
              <motion.div
                className="h-5 bg-gradient-to-r from-gray-800 via-gray-700 to-gray-800 rounded w-3/4"
                style={{ backgroundSize: '200% 100%' }}
                {...shimmer}
              />
              <motion.div
                className="h-4 bg-gradient-to-r from-gray-800 via-gray-700 to-gray-800 rounded w-full"
                style={{ backgroundSize: '200% 100%' }}
                {...shimmer}
              />
              <motion.div
                className="h-4 bg-gradient-to-r from-gray-800 via-gray-700 to-gray-800 rounded w-2/3"
                style={{ backgroundSize: '200% 100%' }}
                {...shimmer}
              />
            </motion.div>
          ))}
        </div>
      </div>
    )
  }

  return null
}
