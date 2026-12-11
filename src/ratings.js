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

export function summary(placeId) {
  const r = all[placeId]
  if (!r || !r.count) return { avg: 0, count: 0, mine: r?.mine ?? 0 }
  return { avg: r.sum / r.count, count: r.count, mine: r.mine }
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
