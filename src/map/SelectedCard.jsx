import BusinessCard from '../components/BusinessCard'
import DogCard from '../components/DogCard'
import ParkCard from '../components/ParkCard'
import StrayCard from '../components/StrayCard'

// The side-panel card for whatever is selected on the map.
export default function SelectedCard({ entry: { kind, item }, onClose }) {
  if (kind === 'dog') return <DogCard dog={{ ...item, distance: `${item.distance} away` }} onClose={onClose} />
  if (kind === 'stray') return <StrayCard stray={item} className="w-full" onClose={onClose} />
  if (kind === 'park') return <ParkCard park={item} className="w-full" onClose={onClose} />
  return <BusinessCard biz={item} className="w-full" onClose={onClose} />
}
