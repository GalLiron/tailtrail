import { useMemo, useState } from 'react'
import { Maximize2, MapPin } from 'lucide-react'
import LeafletMap from './LeafletMap'
import ParkCard from './ParkCard'
import LiveBadge from './LiveBadge'
import { useNearby } from './Nearby'
import { distanceKm, formatKm } from '../geo'

const FEATURES = ['Grass', 'Fenced', 'Shaded', 'Water Fountain']

export default function ParkFinder({ onExpand }) {
  const { parks, center, loading } = useNearby()
  const [filter, setFilter] = useState('All')
  const [selectedId, setSelectedId] = useState(null)

  const visible = useMemo(() => parks
    .filter((p) => filter === 'All' || p.features.includes(filter))
    .map((p) => ({ ...p, km: distanceKm(center, p) }))
    .sort((a, b) => a.km - b.km)
    .map((p) => ({ ...p, distance: formatKm(p.km) })), [parks, filter, center])
  const selected = visible.find((p) => p.id === selectedId)

  return (
    <section id="parks" className="paw-bg py-16 md:py-20">
      <div className="mx-auto max-w-6xl px-4 md:px-6">
        <div className="text-center">
          <h2 className="text-4xl font-extrabold md:text-5xl">Dog Park Finder</h2>
          <p className="mt-2 text-lg text-ink/80">Real dog parks around you. Filter by what your pup loves and tap a pin.</p>
        </div>
        <div className="mt-8 flex flex-wrap justify-center gap-2" role="group" aria-label="Park filters">
          {['All', ...FEATURES].map((f) => (
            <button
              key={f}
              onClick={() => { setFilter(f); setSelectedId(null) }}
              aria-pressed={filter === f}
              className={`rounded-full border-2 border-ink px-4 py-1.5 text-sm font-bold transition ${filter === f ? 'bg-burgundy text-white' : 'bg-peach hover:bg-apricot'}`}
            >
              {f}
            </button>
          ))}
        </div>
        <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_320px]">
          <div className="relative isolate h-[360px] overflow-hidden rounded-3xl border-2 border-ink shadow-md md:h-[460px]">
            <LeafletMap variant="embed" parks={visible} selected={selected} onSelect={setSelectedId} />
            <LiveBadge />
          </div>
          <div className="flex min-w-0 flex-col gap-4">
            {selected ? (
              <ParkCard park={selected} className="w-full" onClose={() => setSelectedId(null)} />
            ) : (
              <div className="rounded-3xl border-2 border-dashed border-ink/40 bg-white/60 p-6 text-center">
                <MapPin className="mx-auto text-burgundy" />
                <p className="mt-2 font-semibold">Tap a park pin or pick one below.</p>
              </div>
            )}
            <ul className="max-h-[220px] space-y-2 overflow-y-auto pr-1">
              {!loading && visible.length === 0 && (
                <li className="rounded-2xl bg-white/70 p-4 text-sm font-semibold">
                  No parks tagged “{filter}” nearby on OpenStreetMap. Try another filter.
                </li>
              )}
              {visible.map((p) => (
                <li key={p.id}>
                  <button
                    onClick={() => setSelectedId(p.id)}
                    className={`flex w-full items-center justify-between gap-2 rounded-2xl border-2 border-ink px-4 py-2 text-left text-sm font-bold transition ${selectedId === p.id ? 'bg-apricot' : 'bg-white hover:bg-apricot/60'}`}
                  >
                    <span className="truncate" dir="auto">{p.name}</span>
                    <span className="shrink-0 text-xs text-ink/70">{p.distance}</span>
                  </button>
                </li>
              ))}
            </ul>
            <button onClick={onExpand} className="btn-peach"><Maximize2 size={18} /> Open expanded map</button>
          </div>
        </div>
      </div>
    </section>
  )
}
