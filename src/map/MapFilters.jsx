import { createContext, useContext, useMemo, useState } from 'react'
import { useNearby } from '../components/Nearby'
import { useStrays } from '../components/Strays'
import { dogs as dogData } from '../data'
import { distanceKm, formatKm, offset } from '../geo'
import { layerOn } from './layers'

const MapFiltersContext = createContext(null)

// Shared by the map section and the expanded map, so both show the same filter.
export function MapFiltersProvider({ children }) {
  const [filter, setFilterRaw] = useState('all')
  const [feature, setFeature] = useState(null)
  const [selectedId, setSelectedId] = useState(null)
  const setFilter = (f) => { setFilterRaw(f); setFeature(null); setSelectedId(null) }
  return (
    <MapFiltersContext.Provider value={{ filter, setFilter, feature, setFeature, selectedId, setSelectedId }}>
      {children}
    </MapFiltersContext.Provider>
  )
}

export const useMapFilters = () => useContext(MapFiltersContext)

const near = (center) => (x) => {
  const km = distanceKm(center, x)
  return { ...x, km, distance: formatKm(km) }
}
const byDistance = (a, b) => a.km - b.km

// Everything the map can show, with distances, before any filter.
export function useAllMapItems() {
  const { center, parks, businesses } = useNearby()
  const { strays } = useStrays()
  return useMemo(() => {
    const withKm = near(center)
    return {
      dogs: dogData.map((d) => withKm({ ...d, ...offset(center, d.dLat, d.dLng) })),
      parks: parks.map(withKm),
      businesses: businesses.map(withKm),
      strays: strays.map((s) => withKm({ ...s, name: 'Stray sighting' })),
    }
  }, [center, parks, businesses, strays])
}

// What the current filter lets through, plus one list sorted by distance.
export function useMapItems() {
  const all = useAllMapItems()
  const { filter, feature } = useMapFilters()
  return useMemo(() => {
    const dogs = layerOn(filter, 'dogs') ? all.dogs : []
    const parks = layerOn(filter, 'parks')
      ? all.parks.filter((p) => !feature || p.features.includes(feature))
      : []
    const businesses = all.businesses.filter((b) => layerOn(filter, b.category))
    const strays = layerOn(filter, 'strays') ? all.strays : []
    const list = [
      ...dogs.map((item) => ({ kind: 'dog', item })),
      ...parks.map((item) => ({ kind: 'park', item })),
      ...businesses.map((item) => ({ kind: 'business', item })),
      ...strays.map((item) => ({ kind: 'stray', item })),
    ].sort((a, b) => byDistance(a.item, b.item))
    return { dogs, parks, businesses, strays, list }
  }, [all, filter, feature])
}

export function useLayerCounts() {
  const all = useAllMapItems()
  return useMemo(() => {
    const c = {
      all: all.dogs.length + all.parks.length + all.businesses.length + all.strays.length,
      dogs: all.dogs.length, parks: all.parks.length, strays: all.strays.length,
    }
    for (const b of all.businesses) c[b.category] = (c[b.category] ?? 0) + 1
    return c
  }, [all])
}
