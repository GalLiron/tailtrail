import { useState } from 'react'
import { Maximize2, MapPin } from 'lucide-react'
import MapView from './MapView'
import ParkCard from './ParkCard'
import { parkFeatures, parks } from '../data'

export default function ParkFinder({ onExpand }) {
  const [filter, setFilter] = useState('All')
  const [selectedId, setSelectedId] = useState(null)
  const visible = filter === 'All' ? parks : parks.filter((p) => p.features.includes(filter))
  const selected = visible.find((p) => p.id === selectedId)

  const pick = (f) => {
    setFilter(f)
    setSelectedId(null)
  }

  return (
    <section id="parks" className="paw-bg py-16 md:py-20">
      <div className="mx-auto max-w-6xl px-4 md:px-6">
        <div className="text-center">
          <h2 className="text-4xl font-extrabold md:text-5xl">Dog Park Finder</h2>
          <p className="mt-2 text-lg text-ink/80">Filter by what your pup loves and tap a pin for the details.</p>
        </div>
        <div className="mt-8 flex flex-wrap justify-center gap-2" role="group" aria-label="Park filters">
          {['All', ...parkFeatures].map((f) => (
            <button
              key={f}
              onClick={() => pick(f)}
              aria-pressed={filter === f}
              className={`rounded-full border-2 border-ink px-4 py-1.5 text-sm font-bold transition ${filter === f ? 'bg-burgundy text-white' : 'bg-peach hover:bg-apricot'}`}
            >
              {f}
            </button>
          ))}
        </div>
        <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_300px]">
          <div className="relative h-[340px] overflow-hidden rounded-3xl border-2 border-ink shadow-md md:h-[420px]">
            <MapView variant="mini" parks={visible} onParkSelect={setSelectedId} selectedParkId={selectedId} />
            <span className="absolute left-3 top-3 z-20 rounded-full border-2 border-ink bg-white px-3 py-1 text-xs font-bold">
              {visible.length} park{visible.length === 1 ? '' : 's'} found
            </span>
          </div>
          <div className="flex flex-col gap-4">
            {selected ? (
              <ParkCard park={selected} className="w-full" onClose={() => setSelectedId(null)} />
            ) : (
              <div className="rounded-3xl border-2 border-dashed border-ink/40 bg-white/60 p-6 text-center">
                <MapPin className="mx-auto text-burgundy" />
                <p className="mt-2 font-semibold">Tap a park pin on the map to see its details.</p>
              </div>
            )}
            <ul className="space-y-2">
              {visible.map((p) => (
                <li key={p.id}>
                  <button
                    onClick={() => setSelectedId(p.id)}
                    className={`flex w-full items-center justify-between rounded-2xl border-2 border-ink px-4 py-2 text-left text-sm font-bold transition ${selectedId === p.id ? 'bg-apricot' : 'bg-white hover:bg-apricot/60'}`}
                  >
                    {p.name}<span className="text-xs text-ink/70">{p.distance}</span>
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
