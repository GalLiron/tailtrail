import { offset } from './geo'

// Public, keyless Overpass servers, tried in order. Private.coffee and VK Maps
// welcome apps with no rate limit; the main overpass-api.de instance discourages
// website traffic, so it is only the last resort. kumi.systems was retired.
// See https://wiki.openstreetmap.org/wiki/Overpass_API#Public_Overpass_API_instances
const SERVERS = [
  'https://overpass.private.coffee/api/interpreter',
  'https://maps.vk.com/osm/tools/overpass/api/interpreter',
  'https://overpass-api.de/api/interpreter',
]
const RADIUS_M = 3000
const CACHE_HOURS = 24

export const BUSINESS_CATEGORIES = {
  vet: 'Vets',
  petshop: 'Pet shops',
  grooming: 'Groomers',
  boarding: 'Boarding',
}

function query({ lat, lng }) {
  const a = `(around:${RADIUS_M},${lat},${lng})`
  return `[out:json][timeout:25];(
    nwr["leisure"="dog_park"]${a};
    nwr["amenity"="veterinary"]${a};
    nwr["shop"="pet"]${a};
    nwr["shop"="pet_grooming"]${a};
    nwr["amenity"="animal_boarding"]${a};
  );out center tags;`
}

function categoryOf(t) {
  if (t.amenity === 'veterinary') return 'vet'
  if (t.shop === 'pet') return 'petshop'
  if (t.shop === 'pet_grooming') return 'grooming'
  if (t.amenity === 'animal_boarding') return 'boarding'
  return null
}

function parkFeatures(t) {
  const f = []
  if (t.surface === 'grass' || t.landuse === 'grass') f.push('Grass')
  if (t.barrier === 'fence' || t.fenced === 'yes' || t.fence_type) f.push('Fenced')
  if (t.shade === 'yes' || t.covered === 'yes') f.push('Shaded')
  if (t.drinking_water === 'yes' || t.amenity === 'drinking_water') f.push('Water Fountain')
  return f
}

function parse(elements) {
  const parks = []
  const businesses = []
  for (const e of elements) {
    const t = e.tags ?? {}
    const lat = e.lat ?? e.center?.lat
    const lng = e.lon ?? e.center?.lon
    if (lat == null || lng == null) continue
    const name = t['name:en'] || t.name
    const id = `${e.type}/${e.id}`
    if (t.leisure === 'dog_park') {
      parks.push({ id, name: name || 'Dog park', lat, lng, features: parkFeatures(t), hours: t.opening_hours })
      continue
    }
    const category = categoryOf(t)
    if (!category || !name) continue
    const street = t['addr:street'] ? `${t['addr:street']} ${t['addr:housenumber'] ?? ''}`.trim() : null
    businesses.push({
      id, category, name, lat, lng,
      address: [street, t['addr:city']].filter(Boolean).join(', ') || null,
      phone: t.phone || t['contact:phone'] || null,
      hours: t.opening_hours || null,
      website: t.website || t['contact:website'] || null,
    })
  }
  return { parks, businesses }
}

async function fetchFrom(url, body, ms) {
  const ctrl = new AbortController()
  const timer = setTimeout(() => ctrl.abort(), ms)
  try {
    const res = await fetch(url, { method: 'POST', body: new URLSearchParams({ data: body }), signal: ctrl.signal })
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    const json = await res.json()
    if (!Array.isArray(json.elements)) throw new Error('bad response')
    return json.elements
  } finally {
    clearTimeout(timer)
  }
}

const cacheKey = ({ lat, lng }) => `tailtrail:osm:${lat.toFixed(2)},${lng.toFixed(2)}`

function readCache(center) {
  try {
    const hit = JSON.parse(localStorage.getItem(cacheKey(center)))
    if (hit && Date.now() - hit.at < CACHE_HOURS * 3600e3) return hit.data
  } catch { /* storage unavailable */ }
  return null
}

function writeCache(center, data) {
  try { localStorage.setItem(cacheKey(center), JSON.stringify({ at: Date.now(), data })) } catch { /* storage unavailable */ }
}

export function sampleNearby(center) {
  return {
    live: false,
    parks: [
      { id: 's-p1', name: 'Riverside Bark Park', ...offset(center, 0.006, 0.004), features: ['Grass', 'Water Fountain', 'Shaded'] },
      { id: 's-p2', name: 'Oak Hollow Dog Run', ...offset(center, -0.007, -0.006), features: ['Fenced', 'Shaded'] },
      { id: 's-p3', name: 'Sunny Meadow Park', ...offset(center, 0.011, -0.009), features: ['Grass', 'Fenced', 'Water Fountain'] },
      { id: 's-p4', name: 'Pinecrest Paw Field', ...offset(center, -0.012, 0.01), features: ['Grass'] },
    ],
    businesses: [
      { id: 's-b1', category: 'vet', name: 'Happy Paws Vet Clinic', ...offset(center, 0.004, -0.003), address: '12 Sample St', phone: '555-0101', hours: 'Mo-Fr 08:00-19:00' },
      { id: 's-b2', category: 'vet', name: '24/7 Animal Hospital', ...offset(center, -0.01, 0.004), address: '88 Example Ave', phone: '555-0144', hours: '24/7' },
      { id: 's-b3', category: 'petshop', name: 'The Bone Shop', ...offset(center, 0.002, 0.007), address: '5 Market Sq', phone: '555-0122', hours: 'Mo-Sa 09:00-20:00' },
      { id: 's-b4', category: 'petshop', name: 'Tails & Treats', ...offset(center, -0.005, -0.009), address: '41 Garden Rd', hours: 'Su-Th 10:00-19:00' },
      { id: 's-b5', category: 'grooming', name: 'Suds & Snouts Grooming', ...offset(center, 0.008, 0.009), address: '19 Bubble Ln', phone: '555-0177' },
      { id: 's-b6', category: 'boarding', name: 'Cozy Kennel Stay', ...offset(center, -0.013, -0.002), address: '3 Meadow Way', phone: '555-0190' },
    ],
  }
}

export async function fetchNearby(center) {
  const cached = readCache(center)
  if (cached) return { ...cached, live: true }
  const body = query(center)
  for (const url of SERVERS) {
    try {
      const data = parse(await fetchFrom(url, body, 15000))
      writeCache(center, data)
      return { ...data, live: true }
    } catch (e) {
      console.warn(`[TailTrail] Live place search failed on ${new URL(url).host}: ${e?.message ?? e}`)
    }
  }
  return sampleNearby(center)
}
