import { useRef, useEffect, useState, useCallback } from 'react'

type Tool = 'pen' | 'eraser' | 'line' | 'rect' | 'circle' | 'text'

interface DrawEvent {
  tool: Tool
  color: string
  size: number
  points: { x: number; y: number }[]
  text?: string
}

interface Props {
  onDraw?: (event: DrawEvent) => void
  remoteDrawEvents?: DrawEvent[]
}

const COLORS = ['#ffffff', '#ef4444', '#f97316', '#eab308', '#22c55e', '#3b82f6', '#8b5cf6', '#ec4899', '#000000']
const SIZES = [2, 4, 8, 16, 24]

export default function Whiteboard({ onDraw, remoteDrawEvents = [] }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const overlayRef = useRef<HTMLCanvasElement>(null)
  const [tool, setTool] = useState<Tool>('pen')
  const [color, setColor] = useState('#ffffff')
  const [size, setSize] = useState(4)
  const [isDrawing, setIsDrawing] = useState(false)
  const [startPos, setStartPos] = useState({ x: 0, y: 0 })
  const [currentPoints, setCurrentPoints] = useState<{ x: number; y: number }[]>([])
  const historyRef = useRef<ImageData[]>([])

  const getCtx = () => canvasRef.current?.getContext('2d')
  const getOverlay = () => overlayRef.current?.getContext('2d')

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    canvas.width = canvas.offsetWidth
    canvas.height = canvas.offsetHeight
    const ctx = canvas.getContext('2d')!
    ctx.fillStyle = '#1e1e2e'
    ctx.fillRect(0, 0, canvas.width, canvas.height)

    const overlay = overlayRef.current!
    overlay.width = canvas.offsetWidth
    overlay.height = canvas.offsetHeight
  }, [])

  // Apply remote draw events
  useEffect(() => {
    if (!remoteDrawEvents.length) return
    const last = remoteDrawEvents[remoteDrawEvents.length - 1]
    applyDraw(getCtx()!, last)
  }, [remoteDrawEvents])

  const applyDraw = (ctx: CanvasRenderingContext2D, event: DrawEvent) => {
    ctx.save()
    ctx.strokeStyle = event.tool === 'eraser' ? '#1e1e2e' : event.color
    ctx.fillStyle = event.color
    ctx.lineWidth = event.size
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'

    if (event.tool === 'pen' || event.tool === 'eraser') {
      ctx.beginPath()
      event.points.forEach((p, i) => i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y))
      ctx.stroke()
    } else if (event.tool === 'line' && event.points.length >= 2) {
      ctx.beginPath()
      ctx.moveTo(event.points[0].x, event.points[0].y)
      ctx.lineTo(event.points[event.points.length - 1].x, event.points[event.points.length - 1].y)
      ctx.stroke()
    } else if (event.tool === 'rect' && event.points.length >= 2) {
      const p0 = event.points[0], p1 = event.points[event.points.length - 1]
      ctx.strokeRect(p0.x, p0.y, p1.x - p0.x, p1.y - p0.y)
    } else if (event.tool === 'circle' && event.points.length >= 2) {
      const p0 = event.points[0], p1 = event.points[event.points.length - 1]
      const rx = Math.abs(p1.x - p0.x) / 2, ry = Math.abs(p1.y - p0.y) / 2
      ctx.beginPath()
      ctx.ellipse(p0.x + (p1.x - p0.x) / 2, p0.y + (p1.y - p0.y) / 2, rx, ry, 0, 0, Math.PI * 2)
      ctx.stroke()
    } else if (event.tool === 'text' && event.text && event.points.length) {
      ctx.font = `${event.size * 4}px Inter, sans-serif`
      ctx.fillText(event.text, event.points[0].x, event.points[0].y)
    }
    ctx.restore()
  }

  const getPos = (e: React.MouseEvent | React.TouchEvent) => {
    const canvas = canvasRef.current!
    const rect = canvas.getBoundingClientRect()
    const src = 'touches' in e ? e.touches[0] : e
    return { x: src.clientX - rect.left, y: src.clientY - rect.top }
  }

  const onPointerDown = (e: React.MouseEvent | React.TouchEvent) => {
    e.preventDefault()
    const pos = getPos(e)
    setIsDrawing(true)
    setStartPos(pos)
    setCurrentPoints([pos])
    // Save snapshot for undo
    const ctx = getCtx()!
    historyRef.current.push(ctx.getImageData(0, 0, canvasRef.current!.width, canvasRef.current!.height))
    if (historyRef.current.length > 30) historyRef.current.shift()

    if (tool === 'text') {
      const text = prompt('Enter text:')
      if (text) {
        const event: DrawEvent = { tool, color, size, points: [pos], text }
        applyDraw(ctx, event)
        onDraw?.(event)
      }
      setIsDrawing(false)
    }
  }

  const onPointerMove = useCallback((e: React.MouseEvent | React.TouchEvent) => {
    e.preventDefault()
    if (!isDrawing) return
    const pos = getPos(e)
    const points = [...currentPoints, pos]
    setCurrentPoints(points)

    if (tool === 'pen' || tool === 'eraser') {
      const ctx = getCtx()!
      ctx.save()
      ctx.strokeStyle = tool === 'eraser' ? '#1e1e2e' : color
      ctx.lineWidth = size
      ctx.lineCap = 'round'
      ctx.lineJoin = 'round'
      ctx.beginPath()
      if (currentPoints.length > 0) {
        ctx.moveTo(currentPoints[currentPoints.length - 1].x, currentPoints[currentPoints.length - 1].y)
      }
      ctx.lineTo(pos.x, pos.y)
      ctx.stroke()
      ctx.restore()
    } else {
      // Preview on overlay canvas
      const ov = getOverlay()!
      ov.clearRect(0, 0, overlayRef.current!.width, overlayRef.current!.height)
      applyDraw(ov, { tool, color, size, points: [startPos, pos] })
    }
  }, [isDrawing, tool, color, size, currentPoints, startPos])

  const onPointerUp = useCallback((e: React.MouseEvent | React.TouchEvent) => {
    e.preventDefault()
    if (!isDrawing) return
    setIsDrawing(false)
    const pos = getPos(e)
    const points = tool === 'pen' || tool === 'eraser' ? currentPoints : [startPos, pos]
    const event: DrawEvent = { tool, color, size, points }
    if (tool !== 'pen' && tool !== 'eraser') {
      applyDraw(getCtx()!, event)
      getOverlay()!.clearRect(0, 0, overlayRef.current!.width, overlayRef.current!.height)
    }
    onDraw?.(event)
    setCurrentPoints([])
  }, [isDrawing, tool, color, size, currentPoints, startPos])

  const undo = () => {
    if (!historyRef.current.length) return
    const ctx = getCtx()!
    ctx.putImageData(historyRef.current.pop()!, 0, 0)
  }

  const clear = () => {
    const ctx = getCtx()!
    ctx.fillStyle = '#1e1e2e'
    ctx.fillRect(0, 0, canvasRef.current!.width, canvasRef.current!.height)
    historyRef.current = []
  }

  const download = () => {
    const a = document.createElement('a')
    a.href = canvasRef.current!.toDataURL('image/png')
    a.download = 'whiteboard.png'
    a.click()
  }

  const TOOLS: { id: Tool; icon: string; label: string }[] = [
    { id: 'pen', icon: '✏️', label: 'Pen' },
    { id: 'eraser', icon: '🧹', label: 'Eraser' },
    { id: 'line', icon: '📏', label: 'Line' },
    { id: 'rect', icon: '⬜', label: 'Rectangle' },
    { id: 'circle', icon: '⭕', label: 'Circle' },
    { id: 'text', icon: 'T', label: 'Text' },
  ]

  return (
    <div className="flex flex-col h-full bg-gray-950">
      {/* Toolbar */}
      <div className="flex items-center gap-2 px-3 py-2 bg-gray-900 border-b border-gray-800 flex-wrap">
        {/* Tools */}
        <div className="flex gap-1">
          {TOOLS.map(t => (
            <button key={t.id} onClick={() => setTool(t.id)} title={t.label}
              className={`w-8 h-8 rounded-lg text-sm flex items-center justify-center transition ${tool === t.id ? 'bg-blue-600 text-white' : 'bg-gray-800 text-gray-300 hover:bg-gray-700'}`}>
              {t.icon}
            </button>
          ))}
        </div>

        <div className="w-px h-6 bg-gray-700" />

        {/* Colors */}
        <div className="flex gap-1">
          {COLORS.map(c => (
            <button key={c} onClick={() => setColor(c)}
              className={`w-6 h-6 rounded-full border-2 transition ${color === c ? 'border-white scale-110' : 'border-transparent'}`}
              style={{ backgroundColor: c }} />
          ))}
        </div>

        <div className="w-px h-6 bg-gray-700" />

        {/* Brush size */}
        <div className="flex gap-1 items-center">
          {SIZES.map(s => (
            <button key={s} onClick={() => setSize(s)}
              className={`rounded-full flex items-center justify-center transition ${size === s ? 'bg-blue-600' : 'bg-gray-700 hover:bg-gray-600'}`}
              style={{ width: Math.max(s + 8, 16), height: Math.max(s + 8, 16) }} />
          ))}
        </div>

        <div className="flex-1" />

        {/* Actions */}
        <button onClick={undo} className="px-3 py-1.5 bg-gray-800 hover:bg-gray-700 text-gray-300 rounded-lg text-xs transition">↩ Undo</button>
        <button onClick={clear} className="px-3 py-1.5 bg-gray-800 hover:bg-gray-700 text-gray-300 rounded-lg text-xs transition">🗑 Clear</button>
        <button onClick={download} className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs transition">⬇ Save</button>
      </div>

      {/* Canvas */}
      <div className="flex-1 relative overflow-hidden">
        <canvas ref={canvasRef} className="absolute inset-0 w-full h-full"
          onMouseDown={onPointerDown} onMouseMove={onPointerMove} onMouseUp={onPointerUp}
          onTouchStart={onPointerDown} onTouchMove={onPointerMove} onTouchEnd={onPointerUp}
          style={{ cursor: tool === 'eraser' ? 'cell' : tool === 'text' ? 'text' : 'crosshair', touchAction: 'none' }} />
        <canvas ref={overlayRef} className="absolute inset-0 w-full h-full pointer-events-none" />
      </div>
    </div>
  )
}
