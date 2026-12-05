import { Clock, MapPin, Star, X, Dog } from 'lucide-react'

export default function ParkCard({ park, onClose, className = 'w-60' }) {
  return (
    <div className={`relative rounded-3xl border-2 border-ink bg-white p-4 shadow-md ${className}`}>
      {onClose && (
        <button onClick={onClose} className="absolute right-2 top-2 rounded-full p-1 text-ink/60 hover:bg-cream" aria-label="Close">
          <X size={14} />
        </button>
      )}
      <p className="pr-5 font-heading text-lg font-bold leading-tight text-burgundy">{park.name}</p>
      <div className="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-xs font-semibold text-ink/80">
        <span className="flex items-center gap-1"><MapPin size={12} />{park.distance}</span>
        <span className="flex items-center gap-1"><Clock size={12} />{park.hours}</span>
        <span className="flex items-center gap-1"><Star size={12} className="fill-amber-400 text-amber-400" />{park.rating}</span>
      </div>
      <p className="mt-2 flex items-center gap-1 text-xs font-bold"><Dog size={14} />{park.dogsNow} dogs here now</p>
      <div className="mt-2 flex flex-wrap gap-1">
        {park.features.map((f) => (
          <span key={f} className="rounded-full bg-apricot px-2 py-0.5 text-[10px] font-bold">{f}</span>
        ))}
      </div>
    </div>
  )
}
