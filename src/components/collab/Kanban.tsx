import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

interface Card { id: string; title: string; desc: string; priority: 'high' | 'medium' | 'low'; assignee: string }
interface Column { id: string; title: string; color: string; cards: Card[] }

const PRIORITY_COLOR = { high: 'border-red-500/50 bg-red-500/10', medium: 'border-yellow-500/50 bg-yellow-500/10', low: 'border-green-500/50 bg-green-500/10' }
const PRIORITY_DOT = { high: 'bg-red-500', medium: 'bg-yellow-500', low: 'bg-green-500' }

const initCols: Column[] = [
  { id: 'todo', title: '📋 To Do', color: 'border-gray-600', cards: [
    { id: '1', title: 'Design wireframes', desc: 'Create mockups for new dashboard', priority: 'high', assignee: 'Sarah' },
    { id: '2', title: 'Write unit tests', desc: 'Cover auth module', priority: 'medium', assignee: '' },
  ]},
  { id: 'inprog', title: '🔄 In Progress', color: 'border-blue-600', cards: [
    { id: '3', title: 'Fix login bug', desc: 'CORS issue on production', priority: 'high', assignee: 'Mike' },
  ]},
  { id: 'review', title: '👀 Review', color: 'border-yellow-600', cards: [] },
  { id: 'done', title: '✅ Done', color: 'border-green-600', cards: [
    { id: '4', title: 'Setup CI/CD', desc: 'GitHub Actions pipeline', priority: 'low', assignee: 'John' },
  ]},
]

