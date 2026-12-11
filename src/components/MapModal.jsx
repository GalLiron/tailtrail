import { useEffect } from 'react'
import { Dog, X } from 'lucide-react'
import LeafletMap from './LeafletMap'
import DogAvatar from './DogAvatar'
import ParkPin from './ParkPin'
import { useNearby } from './Nearby'
import { useStrays } from './Strays'
import { CategoryIcon } from './mapIcons'

export default function MapModal({ open, onClose }) {
  const { parks, businesses, live } = useNearby()
  const { strays } = useStrays()
  useEffect(() => {
    if (!open) return
    const onKey = (e) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [open, onClose])

  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/70 p-0 animate-fade md:p-8" onClick={onClose} role="dialog" aria-modal="true" aria-label="Expanded map">
      <div className="flex h-full w-full max-w-6xl flex-col overflow-hidden bg-cream md:h-[85vh] md:rounded-3xl md:border-2 md:border-ink" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between gap-3 border-b-2 border-ink/10 px-4 py-3">
          <div>
            <h3 className="text-2xl font-extrabold text-burgundy">Your neighbourhood</h3>
            <div className="flex flex-wrap items-center gap-x-4 text-xs font-semibold text-ink/70">
              <span className="flex items-center gap-1"><DogAvatar look="buddy" className="h-4 w-4" /> Dogs nearby</span>
              <span className="flex items-center gap-1"><ParkPin className="h-4 w-3" /> Dog parks</span>
              <span className="flex items-center gap-1"><CategoryIcon category="vet" size={12} /> Pet services</span>
              <span className="flex items-center gap-1"><span className="grid h-4 w-4 place-items-center rounded-full border border-ink bg-[#F2B33D]"><Dog size={10} /></span> Stray sightings</span>
              <span>Tap any marker for details{live ? '' : ' · sample places (live search unavailable)'}</span>
            </div>
          </div>
          <button onClick={onClose} className="rounded-full border-2 border-ink bg-peach p-2 hover:bg-apricot" aria-label="Close map"><X size={18} /></button>
        </div>
        <div className="relative flex-1">
          <LeafletMap variant="full" showDogs parks={parks} businesses={businesses} strays={strays} canReportStray />
        </div>
      </div>
    </div>
  )
}
