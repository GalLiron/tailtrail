import { useSyncExternalStore } from 'react'

// Ratings store. Today it saves to this browser's localStorage.
// To share ratings between users, swap `backend` for one that talks to a
// hosted database: it only needs load() and save(placeId, stars).
const KEY = 'tailtrail:ratings:v1'

const localBackend = {
  load() {
    try { return JSON.parse(localStorage.getItem(KEY)) ?? {} } catch { return {} }
  },
  save(all) {
    try { localStorage.setItem(KEY, JSON.stringify(all)) } catch { /* storage unavailable */ }
  },
}

const backend = localBackend
// all[placeId] = { sum, count, mine }
let all = backend.load()
const listeners = new Set()

function emit() {
  for (const l of listeners) l()
}

export function rate(placeId, stars) {
  const prev = all[placeId] ?? { sum: 0, count: 0, mine: 0 }
  let { sum, count, mine } = prev
  if (mine) { sum -= mine; count -= 1 }
  const next = stars === mine ? 0 : stars // tapping your own rating again clears it
  if (next) { sum += next; count += 1 }
  all = { ...all, [placeId]: { sum, count, mine: next } }
  backend.save(all)
  emit()
}

// Mock ratings so places don't start empty. Seeded from the place id, so a
// place always gets the same mock numbers on every visit and device.
function hash(str) {
  let h = 2166136261
  for (let i = 0; i < str.length; i++) h = Math.imul(h ^ str.charCodeAt(i), 16777619)
  return h >>> 0
}

function mockRating(placeId) {
  const h = hash(String(placeId))
  const count = 4 + (h % 57) // 4 to 60 ratings
  const avg = 3.4 + ((h >>> 8) % 16) / 10 // 3.4 to 4.9 stars
  return { sum: Math.round(avg * count), count }
}

export function summary(placeId) {
  const r = all[placeId] ?? { sum: 0, count: 0, mine: 0 }
  const mock = mockRating(placeId)
  const sum = mock.sum + r.sum
  const count = mock.count + r.count
  return { avg: sum / count, count, mine: r.mine }
}

function subscribe(l) {
  listeners.add(l)
  const onStorage = (e) => { if (e.key === KEY) { all = backend.load(); l() } }
  window.addEventListener('storage', onStorage)
  return () => { listeners.delete(l); window.removeEventListener('storage', onStorage) }
}

export function useRating(placeId) {
  const r = useSyncExternalStore(subscribe, () => all[placeId])
  void r
  return summary(placeId)
}
