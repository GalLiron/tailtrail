// Park chat storage. Messages are kept in this browser only (localStorage) for
// now; swap localSubscribe/localPost for a hosted service to share them.

export const MAX_TEXT = 280
export const MAX_NAME = 30
const KEEP_HOURS = 24
const LIMIT = 50

import { seedMessages } from './chatSeed'

// OSM ids look like "node/123"; keep storage keys simple.
const docId = (parkId) => String(parkId).replace(/[^\w-]/g, '_')

const since = () => Date.now() - KEEP_HOURS * 3600e3

/* ---------- This browser only ---------- */

const localKey = (parkId) => `tailtrail:chat:${docId(parkId)}`
const listeners = new Map()

function localRead(parkId) {
  try {
    const stored = JSON.parse(localStorage.getItem(localKey(parkId))) ?? []
    return [...seedMessages(parkId), ...stored]
      .filter((m) => m.createdAt >= since())
      .sort((a, b) => a.createdAt - b.createdAt)
      .slice(-LIMIT)
  } catch { return seedMessages(parkId) }
}

function localNotify(parkId) {
  const msgs = localRead(parkId)
  listeners.get(docId(parkId))?.forEach((cb) => cb(msgs))
}

if (typeof window !== 'undefined') {
  window.addEventListener('storage', (e) => {
    if (!e.key?.startsWith('tailtrail:chat:')) return
    const id = e.key.slice('tailtrail:chat:'.length)
    const msgs = localRead(id)
    listeners.get(id)?.forEach((cb) => cb(msgs))
  })
}

function localSubscribe(parkId, cb) {
  const id = docId(parkId)
  if (!listeners.has(id)) listeners.set(id, new Set())
  listeners.get(id).add(cb)
  cb(localRead(parkId))
  return () => listeners.get(id).delete(cb)
}

async function localPost(parkId, msg) {
  const msgs = [...localRead(parkId).filter((m) => !String(m.id).startsWith('seed-')), { ...msg, id: crypto.randomUUID?.() ?? String(Math.random()), createdAt: Date.now() }]
  try { localStorage.setItem(localKey(parkId), JSON.stringify(msgs)) } catch { /* storage unavailable */ }
  localNotify(parkId)
}

/* ---------- Public API ---------- */

export function subscribeParkChat(parkId, cb) {
  return localSubscribe(parkId, cb)
}

export function postParkMessage(parkId, { name, text, kind = 'note', etaMin = null }) {
  const msg = {
    name: name.trim().slice(0, MAX_NAME) || 'Dog owner',
    text: text.trim().slice(0, MAX_TEXT),
    kind,
    etaMin,
  }
  if (!msg.text) return Promise.resolve()
  return localPost(parkId, msg)
}
