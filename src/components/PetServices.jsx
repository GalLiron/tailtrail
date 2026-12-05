import { useMemo, useState } from 'react'
import { Store } from 'lucide-react'
import LeafletMap from './LeafletMap'
import BusinessCard from './BusinessCard'
import LiveBadge from './LiveBadge'
import { CategoryIcon } from './mapIcons'
import { useNearby } from './Nearby'
import { BUSINESS_CATEGORIES } from '../osm'
import { distanceKm, formatKm } from '../geo'

export default function PetServices() {
  const { businesses, center, loading } = useNearby()
  const [cat, setCat] = useState('all')
  const [selectedId, setSelectedId] = useState(null)

  const visible = useMemo(() => businesses
    .filter((b) => cat === 'all' || b.category === cat)
    .map((b) => ({ ...b, km: distanceKm(center, b) }))
    .sort((a, b) => a.km - b.km)
    .map((b) => ({ ...b, distance: formatKm(b.km) })), [businesses, cat, center])
  const selected = visible.find((b) => b.id === selectedId)
  const count = (c) => businesses.filter((b) => c === 'all' || b.category === c).length

  return (
    <section id="services" className="paw-bg py-16 md:py-20">
      <div className="mx-auto max-w-6xl px-4 md:px-6">
        <div className="text-center">
          <h2 className="text-4xl font-extrabold md:text-5xl">Pet Services Near You</h2>
          <p className="mt-2 text-lg text-ink/80">Vets, pet shops, groomers and boarding in your neighbourhood.</p>
        </div>
        <div className="mt-8 flex flex-wrap justify-center gap-2" role="group" aria-label="Business categories">
          {[['all', 'All'], ...Object.entries(BUSINESS_CATEGORIES)].map(([key, label]) => (
            <button
              key={key}
              onClick={() => { setCat(key); setSelectedId(null) }}
              aria-pressed={cat === key}
              className={`flex items-center gap-1.5 rounded-full border-2 border-ink px-4 py-1.5 text-sm font-bold transition ${cat === key ? 'bg-burgundy text-white' : 'bg-peach hover:bg-apricot'}`}
            >
              {key !== 'all' && <span className={cat === key ? 'brightness-[3]' : ''}><CategoryIcon category={key} size={14} /></span>}
              {label}
              {!loading && <span className="text-xs opacity-70">{count(key)}</span>}
            </button>
          ))}
        </div>
        <div className="mt-8 grid gap-6 lg:grid-cols-[360px_1fr]">
          <div className="order-2 flex min-w-0 flex-col gap-3 lg:order-1">
            {selected && <BusinessCard biz={selected} className="w-full" onClose={() => setSelectedId(null)} />}
            <ul className="max-h-[420px] space-y-2 overflow-y-auto pr-1">
              {loading && [0, 1, 2].map((k) => <li key={k} className="h-14 animate-pulse rounded-2xl bg-white/70" />)}
              {!loading && visible.length === 0 && (
                <li className="rounded-2xl bg-white/70 p-6 text-center text-sm font-semibold">
                  <Store className="mx-auto mb-2 text-burgundy" />
                  No {cat === 'all' ? 'pet services' : BUSINESS_CATEGORIES[cat].toLowerCase()} found within 3 km on OpenStreetMap.
                </li>
              )}
              {!loading && visible.map((b) => (
                <li key={b.id}>
                  <button
                    onClick={() => setSelectedId(b.id)}
                    className={`flex w-full items-center gap-3 rounded-2xl border-2 border-ink px-3 py-2 text-left transition ${selectedId === b.id ? 'bg-apricot' : 'bg-white hover:bg-apricot/60'}`}
                  >
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-cream"><CategoryIcon category={b.category} size={16} /></span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-bold" dir="auto">{b.name}</span>
                      <span className="block truncate text-xs text-ink/70" dir="auto">{b.address ?? BUSINESS_CATEGORIES[b.category]}</span>
                    </span>
                    <span className="shrink-0 text-xs font-bold text-ink/70">{b.distance}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
          <div className="relative isolate order-1 h-[360px] overflow-hidden rounded-3xl border-2 border-ink shadow-md md:h-[500px] lg:order-2">
            <LeafletMap variant="embed" businesses={visible} selected={selected} onSelect={setSelectedId} />
            <LiveBadge />
          </div>
        </div>
      </div>
    </section>
  )
}
