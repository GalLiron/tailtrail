import { useState } from 'react'
import { Star } from 'lucide-react'
import { rate, useRating } from '../ratings'

export function Stars({ value, size = 14 }) {
  return (
    <span className="inline-flex items-center gap-0.5" aria-hidden="true">
      {[1, 2, 3, 4, 5].map((n) => {
        const fill = Math.max(0, Math.min(1, value - (n - 1)))
        return (
          <span key={n} className="relative inline-block" style={{ width: size, height: size }}>
            <Star size={size} className="absolute inset-0 text-ink/25" />
            <span className="absolute inset-0 overflow-hidden" style={{ width: `${fill * 100}%` }}>
              <Star size={size} className="fill-amber-400 text-amber-500" />
            </span>
          </span>
        )
      })}
    </span>
  )
}

// Shows the average rating for a park or business and lets the visitor rate it.
export default function StarRating({ placeId, name }) {
  const { avg, count, mine } = useRating(placeId)
  const [hover, setHover] = useState(0)
  const shown = hover || mine

  return (
    <div className="mt-2 rounded-2xl bg-cream px-3 py-2">
      <div className="flex items-center gap-2 text-xs font-bold text-ink/80">
        <Stars value={avg} />
        {count ? (
          <span>{avg.toFixed(1)} <span className="font-semibold text-ink/60">({count} {count === 1 ? 'rating' : 'ratings'})</span></span>
        ) : (
          <span className="font-semibold text-ink/60">No ratings yet</span>
        )}
      </div>
      <div className="mt-1 flex items-center gap-2">
        <span className="text-[10px] font-bold uppercase tracking-wide text-ink/60">{mine ? 'Your rating' : 'Rate it'}</span>
        <div className="flex" role="radiogroup" aria-label={`Rate ${name}`} onMouseLeave={() => setHover(0)}>
          {[1, 2, 3, 4, 5].map((n) => (
            <button
              key={n}
              type="button"
              role="radio"
              aria-checked={mine === n}
              aria-label={`${n} star${n > 1 ? 's' : ''}`}
              title={mine === n ? 'Tap again to clear' : `${n} star${n > 1 ? 's' : ''}`}
              onMouseEnter={() => setHover(n)}
              onClick={() => rate(placeId, n)}
              className="p-0.5 transition-transform hover:scale-110"
            >
              <Star size={18} className={n <= shown ? 'fill-amber-400 text-amber-500' : 'text-ink/30'} />
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
