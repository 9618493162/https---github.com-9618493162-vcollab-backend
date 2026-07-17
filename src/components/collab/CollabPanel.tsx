import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import Whiteboard from './Whiteboard'
import Kanban from './Kanban'
import SharedNotes from './SharedNotes'
import CodeEditor from './CodeEditor'
import FileSharing from './FileSharing'

type Tab = 'whiteboard' | 'kanban' | 'notes' | 'code' | 'files'

const TABS: { id: Tab; icon: string; label: string }[] = [
  { id: 'whiteboard', icon: '🎨', label: 'Board' },
  { id: 'kanban',     icon: '📋', label: 'Kanban' },
  { id: 'notes',      icon: '📝', label: 'Notes' },
  { id: 'code',       icon: '💻', label: 'Code' },
  { id: 'files',      icon: '📁', label: 'Files' },
]

interface Props {
  currentUserName: string
  meetingTitle: string
  onClose: () => void
  onSocketEmit?: (event: string, data: any) => void
}

export default function CollabPanel({ currentUserName, meetingTitle, onClose, onSocketEmit }: Props) {
  const [tab, setTab] = useState<Tab>('whiteboard')

  return (
    <div className="flex flex-col h-full bg-gray-900">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-gray-800 bg-gradient-to-r from-blue-900/30 to-purple-900/30 flex-shrink-0">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
            <span className="text-white text-sm">🛠</span>
          </div>
          <div>
            <h2 className="text-white font-semibold text-sm">Collaboration</h2>
            <p className="text-gray-500 text-xs truncate max-w-[160px]">{meetingTitle}</p>
          </div>
        </div>
        <button onClick={onClose} className="text-gray-500 hover:text-white transition p-1 rounded-lg hover:bg-gray-800">
          <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd"/>
          </svg>
        </button>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-gray-800 flex-shrink-0">
        {TABS.map(t => (
          <button key={t.id} onClick={() => setTab(t.id)}
            className={`flex-1 flex flex-col items-center py-2.5 text-xs font-medium transition relative ${tab === t.id ? 'text-white' : 'text-gray-500 hover:text-gray-300'}`}>
            <span className="text-base mb-0.5">{t.icon}</span>
            <span>{t.label}</span>
            {tab === t.id && (
              <motion.div layoutId="collab-tab" className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-500" />
            )}
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="flex-1 min-h-0 overflow-hidden">
        <AnimatePresence mode="wait">
          <motion.div key={tab} initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -12 }}
            transition={{ duration: 0.15 }} className="h-full">
            {tab === 'whiteboard' && (
              <Whiteboard
                onDraw={data => onSocketEmit?.('whiteboard-draw', data)}
              />
            )}
            {tab === 'kanban' && <Kanban />}
            {tab === 'notes' && (
              <SharedNotes
                currentUserName={currentUserName}
                onUpdate={content => onSocketEmit?.('notes-update', { content })}
              />
            )}
            {tab === 'code' && (
              <CodeEditor
                onUpdate={(code, lang) => onSocketEmit?.('code-update', { code, lang })}
              />
            )}
            {tab === 'files' && (
              <FileSharing
                currentUserName={currentUserName}
                onFileShared={file => onSocketEmit?.('file-shared', file)}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  )
}
