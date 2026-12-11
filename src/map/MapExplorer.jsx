import { Maximize2, MapPin } from 'lucide-react'
import LeafletMap from '../components/LeafletMap'
import LiveBadge from '../components/LiveBadge'
import { useNearby } from '../components/Nearby'
import { BUSINESS_CATEGORIES } from '../osm'
import { STRAY_CONDITIONS, timeAgo } from '../strays'
import FilterChips, { LayerIcon } from './FilterChips'
import { LAYERS } from './layers'
import { useMapFilters, useMapItems } from './MapFilters'
import SelectedCard from './SelectedCard'

const LAYER_OF_KIND = { dog: 'dogs', park: 'parks', stray: 'strays' }
const layerOf = ({ kind, item }) => LAYER_OF_KIND[kind] ?? item.category

function subtitle({ kind, item }) {
  if (kind === 'dog') return item.breed
  if (kind === 'stray') return `${STRAY_CONDITIONS[item.condition] ?? 'Stray'} · ${timeAgo(item.createdAt)}`
  if (kind === 'park') return item.features.length ? item.features.join(' · ') : 'Dog park'
  return item.address ?? BUSINESS_CATEGORIES[item.category]
}

export default function MapExplorer({ onExpand }) {
  const { loading } = useNearby()
  const { filter, feature, selectedId, setSelectedId } = useMapFilters()
  const { dogs, parks, businesses, strays, list } = useMapItems()
  const selected = list.find((e) => e.item.id === selectedId)
  const filterLabel = (feature ? `${feature} parks` : LAYERS.find((l) => l.id === filter)?.label ?? 'places').toLowerCase()

  return (
    <section id="map" className="paw-bg scroll-mt-16 py-16 md:py-20">
      <span id="parks" className="block scroll-mt-16" aria-hidden="true" />
      <span id="services" className="block scroll-mt-16" aria-hidden="true" />
      <div className="mx-auto max-w-6xl px-4 md:px-6">
        <div className="text-center">
          <h2 className="text-4xl font-extrabold md:text-5xl">Your Neighbourhood Map</h2>
          <p className="mt-2 text-lg text-ink/80">Dogs, dog parks, vets, pet shops and more on one map. Pick what you want to see.</p>
        </div>
        <FilterChips className="mt-8" />
        <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_340px]">
          <div className="map-clip relative isolate h-[380px] rounded-3xl border-2 border-ink shadow-md md:h-[520px]">
            <LeafletMap
              variant="embed"
              dogs={dogs}
              parks={parks}
              businesses={businesses}
              strays={strays}
              canReportStray
              selected={selected?.item}
              onSelect={setSelectedId}
            />
            <LiveBadge />
          </div>
          <div className="flex min-w-0 flex-col gap-3">
            {selected ? (
              <SelectedCard entry={selected} onClose={() => setSelectedId(null)} />
            ) : (
              <div className="rounded-3xl border-2 border-dashed border-ink/40 bg-white/60 p-5 text-center">
                <MapPin className="mx-auto text-burgundy" />
                <p className="mt-2 font-semibold">Tap a pin or pick a place below.</p>
              </div>
            )}
            <ul className="max-h-[300px] space-y-2 overflow-y-auto pr-1 md:max-h-[340px]">
              {loading && [0, 1, 2].map((k) => <li key={k} className="h-14 animate-pulse rounded-2xl bg-white/70" />)}
              {!loading && list.length === 0 && (
                <li className="rounded-2xl bg-white/70 p-4 text-center text-sm font-semibold">
                  No {filterLabel} found within 3 km on OpenStreetMap. Try another filter.
                </li>
              )}
              {!loading && list.map((e) => (
                <li key={e.item.id}>
                  <button
                    onClick={() => setSelectedId(e.item.id)}
                    className={`flex w-full items-center gap-3 rounded-2xl border-2 border-ink px-3 py-2 text-left transition ${selectedId === e.item.id ? 'bg-apricot' : 'bg-white hover:bg-apricot/60'}`}
                  >
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-cream"><LayerIcon id={layerOf(e)} /></span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-bold" dir="auto">{e.item.name}</span>
                      <span className="block truncate text-xs text-ink/70" dir="auto">{subtitle(e)}</span>
                    </span>
                    <span className="shrink-0 text-xs font-bold text-ink/70">{e.item.distance}</span>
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
