import { useState, useRef, useEffect, useCallback } from 'react'
import { motion } from 'framer-motion'

interface Props {
  onUpdate?: (content: string) => void
  remoteContent?: string
  currentUserName: string
}

interface FormatBtn { cmd: string; icon: string; title: string; val?: string }

const FORMAT_BTNS: FormatBtn[] = [
  { cmd: 'bold', icon: 'B', title: 'Bold' },
  { cmd: 'italic', icon: 'I', title: 'Italic' },
  { cmd: 'underline', icon: 'U', title: 'Underline' },
  { cmd: 'strikeThrough', icon: 'S̶', title: 'Strikethrough' },
  { cmd: 'insertUnorderedList', icon: '•', title: 'Bullet list' },
  { cmd: 'insertOrderedList', icon: '1.', title: 'Numbered list' },
  { cmd: 'formatBlock', icon: 'H1', title: 'Heading 1', val: 'h2' },
  { cmd: 'formatBlock', icon: 'H2', title: 'Heading 2', val: 'h3' },
  { cmd: 'formatBlock', icon: 'P', title: 'Paragraph', val: 'p' },
]

const TEMPLATES = [
  { name: '📋 Meeting Notes', content: '<h2>Meeting Notes</h2><p><strong>Date:</strong> ' + new Date().toLocaleDateString() + '</p><h3>Agenda</h3><ul><li></li></ul><h3>Discussion</h3><p></p><h3>Action Items</h3><ul><li></li></ul>' },
  { name: '⚡ Sprint Planning', content: '<h2>Sprint Planning</h2><h3>Sprint Goal</h3><p></p><h3>User Stories</h3><ul><li></li></ul><h3>Blockers</h3><ul><li></li></ul>' },
  { name: '🔄 Retrospective', content: '<h2>Retrospective</h2><h3>✅ What went well</h3><ul><li></li></ul><h3>🔧 What to improve</h3><ul><li></li></ul><h3>💡 Action items</h3><ul><li></li></ul>' },
]

export default function SharedNotes({ onUpdate, remoteContent, currentUserName }: Props) {
  const editorRef = useRef<HTMLDivElement>(null)
  const [wordCount, setWordCount] = useState(0)
  const [lastSaved, setLastSaved] = useState<string | null>(null)
  const [showTemplates, setShowTemplates] = useState(false)
  const saveTimer = useRef<ReturnType<typeof setTimeout>>()

  useEffect(() => {
    if (remoteContent && editorRef.current && editorRef.current.innerHTML !== remoteContent) {
      editorRef.current.innerHTML = remoteContent
      countWords()
    }
  }, [remoteContent])

  const countWords = () => {
    const text = editorRef.current?.innerText || ''
    setWordCount(text.trim().split(/\s+/).filter(Boolean).length)
  }

  const handleInput = useCallback(() => {
    countWords()
    clearTimeout(saveTimer.current)
    saveTimer.current = setTimeout(() => {
      const content = editorRef.current?.innerHTML || ''
      onUpdate?.(content)
      setLastSaved(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }))
    }, 800)
  }, [onUpdate])

  const format = (cmd: string, val?: string) => {
    document.execCommand(cmd, false, val)
    editorRef.current?.focus()
    handleInput()
  }

  const applyTemplate = (content: string) => {
    if (editorRef.current) {
      editorRef.current.innerHTML = content
      onUpdate?.(content)
      countWords()
      setShowTemplates(false)
    }
  }

  const copyAll = () => {
    const text = editorRef.current?.innerText || ''
    navigator.clipboard.writeText(text)
  }

  const clear = () => {
    if (window.confirm('Clear all notes?') && editorRef.current) {
      editorRef.current.innerHTML = '<p></p>'
      onUpdate?.('')
      setWordCount(0)
    }
  }

  return (
    <div className="flex flex-col h-full bg-gray-950">
      {/* Toolbar */}
      <div className="bg-gray-900 border-b border-gray-800 px-3 py-2 space-y-2">
        <div className="flex items-center gap-1 flex-wrap">
          {FORMAT_BTNS.map((btn, i) => (
            <button key={i} onClick={() => format(btn.cmd, btn.val)} title={btn.title}
              className="w-8 h-8 rounded-lg bg-gray-800 hover:bg-gray-700 text-gray-300 hover:text-white text-xs font-medium transition flex items-center justify-center">
              {btn.icon}
            </button>
          ))}
          <div className="flex-1" />
          <button onClick={() => setShowTemplates(v => !v)}
            className="px-3 py-1.5 bg-gray-800 hover:bg-gray-700 text-gray-300 rounded-lg text-xs transition">
            📋 Templates
          </button>
          <button onClick={copyAll} className="px-3 py-1.5 bg-gray-800 hover:bg-gray-700 text-gray-300 rounded-lg text-xs transition">📋 Copy</button>
          <button onClick={clear} className="px-3 py-1.5 bg-gray-800 hover:bg-gray-700 text-gray-300 rounded-lg text-xs transition">🗑</button>
        </div>

        {/* Templates dropdown */}
        {showTemplates && (
          <motion.div initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} className="flex gap-2 flex-wrap">
            {TEMPLATES.map(t => (
              <button key={t.name} onClick={() => applyTemplate(t.content)}
                className="px-3 py-1.5 bg-blue-600/20 hover:bg-blue-600/40 text-blue-300 rounded-lg text-xs border border-blue-600/30 transition">
                {t.name}
              </button>
            ))}
          </motion.div>
        )}
      </div>

      {/* Editor */}
      <div className="flex-1 overflow-y-auto">
        <div
          ref={editorRef}
          contentEditable
          suppressContentEditableWarning
          onInput={handleInput}
          className="min-h-full p-6 text-gray-100 focus:outline-none prose-invert"
          style={{
            fontFamily: 'Inter, sans-serif',
            fontSize: '14px',
            lineHeight: '1.7',
          }}
          data-placeholder="Start typing your notes…"
        />
      </div>

      {/* Footer */}
      <div className="px-4 py-2 border-t border-gray-800 flex items-center justify-between">
        <div className="flex items-center gap-3 text-xs text-gray-500">
          <span>{wordCount} words</span>
          {lastSaved && (
            <span className="flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-green-400" />
              Saved {lastSaved}
            </span>
          )}
        </div>
        <span className="text-xs text-gray-600">Editing as {currentUserName}</span>
      </div>

      <style>{`
        [contenteditable]:empty:before { content: attr(data-placeholder); color: #4b5563; pointer-events: none; }
        [contenteditable] h2 { font-size: 1.25rem; font-weight: 700; color: #f3f4f6; margin: 1rem 0 0.5rem; }
        [contenteditable] h3 { font-size: 1rem; font-weight: 600; color: #e5e7eb; margin: 0.75rem 0 0.25rem; }
        [contenteditable] ul, [contenteditable] ol { padding-left: 1.5rem; margin: 0.5rem 0; }
        [contenteditable] li { margin: 0.25rem 0; }
        [contenteditable] strong { font-weight: 700; }
        [contenteditable] em { font-style: italic; }
        [contenteditable] u { text-decoration: underline; }
      `}</style>
    </div>
  )
}
