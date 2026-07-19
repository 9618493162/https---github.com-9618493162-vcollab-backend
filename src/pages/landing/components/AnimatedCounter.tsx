import { useEffect, useRef, useState } from 'react'
import { motion, useInView, useSpring } from 'framer-motion'

interface AnimatedCounterProps {
  value: number
  suffix?: string
  decimals?: number
  format?: 'compact' | 'standard'
  duration?: number
}

function formatNumber(num: number, format: 'compact' | 'standard', decimals: number): string {
  if (format === 'compact') {
    if (num >= 1_000_000) return `${(num / 1_000_000).toFixed(decimals || 1)}M`
    if (num >= 1_000) return `${(num / 1_000).toFixed(decimals || 0)}K`
  }
  return num.toFixed(decimals ?? 0)
}

export default function AnimatedCounter({ value, suffix = '', decimals = 0, format = 'standard', duration = 2 }: AnimatedCounterProps) {
  const ref = useRef<HTMLSpanElement>(null)
  const isInView = useInView(ref, { once: true, margin: '-50px' })
  const [display, setDisplay] = useState('0')
  const spring = useSpring(0, { duration: duration * 1000, bounce: 0 })

  useEffect(() => {
    if (isInView) spring.set(value)
  }, [isInView, spring, value])

  useEffect(() => {
    const unsubscribe = spring.on('change', (latest) => {
      setDisplay(formatNumber(latest, format, decimals))
    })
    return unsubscribe
  }, [spring, format, decimals])

  return (
    <motion.span ref={ref} className="tabular-nums">
      {display}{suffix}
    </motion.span>
  )
}
