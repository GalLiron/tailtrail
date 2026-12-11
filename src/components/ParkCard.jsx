import { Clock, MapPin, Navigation, X } from 'lucide-react'
import { directionsUrl } from '../geo'
import { ParkChatButton } from './ParkChat'
import StarRating from './StarRating'

export default function ParkCard({ park, onClose, className = 'w-60' }) {
  return (
    <div className={`relative rounded-3xl border-2 border-ink bg-white p-4 shadow-md ${className}`}>
      {onClose && (
        <button onClick={onClose} className="absolute right-2 top-2 rounded-full p-1 text-ink/60 hover:bg-cream" aria-label="Close">
          <X size={14} />
        </button>
      )}
      <p className="pr-5 font-heading text-lg font-bold leading-tight text-burgundy" dir="auto">{park.name}</p>
      <div className="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-xs font-semibold text-ink/80">
        {park.distance && <span className="flex items-center gap-1"><MapPin size={12} />{park.distance}</span>}
        {park.hours && <span className="flex items-center gap-1"><Clock size={12} />{park.hours}</span>}
      </div>
      {park.features.length ? (
        <div className="mt-2 flex flex-wrap gap-1">
          {park.features.map((f) => (
            <span key={f} className="rounded-full bg-apricot px-2 py-0.5 text-[10px] font-bold">{f}</span>
          ))}
        </div>
      ) : (
        <p className="mt-2 text-xs text-ink/60">No amenities listed on OpenStreetMap yet.</p>
      )}
      <StarRating placeId={park.id} name={park.name} />
      <div className="mt-3 flex flex-wrap gap-2">
        <a href={directionsUrl(park)} target="_blank" rel="noreferrer"
          className="inline-flex items-center gap-1 rounded-full border-2 border-ink bg-peach px-3 py-1 text-xs font-bold text-ink hover:bg-apricot">
          <Navigation size={12} /> Directions
        </a>
        <ParkChatButton park={park} />
      </div>
    </div>
  )
}
