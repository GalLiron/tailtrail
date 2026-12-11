import { useNearby } from '../components/Nearby'
import DogAvatar from '../components/DogAvatar'
import ParkPin from '../components/ParkPin'
import { Dog } from 'lucide-react'
import { CategoryIcon } from '../components/mapIcons'
import { LAYERS, PARK_FEATURES } from './layers'
import { useLayerCounts, useMapFilters } from './MapFilters'

export function LayerIcon({ id }) {
  if (id === 'dogs') return <DogAvatar look="buddy" className="h-[18px] w-[18px] shrink-0" />
  if (id === 'parks') return <ParkPin className="h-4 w-3 shrink-0" />
  if (id === 'strays') return <span className="grid h-[18px] w-[18px] shrink-0 place-items-center rounded-full border border-ink bg-[#F2B33D]"><Dog size={11} className="text-ink" /></span>
  return <CategoryIcon category={id} size={14} />
}

const chip = (on) =>
  `flex items-center gap-1.5 whitespace-nowrap rounded-full border-2 border-ink px-3.5 py-1.5 text-sm font-bold transition ${on ? 'bg-burgundy text-white' : 'bg-peach hover:bg-apricot'}`

export default function FilterChips({ className = '', center = true }) {
  const { filter, setFilter, feature, setFeature } = useMapFilters()
  const { loading } = useNearby()
  const counts = useLayerCounts()
  return (
    <div className={className}>
      <div className={`flex flex-wrap gap-2 ${center ? 'justify-center' : ''}`} role="group" aria-label="Show on map">
        {[{ id: 'all', label: 'Everything' }, ...LAYERS].map(({ id, label }) => (
          <button key={id} onClick={() => setFilter(id)} aria-pressed={filter === id} className={chip(filter === id)}>
            {id !== 'all' && <span className={filter === id ? 'rounded-full bg-white/90 p-0.5' : ''}><LayerIcon id={id} /></span>}
            {label}
            {!loading && <span className="text-xs opacity-70">{counts[id] ?? 0}</span>}
          </button>
        ))}
      </div>
      {filter === 'parks' && (
        <div className={`mt-2 flex flex-wrap gap-2 ${center ? 'justify-center' : ''}`} role="group" aria-label="Park features">
          {PARK_FEATURES.map((f) => (
            <button
              key={f}
              onClick={() => setFeature(feature === f ? null : f)}
              aria-pressed={feature === f}
              className={`rounded-full border-2 border-ink/60 px-3 py-0.5 text-xs font-bold transition ${feature === f ? 'bg-apricot' : 'bg-white hover:bg-apricot/60'}`}
            >
              {f}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
