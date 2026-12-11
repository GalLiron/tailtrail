import { ArrowLeft, Heart, MessageSquare, Navigation, Search, User, Map } from 'lucide-react'
import LeafletMap from './LeafletMap'
import DogAvatar from './DogAvatar'
import { useAllMapItems, useMapFilters } from '../map/MapFilters'

// A preview of the app. The live, filterable map is the one in the map section.
export default function PhoneMockup() {
  const { dogs, parks } = useAllMapItems()
  const { setFilter } = useMapFilters()
  const openMap = () => {
    setFilter('dogs')
    document.getElementById('map')?.scrollIntoView({ behavior: 'smooth' })
  }
  return (
    <div className="rounded-[2.5rem] bg-[#F1F4F4] p-3 shadow-xl">
      <div className="map-clip relative mx-auto w-[260px] rounded-[2rem] border-[6px] border-[#3A3D45] bg-[#3A3D45] sm:w-[290px]">
        <div className="absolute left-1/2 top-0 z-30 h-5 w-28 -translate-x-1/2 rounded-b-2xl bg-[#2A2C33]" />
        <div className="relative z-20 bg-[#4A4D55] px-3 pb-3 pt-6 text-white">
          <div className="flex items-center gap-2">
            <ArrowLeft size={16} />
            <div className="flex flex-1 items-center gap-2 rounded-full bg-[#6B6E76] px-3 py-1.5 text-xs text-white/70">
              <Search size={12} /> Search dogs or parks
            </div>
            <span className="grid h-6 w-6 place-items-center rounded-full bg-[#6B6E76]"><User size={13} /></span>
          </div>
        </div>
        <div className="map-clip relative isolate h-[400px] sm:h-[440px]">
          <div className="pointer-events-none absolute inset-0" aria-hidden="true">
            <LeafletMap variant="phone" dogs={dogs} parks={parks} />
          </div>
          <button
            onClick={openMap}
            className="absolute inset-0 z-[600] flex items-end justify-center pb-5"
            aria-label="Open the live map with dogs nearby"
          >
            <span className="flex items-center gap-1 rounded-full border-2 border-ink bg-peach px-3 py-1.5 text-xs font-bold shadow-md hover:bg-apricot">
              <Map size={14} /> See dogs on the live map
            </span>
          </button>
        </div>
        <div className="flex items-center justify-around bg-[#4A4D55] px-2 py-2.5 text-[#B9BCC4]">
          <span className="rounded-lg bg-white p-0.5"><DogAvatar look="buddy" bg="#fff" className="h-6 w-6" /></span>
          <Navigation size={20} className="fill-current" />
          <Heart size={20} className="fill-current" />
          <MessageSquare size={20} className="fill-current" />
          <User size={20} className="fill-current" />
        </div>
      </div>
    </div>
  )
}
