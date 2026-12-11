// Stray sightings storage.
// Today this keeps sightings in the visitor's browser (localStorage). The store
// exposes list/add/remove so a shared backend can replace it without touching the UI.

const KEY = 'tailtrail.strays.v1'
const ME_KEY = 'tailtrail.reporterId'
export const STRAY_TTL_MS = 7 * 24 * 60 * 60 * 1000 // sightings fade after a week

export const STRAY_CONDITIONS = {
  ok: 'Looks OK',
  hurt: 'Hurt or sick',
  puppies: 'Puppies',
  scared: 'Scared or aggressive',
}

export const STRAY_RADII = [
  { m: 50, label: 'Exact spot' },
  { m: 150, label: 'Around here' },
  { m: 300, label: 'Wider area' },
]

export function reporterId() {
  try {
    let id = localStorage.getItem(ME_KEY)
    if (!id) {
      id = crypto.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`
      localStorage.setItem(ME_KEY, id)
    }
    return id
  } catch {
    return 'anonymous'
  }
}

function read() {
  try {
    const all = JSON.parse(localStorage.getItem(KEY) ?? '[]')
    return Array.isArray(all) ? all : []
  } catch {
    return []
  }
}

function write(list) {
  try { localStorage.setItem(KEY, JSON.stringify(list)) } catch { /* storage full or blocked */ }
}

const fresh = (s) => Date.now() - s.createdAt < STRAY_TTL_MS

export const localStrayStore = {
  async list() {
    const all = read()
    const kept = all.filter(fresh)
    if (kept.length !== all.length) write(kept)
    return kept
  },
  async add({ lat, lng, radius, condition, note }) {
    const sighting = {
      id: crypto.randomUUID?.() ?? `s-${Date.now()}`,
      lat, lng, radius, condition,
      note: note.trim().slice(0, 280),
      createdAt: Date.now(),
      reporter: reporterId(),
    }
    write([...read(), sighting])
    return sighting
  },
  async remove(id) {
    write(read().filter((s) => s.id !== id))
  },
}

export function timeAgo(ts) {
  const min = Math.round((Date.now() - ts) / 60000)
  if (min < 1) return 'just now'
  if (min < 60) return `${min} min ago`
  const h = Math.round(min / 60)
  if (h < 24) return `${h} h ago`
  const d = Math.round(h / 24)
  return `${d} day${d === 1 ? '' : 's'} ago`
}
