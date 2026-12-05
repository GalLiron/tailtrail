import { useEffect } from 'react'
import { X } from 'lucide-react'
import MapView from './MapView'
import DogAvatar from './DogAvatar'
import ParkPin from './ParkPin'
import { dogs, parks } from '../data'

export default function MapModal({ open, onClose }) {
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
              <span>Tap any marker for details</span>
            </div>
          </div>
          <button onClick={onClose} className="rounded-full border-2 border-ink bg-peach p-2 hover:bg-apricot" aria-label="Close map"><X size={18} /></button>
        </div>
        <div className="relative flex-1">
          <MapView variant="full" dogs={dogs} parks={parks} />
        </div>
      </div>
    </div>
  )
}
