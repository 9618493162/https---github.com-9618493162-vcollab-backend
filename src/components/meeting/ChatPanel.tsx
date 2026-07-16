import { useState, useRef, useEffect } from 'react'
import { XMarkIcon, PaperAirplaneIcon } from '@heroicons/react/24/outline'

interface Message {
  id: string
  userId: string
  userName: string
  text: string
  timestamp: string
}

interface ChatPanelProps {
  messages: Message[]
  onSendMessage: (text: string) => void
  currentUserId: string
  onClose: () => void
}

export default function ChatPanel({
  messages,
  onSendMessage,
  currentUserId,
  onClose,
}: ChatPanelProps) {
  const [inputText, setInputText] = useState('')
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (inputText.trim()) {
      onSendMessage(inputText.trim())
      setInputText('')
    }
  }

  const formatTime = (timestamp: string) => {
    const date = new Date(timestamp)
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  return (
    <div className="w-full h-full md:w-96 bg-gray-800 flex flex-col border-l border-gray-700">
      {/* Header - Mobile Optimized */}
      <div className="px-4 py-3 sm:px-6 sm:py-4 border-b border-gray-700 flex items-center justify-between flex-shrink-0">
        <h3 className="text-white font-semibold text-lg">Chat</h3>
        <button
          onClick={onClose}
          className="text-gray-400 hover:text-white transition p-1 rounded-md hover:bg-gray-700"
          aria-label="Close chat"
        >
          <XMarkIcon className="w-6 h-6" />
        </button>
      </div>

      {/* Messages - Scrollable */}
      <div className="flex-1 overflow-y-auto px-4 py-2 sm:px-6 sm:py-4 space-y-3 sm:space-y-4 min-h-0">
        {messages.length === 0 ? (
          <div className="text-center text-gray-500 mt-8">
            <p>No messages yet</p>
            <p className="text-sm mt-2">Start the conversation!</p>
          </div>
        ) : (
          messages.map((message) => {
            const isOwnMessage = message.userId === currentUserId
            return (
              <div
                key={message.id}
                className={`flex flex-col ${isOwnMessage ? 'items-end' : 'items-start'}`}
              >
                <div className="flex items-center space-x-2 mb-1">
                  <span className="text-xs text-gray-400">
                    {isOwnMessage ? 'You' : message.userName}
                  </span>
                  <span className="text-xs text-gray-500">
                    {formatTime(message.timestamp)}
                  </span>
                </div>
                <div
                  className={`max-w-xs sm:max-w-sm px-3 py-2 sm:px-4 sm:py-2 rounded-lg break-words ${
                    isOwnMessage
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-700 text-gray-100'
                  }`}
                >
                  <p className="text-sm">{message.text}</p>
                </div>
              </div>
            )
          })
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input - Mobile Optimized */}
      <div className="px-4 py-3 sm:px-6 sm:py-4 border-t border-gray-700 flex-shrink-0 safe-area-pb">
        <form onSubmit={handleSubmit} className="flex items-end space-x-2">
          <div className="flex-1">
            <textarea
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="Type a message..."
              className="w-full bg-gray-700 text-white px-3 py-2 sm:px-4 sm:py-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none min-h-[40px] max-h-[120px]"
              maxLength={500}
              rows={1}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault()
                  handleSubmit(e)
                }
              }}
            />
            <p className="text-xs text-gray-500 mt-1">
              {inputText.length}/500 characters
            </p>
          </div>
          <button
            type="submit"
            disabled={!inputText.trim()}
            className="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-700 disabled:cursor-not-allowed text-white p-2 sm:p-3 rounded-lg transition touch-manipulation flex-shrink-0"
            aria-label="Send message"
          >
            <PaperAirplaneIcon className="w-4 h-4 sm:w-5 sm:h-5" />
          </button>
        </form>
      </div>
    </div>
  )
}
