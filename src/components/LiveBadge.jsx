import { Loader2 } from 'lucide-react'
import { useNearby } from './Nearby'

export default function LiveBadge() {
  const { loading, live, center } = useNearby()
  const text = loading
    ? 'Searching nearby…'
    : live
      ? `Live from OpenStreetMap · near ${center.label}`
      : 'Sample places · live search is busy, try again later'
  return (
    <span className="absolute left-1/2 top-3 z-[500] flex -translate-x-1/2 items-center gap-1 whitespace-nowrap rounded-full border-2 border-ink bg-white px-3 py-1 text-[11px] font-bold shadow-md max-sm:top-auto max-sm:bottom-6">
      {loading && <Loader2 size={12} className="animate-spin" />}
      {text}
    </span>
  )
}
