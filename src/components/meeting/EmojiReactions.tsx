import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { EmojiType, EmojiReaction } from '../../types'

const EMOJIS: EmojiType[] = ['👍', '❤️', '😂', '😮', '👏', '🎉', '🔥', '💯']

interface Props {
  activeReactions: EmojiReaction[]
  onSendReaction: (emoji: EmojiType) => void
}

interface FloatingEmoji {
  id: string
  emoji: EmojiType
  userName: string
  x: number // random x offset 10-90%
}

export default function EmojiReactions({ activeReactions, onSendReaction }: Props) {
  const [pickerOpen, setPickerOpen] = useState(false)
  const [floating, setFloating] = useState<FloatingEmoji[]>([])

  // When a new reaction arrives, spawn a floating emoji
  useEffect(() => {
    if (activeReactions.length === 0) return
    const latest = activeReactions[activeReactions.length - 1]
    const item: FloatingEmoji = {
      id: latest.id,
      emoji: latest.emoji,
      userName: latest.userName,
      x: 10 + Math.random() * 80,
    }
    setFloating((prev) => [...prev, item])
    // Auto-remove after animation completes (2.5s)
    setTimeout(() => {
      setFloating((prev) => prev.filter((f) => f.id !== item.id))
    }, 2500)
  }, [activeReactions])

  const handlePick = (emoji: EmojiType) => {
    onSendReaction(emoji)
    setPickerOpen(false)
  }

  return (
    <>
      {/* Floating reactions overlay — rendered over the video grid */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden z-30">
        <AnimatePresence>
          {floating.map((item) => (
            <motion.div
              key={item.id}
              className="absolute bottom-20 flex flex-col items-center"
              style={{ left: `${item.x}%` }}
              initial={{ y: 0, opacity: 1, scale: 0.5 }}
              animate={{ y: -220, opacity: 0, scale: 1.4 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 2.4, ease: 'easeOut' }}
            >
              <span className="text-4xl drop-shadow-lg">{item.emoji}</span>
              <span className="text-white text-xs bg-black/50 px-1.5 py-0.5 rounded mt-1 whitespace-nowrap">
                {item.userName}
              </span>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Picker button + panel */}
      <div className="relative">
        <button
          onClick={() => setPickerOpen((v) => !v)}
          className={`p-3 rounded-full transition touch-manipulation ${
            pickerOpen
              ? 'bg-yellow-500 hover:bg-yellow-600'
              : 'bg-gray-700 hover:bg-gray-600'
          }`}
          title="React"
        >
          <span className="text-lg leading-none">😊</span>
        </button>

        <AnimatePresence>
          {pickerOpen && (
            <motion.div
              initial={{ opacity: 0, scale: 0.85, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.85, y: 8 }}
              transition={{ duration: 0.15 }}
              className="absolute bottom-14 left-1/2 -translate-x-1/2 bg-gray-800 border border-gray-700 rounded-2xl p-2 shadow-2xl"
            >
              <div className="grid grid-cols-4 gap-1">
                {EMOJIS.map((emoji) => (
                  <button
                    key={emoji}
                    onClick={() => handlePick(emoji)}
                    className="w-10 h-10 flex items-center justify-center rounded-xl hover:bg-gray-700 active:scale-95 transition text-2xl"
                  >
                    {emoji}
                  </button>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </>
  )
}
