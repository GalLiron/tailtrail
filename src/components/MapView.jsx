import { useState } from 'react'
import { Maximize2 } from 'lucide-react'
import MapBackground from './MapBackground'
import DogAvatar from './DogAvatar'
import ParkPin from './ParkPin'
import DogCard from './DogCard'
import ParkCard from './ParkCard'
import { useDogStatus } from './DogStatus'

const SIZES = {
  phone: { bg: [400, 600], dog: 'h-11 w-11', pin: 'h-9 w-7', posKey: 'pos', clamp: [32, 68] },
  full: { bg: [900, 560], dog: 'h-14 w-14 md:h-16 md:w-16', pin: 'h-12 w-9', posKey: 'fullPos', clamp: [18, 82] },
  mini: { bg: [800, 480], dog: 'h-12 w-12', pin: 'h-11 w-8', posKey: 'fullPos', clamp: [20, 80] },
}

export default function MapView({ variant = 'phone', dogs = [], parks = [], onExpand, onParkSelect, selectedParkId }) {
  const [selected, setSelected] = useState(null)
  const { status } = useDogStatus()
  const cfg = SIZES[variant]
  const [w, h] = cfg.bg

  const item = selected && (selected.type === 'dog'
    ? dogs.find((d) => d.id === selected.id)
    : parks.find((p) => p.id === selected.id))
  const pos = item?.[cfg.posKey]
  const below = pos && pos.y < 40
  const left = pos && Math.min(cfg.clamp[1], Math.max(cfg.clamp[0], pos.x))

  return (
    <div className="absolute inset-0 overflow-hidden" onClick={() => setSelected(null)}>
      <MapBackground width={w} height={h} />

      {parks.map((p) => {
        const isSel = selectedParkId === p.id || (selected?.type === 'park' && selected.id === p.id)
        return (
          <button
            key={p.id}
            onClick={(e) => {
              e.stopPropagation()
              if (onParkSelect) onParkSelect(p.id)
              else setSelected({ type: 'park', id: p.id })
            }}
            className={`absolute -translate-x-1/2 -translate-y-full transition hover:scale-110 focus:outline-none focus-visible:scale-110 ${isSel ? 'z-20 scale-125' : 'z-10'}`}
            style={{ left: `${p[cfg.posKey].x}%`, top: `${p[cfg.posKey].y}%` }}
            aria-label={`Open ${p.name}`}
          >
            <ParkPin className={`${cfg.pin} drop-shadow`} />
          </button>
        )
      })}

      {dogs.map((d) => {
        const s = status[d.id]
        const ring = s === 'connected' ? 'ring-emerald-500' : s === 'avoided' ? 'ring-burgundy' : 'ring-white'
        return (
          <button
            key={d.id}
            onClick={(e) => { e.stopPropagation(); setSelected({ type: 'dog', id: d.id }) }}
            className={`absolute z-10 -translate-x-1/2 -translate-y-1/2 rounded-full shadow-md ring-4 ${ring} transition hover:scale-110 focus:outline-none focus-visible:scale-110 ${s === 'avoided' ? 'opacity-60 grayscale' : ''}`}
            style={{ left: `${d[cfg.posKey].x}%`, top: `${d[cfg.posKey].y}%` }}
            aria-label={`Open ${d.name}'s profile`}
          >
            <DogAvatar look={d.look} bg="#FFFFFF" className={cfg.dog} title={d.name} />
          </button>
        )
      })}

      {item && (
        <div
          className={`absolute z-30 animate-fade ${variant === 'phone' ? 'inset-x-2 flex justify-center' : ''}`}
          style={{
            left: variant === 'phone' ? undefined : `${left}%`,
            top: `${pos.y}%`,
            transform: variant === 'phone'
              ? (below ? 'translateY(30px)' : 'translateY(calc(-100% - 30px))')
              : (below ? 'translate(-50%, 34px)' : 'translate(-50%, calc(-100% - 34px))'),
          }}
          onClick={(e) => e.stopPropagation()}
        >
          {selected.type === 'dog'
            ? <DogCard dog={item} compact={variant === 'phone'} onClose={() => setSelected(null)} />
            : <ParkCard park={item} className={variant === 'phone' ? 'w-full max-w-[240px]' : 'w-64'} onClose={() => setSelected(null)} />}
        </div>
      )}

      {onExpand && (
        <button
          onClick={(e) => { e.stopPropagation(); onExpand() }}
          className="absolute bottom-3 right-3 z-20 flex items-center gap-1 rounded-full border-2 border-ink bg-peach px-3 py-1.5 text-xs font-bold shadow-md hover:bg-apricot"
        >
          <Maximize2 size={14} /> Expand Map
        </button>
      )}
    </div>
  )
}
