import { BUSINESS_CATEGORIES } from '../osm'

// Every kind of marker the map can show. The filter chips are built from this
// list, so a new layer (strays, events…) only needs an entry here plus its
// items in useMapItems() and its markers in LeafletMap.
export const LAYERS = [
  { id: 'dogs', label: 'Dogs' },
  { id: 'parks', label: 'Dog parks' },
  ...Object.entries(BUSINESS_CATEGORIES).map(([id, label]) => ({ id, label })),
  { id: 'strays', label: 'Strays' },
]

export const PARK_FEATURES = ['Grass', 'Fenced', 'Shaded', 'Water Fountain']

// filter is 'all' or one layer id ("only dogs", "only pet shops"…).
export const layerOn = (filter, id) => filter === 'all' || filter === id
