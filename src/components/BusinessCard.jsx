import { Clock, Globe, MapPin, Navigation, Phone, X } from 'lucide-react'
import { directionsUrl } from '../geo'
import { BUSINESS_CATEGORIES } from '../osm'
import { CategoryIcon } from './mapIcons'
import StarRating from './StarRating'

export default function BusinessCard({ biz, onClose, className = 'w-64' }) {
  return (
    <div className={`relative rounded-3xl border-2 border-ink bg-white p-4 shadow-md ${className}`}>
      {onClose && (
        <button onClick={onClose} className="absolute right-2 top-2 rounded-full p-1 text-ink/60 hover:bg-cream" aria-label="Close">
          <X size={14} />
        </button>
      )}
      <div className="flex items-start gap-3 pr-5">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full border-2 border-ink bg-apricot">
          <CategoryIcon category={biz.category} size={18} />
        </span>
        <div className="min-w-0">
          <p className="font-heading text-lg font-bold leading-tight text-burgundy" dir="auto">{biz.name}</p>
          <p className="text-xs font-bold text-ink/70">{BUSINESS_CATEGORIES[biz.category]}{biz.distance ? ` · ${biz.distance}` : ''}</p>
        </div>
      </div>
      <ul className="mt-2 space-y-1 text-xs font-semibold text-ink/80">
        {biz.address && <li className="flex items-start gap-1.5"><MapPin size={12} className="mt-0.5 shrink-0" /><span dir="auto">{biz.address}</span></li>}
        {biz.hours && <li className="flex items-start gap-1.5"><Clock size={12} className="mt-0.5 shrink-0" />{biz.hours}</li>}
        {biz.phone && <li className="flex items-start gap-1.5"><Phone size={12} className="mt-0.5 shrink-0" /><a href={`tel:${biz.phone}`} className="underline">{biz.phone}</a></li>}
        {biz.website && <li className="flex items-start gap-1.5"><Globe size={12} className="mt-0.5 shrink-0" /><a href={biz.website} target="_blank" rel="noreferrer" className="truncate underline">{biz.website.replace(/^https?:\/\//, '')}</a></li>}
      </ul>
      <StarRating placeId={biz.id} name={biz.name} />
      <a href={directionsUrl(biz)} target="_blank" rel="noreferrer"
        className="mt-3 inline-flex items-center gap-1 rounded-full border-2 border-ink bg-peach px-3 py-1 text-xs font-bold text-ink hover:bg-apricot">
        <Navigation size={12} /> Directions
      </a>
    </div>
  )
}
