import { useState, useRef, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

interface SharedFile {
  id: string
  name: string
  size: number
  type: string
  url: string
  sharedBy: string
  sharedAt: string
  thumbnail?: string
}

interface Props {
  currentUserName: string
  onFileShared?: (file: SharedFile) => void
  remoteFiles?: SharedFile[]
}

const ICON: Record<string, string> = {
  pdf: '📄', doc: '📝', docx: '📝', xls: '📊', xlsx: '📊',
  ppt: '📊', pptx: '📊', zip: '🗜', png: '🖼', jpg: '🖼',
  jpeg: '🖼', gif: '🖼', mp4: '🎥', mp3: '🎵', txt: '📃',
}

function fileIcon(name: string) {
  const ext = name.split('.').pop()?.toLowerCase() || ''
  return ICON[ext] || '📎'
}

function formatSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`
}

export default function FileSharing({ currentUserName, onFileShared, remoteFiles = [] }: Props) {
  const [localFiles, setLocalFiles] = useState<SharedFile[]>([])
  const [isDragging, setIsDragging] = useState(false)
  const [preview, setPreview] = useState<SharedFile | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  const allFiles = [...localFiles, ...remoteFiles].sort((a, b) => b.sharedAt.localeCompare(a.sharedAt))

  const processFiles = (files: FileList) => {
    Array.from(files).forEach(file => {
      const url = URL.createObjectURL(file)
      const shared: SharedFile = {
        id: Date.now().toString() + Math.random(),
        name: file.name,
        size: file.size,
        type: file.type,
        url,
        sharedBy: currentUserName,
        sharedAt: new Date().toISOString(),
        thumbnail: file.type.startsWith('image/') ? url : undefined,
      }
      setLocalFiles(prev => [shared, ...prev])
      onFileShared?.(shared)
    })
  }

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
    processFiles(e.dataTransfer.files)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentUserName])

  const download = (file: SharedFile) => {
    const a = document.createElement('a')
    a.href = file.url
    a.download = file.name
    a.click()
  }

  const remove = (id: string) => setLocalFiles(prev => prev.filter(f => f.id !== id))

  const isImage = (f: SharedFile) => f.type.startsWith('image/')
  const isVideo = (f: SharedFile) => f.type.startsWith('video/')

  return (
    <div className="flex flex-col h-full bg-gray-950">
      {/* Upload zone */}
      <div
        className={`mx-4 mt-4 border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition ${isDragging ? 'border-blue-500 bg-blue-500/10' : 'border-gray-700 hover:border-gray-500 hover:bg-gray-800/30'}`}
        onDragOver={e => { e.preventDefault(); setIsDragging(true) }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={onDrop}
        onClick={() => inputRef.current?.click()}
      >
        <input ref={inputRef} type="file" multiple className="hidden" onChange={e => e.target.files && processFiles(e.target.files)} />
        <div className="text-3xl mb-2">{isDragging ? '📂' : '📁'}</div>
        <p className="text-gray-300 text-sm font-medium">{isDragging ? 'Drop files here' : 'Drop files or click to upload'}</p>
        <p className="text-gray-600 text-xs mt-1">Images, videos, documents, archives</p>
      </div>

      {/* File list */}
      <div className="flex-1 overflow-y-auto p-4 space-y-2">
        {allFiles.length === 0 ? (
          <div className="text-center text-gray-600 text-sm mt-8">
            <p className="text-3xl mb-2">📂</p>
            <p>No files shared yet</p>
          </div>
        ) : (
          <AnimatePresence initial={false}>
            {allFiles.map(file => (
              <motion.div key={file.id} initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: 20 }}
                className="flex items-center gap-3 bg-gray-900 hover:bg-gray-800 rounded-xl p-3 border border-gray-800 group transition">
                {/* Thumbnail or icon */}
                {file.thumbnail ? (
                  <img src={file.thumbnail} alt={file.name} className="w-10 h-10 rounded-lg object-cover flex-shrink-0 cursor-pointer" onClick={() => setPreview(file)} />
                ) : (
                  <div className="w-10 h-10 rounded-lg bg-gray-800 flex items-center justify-center text-xl flex-shrink-0">
                    {fileIcon(file.name)}
                  </div>
                )}

                <div className="flex-1 min-w-0">
                  <p className="text-white text-sm font-medium truncate">{file.name}</p>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="text-gray-500 text-xs">{formatSize(file.size)}</span>
                    <span className="text-gray-700 text-xs">·</span>
                    <span className="text-gray-500 text-xs">{file.sharedBy}</span>
                    <span className="text-gray-700 text-xs">·</span>
                    <span className="text-gray-600 text-xs">{new Date(file.sharedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                  </div>
                </div>

                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition">
                  {(isImage(file) || isVideo(file)) && (
                    <button onClick={() => setPreview(file)} title="Preview" className="p-1.5 rounded-lg bg-gray-700 hover:bg-gray-600 text-gray-300 text-xs transition">👁</button>
                  )}
                  <button onClick={() => download(file)} title="Download" className="p-1.5 rounded-lg bg-gray-700 hover:bg-gray-600 text-gray-300 text-xs transition">⬇</button>
                  {file.sharedBy === currentUserName && (
                    <button onClick={() => remove(file.id)} title="Remove" className="p-1.5 rounded-lg bg-gray-700 hover:bg-red-600/40 text-gray-300 hover:text-red-400 text-xs transition">✕</button>
                  )}
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        )}
      </div>

      {/* Preview modal */}
      <AnimatePresence>
        {preview && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4"
            onClick={() => setPreview(null)}>
            <motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }} exit={{ scale: 0.9 }}
              className="max-w-3xl max-h-[80vh] relative" onClick={e => e.stopPropagation()}>
              {isImage(preview) ? (
                <img src={preview.url} alt={preview.name} className="max-w-full max-h-[75vh] rounded-xl object-contain" />
              ) : isVideo(preview) ? (
                <video src={preview.url} controls className="max-w-full max-h-[75vh] rounded-xl" />
              ) : null}
              <div className="absolute top-2 right-2 flex gap-2">
                <button onClick={() => download(preview)} className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs transition">⬇ Download</button>
                <button onClick={() => setPreview(null)} className="px-3 py-1.5 bg-gray-800 hover:bg-gray-700 text-white rounded-lg text-xs transition">✕</button>
              </div>
              <p className="text-white text-sm text-center mt-2">{preview.name}</p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
