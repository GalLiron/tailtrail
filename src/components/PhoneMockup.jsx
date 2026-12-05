import { ArrowLeft, Heart, MessageSquare, Navigation, Search, User } from 'lucide-react'
import LeafletMap from './LeafletMap'
import DogAvatar from './DogAvatar'
import { useNearby } from './Nearby'

export default function PhoneMockup({ onExpand }) {
  const { parks } = useNearby()
  return (
    <div className="rounded-[2.5rem] border-[10px] border-[#1B1F2A] bg-[#F1F4F4] p-3 shadow-xl">
      <div className="relative mx-auto w-[260px] overflow-hidden rounded-[2rem] border-[6px] border-[#3A3D45] bg-[#3A3D45] sm:w-[290px]">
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
        <div className="relative isolate h-[400px] sm:h-[440px]">
          <LeafletMap variant="phone" showDogs parks={parks} onExpand={onExpand} />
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
