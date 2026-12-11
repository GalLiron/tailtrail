import { Dog, Navigation, Trash2, X } from 'lucide-react'
import { directionsUrl } from '../geo'
import { STRAY_CONDITIONS, timeAgo } from '../strays'
import { useStrays } from './Strays'

export default function StrayCard({ stray, onClose, className = 'w-64' }) {
  const { isMine, removeStray } = useStrays()
  const urgent = stray.condition === 'hurt' || stray.condition === 'puppies'
  return (
    <div className={`relative rounded-3xl border-2 border-ink bg-white p-4 shadow-md ${className}`}>
      {onClose && (
        <button onClick={onClose} className="absolute right-2 top-2 rounded-full p-1 text-ink/60 hover:bg-cream" aria-label="Close">
          <X size={14} />
        </button>
      )}
      <div className="flex items-start gap-3 pr-5">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full border-2 border-ink bg-[#F2B33D]">
          <Dog size={18} className="text-ink" />
        </span>
        <div className="min-w-0">
          <div className="font-heading text-lg font-bold leading-tight text-burgundy">Stray spotted</div>
          <div className="text-xs font-bold text-ink/70">{timeAgo(stray.createdAt)}{stray.distance ? ` · ${stray.distance}` : ''}</div>
        </div>
      </div>
      <span className={`mt-2 inline-block rounded-full px-2 py-0.5 text-xs font-bold ${urgent ? 'bg-burgundy text-white' : 'bg-apricot text-ink'}`}>
        {STRAY_CONDITIONS[stray.condition] ?? 'Unknown'}
      </span>
      {stray.note && <div className="mt-2 whitespace-pre-line text-sm text-ink/90" dir="auto">{stray.note}</div>}
      <div className="mt-3 flex flex-wrap gap-2">
        <a href={directionsUrl(stray)} target="_blank" rel="noreferrer"
          className="inline-flex items-center gap-1 rounded-full border-2 border-ink bg-peach px-3 py-1 text-xs font-bold !text-ink hover:bg-apricot">
          <Navigation size={12} /> Directions
        </a>
        {isMine(stray) && (
          <button onClick={() => { removeStray(stray.id); onClose?.() }}
            className="inline-flex items-center gap-1 rounded-full border-2 border-ink bg-white px-3 py-1 text-xs font-bold text-ink hover:bg-cream">
            <Trash2 size={12} /> Remove
          </button>
        )}
      </div>
    </div>
  )
}