export default function Kanban() {
  const [columns, setColumns] = useState<Column[]>(initCols)
  const [dragCard, setDragCard] = useState<{ card: Card; fromCol: string } | null>(null)
  const [dragOver, setDragOver] = useState<string | null>(null)
  const [addingTo, setAddingTo] = useState<string | null>(null)
  const [newCard, setNewCard] = useState({ title: '', desc: '', priority: 'medium' as Card['priority'], assignee: '' })
  const [editCard, setEditCard] = useState<Card | null>(null)

  const moveCard = (toColId: string) => {
    if (!dragCard) return
    setColumns(cols => cols.map(col => {
      if (col.id === dragCard.fromCol) return { ...col, cards: col.cards.filter(c => c.id !== dragCard.card.id) }
      if (col.id === toColId) return { ...col, cards: [...col.cards, dragCard.card] }
      return col
    }))
    setDragCard(null)
    setDragOver(null)
  }

  const addCard = (colId: string) => {
    if (!newCard.title.trim()) return
    const card: Card = { id: Date.now().toString(), ...newCard }
    setColumns(cols => cols.map(col => col.id === colId ? { ...col, cards: [...col.cards, card] } : col))
    setNewCard({ title: '', desc: '', priority: 'medium', assignee: '' })
    setAddingTo(null)
  }

  const deleteCard = (colId: string, cardId: string) => {
    setColumns(cols => cols.map(col => col.id === colId ? { ...col, cards: col.cards.filter(c => c.id !== cardId) } : col))
  }

  const saveEdit = () => {
    if (!editCard) return
    setColumns(cols => cols.map(col => ({ ...col, cards: col.cards.map(c => c.id === editCard.id ? editCard : c) })))
    setEditCard(null)
  }

  return (
    <div className="flex flex-col h-full bg-gray-950">
      <div className="px-4 py-3 border-b border-gray-800 flex items-center justify-between">
        <h3 className="text-white font-semibold text-sm">Kanban Board</h3>
        <span className="text-gray-500 text-xs">{columns.reduce((s, c) => s + c.cards.length, 0)} cards</span>
      </div>

      <div className="flex-1 overflow-x-auto p-4">
        <div className="flex gap-4 h-full min-w-max">
          {columns.map(col => (
            <div key={col.id} className={`flex flex-col w-64 rounded-xl border-t-2 ${col.color} bg-gray-900 flex-shrink-0`}
              onDragOver={e => { e.preventDefault(); setDragOver(col.id) }}
              onDrop={() => moveCard(col.id)}
              onDragLeave={() => setDragOver(null)}
              style={{ boxShadow: dragOver === col.id ? '0 0 0 2px #3b82f6' : undefined }}>
              {/* Column header */}
              <div className="px-3 pt-3 pb-2 flex items-center justify-between">
                <span className="text-white text-sm font-medium">{col.title}</span>
                <span className="w-5 h-5 rounded-full bg-gray-800 text-gray-400 text-xs flex items-center justify-center">{col.cards.length}</span>
              </div>

              {/* Cards */}
              <div className="flex-1 overflow-y-auto px-3 space-y-2 pb-2">
                <AnimatePresence>
                  {col.cards.map(card => (
                    <motion.div key={card.id} layout initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.9 }}
                      draggable onDragStart={() => setDragCard({ card, fromCol: col.id })}
                      className={`p-3 rounded-xl border cursor-grab active:cursor-grabbing group ${PRIORITY_COLOR[card.priority]}`}>
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <div className={`w-2 h-2 rounded-full flex-shrink-0 ${PRIORITY_DOT[card.priority]}`} />
                          <p className="text-white text-xs font-medium truncate">{card.title}</p>
                        </div>
                        <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition flex-shrink-0">
                          <button onClick={() => setEditCard(card)} className="text-gray-400 hover:text-white text-xs">✏️</button>
                          <button onClick={() => deleteCard(col.id, card.id)} className="text-gray-400 hover:text-red-400 text-xs">✕</button>
                        </div>
                      </div>
                      {card.desc && <p className="text-gray-400 text-xs mt-1 line-clamp-2">{card.desc}</p>}
                      {card.assignee && (
                        <div className="flex items-center gap-1 mt-2">
                          <div className="w-4 h-4 rounded-full bg-blue-600 flex items-center justify-center">
                            <span className="text-white text-[8px] font-bold">{card.assignee[0]}</span>
                          </div>
                          <span className="text-gray-500 text-xs">{card.assignee}</span>
                        </div>
                      )}
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>

              {/* Add card */}
              {addingTo === col.id ? (
                <div className="px-3 pb-3 space-y-2">
                  <input autoFocus value={newCard.title} onChange={e => setNewCard(p => ({ ...p, title: e.target.value }))}
                    placeholder="Card title" className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-xs focus:outline-none focus:border-blue-500" />
                  <input value={newCard.desc} onChange={e => setNewCard(p => ({ ...p, desc: e.target.value }))}
                    placeholder="Description (optional)" className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-xs focus:outline-none focus:border-blue-500" />
                  <div className="flex gap-2">
                    <select value={newCard.priority} onChange={e => setNewCard(p => ({ ...p, priority: e.target.value as Card['priority'] }))}
                      className="flex-1 bg-gray-800 border border-gray-700 rounded-lg px-2 py-1.5 text-white text-xs focus:outline-none">
                      <option value="high">🔴 High</option>
                      <option value="medium">🟡 Medium</option>
                      <option value="low">🟢 Low</option>
                    </select>
                    <input value={newCard.assignee} onChange={e => setNewCard(p => ({ ...p, assignee: e.target.value }))}
                      placeholder="@assignee" className="flex-1 bg-gray-800 border border-gray-700 rounded-lg px-2 py-1.5 text-white text-xs focus:outline-none" />
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => addCard(col.id)} className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-1.5 rounded-lg text-xs transition">Add</button>
                    <button onClick={() => setAddingTo(null)} className="flex-1 bg-gray-700 hover:bg-gray-600 text-white py-1.5 rounded-lg text-xs transition">Cancel</button>
                  </div>
                </div>
              ) : (
                <button onClick={() => setAddingTo(col.id)} className="mx-3 mb-3 py-2 rounded-lg border border-dashed border-gray-700 text-gray-500 hover:text-gray-300 hover:border-gray-500 text-xs transition">
                  + Add card
                </button>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Edit modal */}
      <AnimatePresence>
        {editCard && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
            <motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }} exit={{ scale: 0.9 }} className="bg-gray-900 border border-gray-700 rounded-2xl p-6 w-full max-w-sm space-y-3">
              <h3 className="text-white font-semibold">Edit Card</h3>
              <input value={editCard.title} onChange={e => setEditCard(p => p ? { ...p, title: e.target.value } : p)}
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-blue-500" />
              <textarea value={editCard.desc} onChange={e => setEditCard(p => p ? { ...p, desc: e.target.value } : p)}
                rows={3} className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-blue-500 resize-none" />
              <div className="flex gap-2">
                <select value={editCard.priority} onChange={e => setEditCard(p => p ? { ...p, priority: e.target.value as Card['priority'] } : p)}
                  className="flex-1 bg-gray-800 border border-gray-700 rounded-lg px-2 py-2 text-white text-sm focus:outline-none">
                  <option value="high">🔴 High</option><option value="medium">🟡 Medium</option><option value="low">🟢 Low</option>
                </select>
                <input value={editCard.assignee} onChange={e => setEditCard(p => p ? { ...p, assignee: e.target.value } : p)}
                  placeholder="@assignee" className="flex-1 bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none" />
              </div>
              <div className="flex gap-2 pt-1">
                <button onClick={saveEdit} className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-2 rounded-lg text-sm transition">Save</button>
                <button onClick={() => setEditCard(null)} className="flex-1 bg-gray-700 hover:bg-gray-600 text-white py-2 rounded-lg text-sm transition">Cancel</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
