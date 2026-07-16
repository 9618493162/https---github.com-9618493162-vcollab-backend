import { NetworkQuality } from '../../types'

interface Props {
  quality: NetworkQuality
  showLabel?: boolean
}

const CONFIG: Record<NetworkQuality, { bars: number; color: string; label: string }> = {
  excellent: { bars: 4, color: 'bg-green-400',  label: 'Excellent' },
  good:      { bars: 3, color: 'bg-green-400',  label: 'Good'      },
  fair:      { bars: 2, color: 'bg-yellow-400', label: 'Fair'      },
  poor:      { bars: 1, color: 'bg-red-500',    label: 'Poor'      },
  unknown:   { bars: 0, color: 'bg-gray-500',   label: ''          },
}

export default function NetworkIndicator({ quality, showLabel = false }: Props) {
  const { bars, color, label } = CONFIG[quality]

  if (quality === 'unknown') return null

  return (
    <div className="flex items-end gap-0.5" title={`Connection: ${label}`}>
      {[1, 2, 3, 4].map((bar) => (
        <div
          key={bar}
          className={`w-1 rounded-sm transition-all ${bar <= bars ? color : 'bg-gray-600'}`}
          style={{ height: `${bar * 3 + 3}px` }}
        />
      ))}
      {showLabel && (
        <span className={`ml-1 text-xs font-medium ${color.replace('bg-', 'text-')}`}>
          {label}
        </span>
      )}
    </div>
  )
}
