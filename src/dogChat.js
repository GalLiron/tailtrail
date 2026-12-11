// Direct chats with other dog owners, including play date invites. Kept in
// this browser only (localStorage) for now, with mock replies from the other
// owner so the flow can be tried end to end. Swap send/notify for a hosted
// service to make it real.

export const MAX_TEXT = 500
export const MAX_PLACE = 80

const KEY = 'tailtrail:dog-chats'
const newId = () => crypto.randomUUID?.() ?? String(Math.random()).slice(2)

/* ---------- Dates ---------- */

const pad = (n) => String(n).padStart(2, '0')
export const isoDate = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
const daysFromNow = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return isoDate(d) }

// "2026-12-12" + "17:30" -> local Date
export const playDateAt = ({ date, time }) => new Date(`${date}T${time || '00:00'}`)

export function formatPlayDate(pd) {
  const at = playDateAt(pd)
  const today = new Date()
  const tomorrow = new Date(); tomorrow.setDate(today.getDate() + 1)
  const day = isoDate(at) === isoDate(today) ? 'Today'
    : isoDate(at) === isoDate(tomorrow) ? 'Tomorrow'
    : at.toLocaleDateString([], { weekday: 'short', day: 'numeric', month: 'short' })
  return `${day} at ${at.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`
}

/* ---------- Mock owners ---------- */

// Opening messages so each chat looks lived-in, and how each owner answers.
const OWNERS = {
  buddy: {
    opening: [
      { text: 'Hi! Saw you connected with Buddy 🐶 He never says no to a game of fetch.' },
      { playDate: { date: daysFromNow(1), time: '17:30', place: 'The big field at the dog park', note: "We'll bring the tennis balls!" } },
    ],
    replies: ['Sounds great!', "Ha, Buddy's tail is already wagging 😄", 'Sure, just tell me when works for you.', 'He loves meeting new friends 🐾'],
    accept: () => ({ ok: true, text: 'Deal! Buddy will be thrilled 🎾' }),
  },
  daisy: {
    opening: [
      { text: 'Hello! Daisy is a little shy with big dogs, but she loves calm walks and sniffing around 🌸' },
    ],
    replies: ['Aww, thank you!', 'Daisy does best when it is not too crowded.', 'A short walk together could be a nice start.', '😊'],
    accept: () => ({ ok: true, text: "Lovely, we'll be there! Daisy might hide behind me at first 🙈" }),
  },
  rocky: {
    opening: [
      { text: 'Hey. Heads up, Rocky does best one-on-one in a quiet spot. Early mornings or late evenings work for us.' },
    ],
    replies: ['Thanks for understanding.', 'Rocky is a sweetheart once he knows you.', 'Quiet times are best for him.', '👍'],
    // Rocky needs a quiet park: only before 9:00 or from 20:00.
    accept: ({ time }) => {
      const h = Number(time.split(':')[0])
      return h < 9 || h >= 20
        ? { ok: true, text: "Perfect, that's a quiet time. See you then!" }
        : { ok: false, text: 'That time is too busy for Rocky. Could we do before 9 in the morning or after 8 in the evening?' }
    },
  },
}
const DEFAULT_OWNER = {
  opening: [{ text: 'Hi there! 🐾' }],
  replies: ['Sounds good!', '😊'],
  accept: () => ({ ok: true, text: 'See you there!' }),
}
const ownerOf = (dogId) => OWNERS[dogId] ?? DEFAULT_OWNER

function seed(dogId) {
  const start = Date.now() - 2 * 3600e3
  return ownerOf(dogId).opening.map((m, i) => ({
    id: `seed-${dogId}-${i}`,
    from: 'them',
    createdAt: start + i * 60e3,
    ...(m.playDate ? { kind: 'playdate', playDate: { ...m.playDate, status: 'pending' }, text: '' } : { kind: 'text', text: m.text }),
  }))
}

/* ---------- Store ---------- */

function load() {
  try { return JSON.parse(localStorage.getItem(KEY)) ?? {} } catch { return {} }
}

let chats = load()
const typing = new Set()
let snapshot = { chats, typing: new Set() }
const listeners = new Set()
const replyCount = {}

function notify() {
  snapshot = { chats, typing: new Set(typing) }
  listeners.forEach((cb) => cb())
}

function save() {
  try { localStorage.setItem(KEY, JSON.stringify(chats)) } catch { /* storage unavailable */ }
  notify()
}

if (typeof window !== 'undefined') {
  window.addEventListener('storage', (e) => {
    if (e.key !== KEY) return
    chats = load()
    notify()
  })
}

export const subscribeDogChats = (cb) => { listeners.add(cb); return () => listeners.delete(cb) }
export const getDogChats = () => snapshot

// A dog's conversation. Seeded messages stay the same until something is written.
const seeds = new Map()
export function messagesFor(chatsState, dogId) {
  if (chatsState[dogId]) return chatsState[dogId]
  if (!seeds.has(dogId)) seeds.set(dogId, seed(dogId))
  return seeds.get(dogId)
}

function write(dogId, update) {
  chats = { ...chats, [dogId]: update(messagesFor(chats, dogId)) }
  save()
}

function add(dogId, msg) {
  write(dogId, (msgs) => [...msgs, { id: newId(), createdAt: Date.now(), ...msg }])
}

function setStatus(dogId, msgId, status) {
  write(dogId, (msgs) => msgs.map((m) => (m.id === msgId ? { ...m, playDate: { ...m.playDate, status } } : m)))
}

// The other owner "types" for a moment, then answers.
function replyLater(dogId, fn, delay = 1400 + Math.random() * 1200) {
  typing.add(dogId)
  notify()
  setTimeout(() => {
    typing.delete(dogId)
    fn()
  }, delay)
}

/* ---------- Public API ---------- */

export function sendText(dogId, text) {
  const t = text.trim().slice(0, MAX_TEXT)
  if (!t) return
  add(dogId, { from: 'me', kind: 'text', text: t })
  const { replies } = ownerOf(dogId)
  const n = replyCount[dogId] = (replyCount[dogId] ?? 0) + 1
  replyLater(dogId, () => add(dogId, { from: 'them', kind: 'text', text: replies[(n - 1) % replies.length] }))
}

export function sendPlayDate(dogId, { date, time, place, note = '' }) {
  if (!date || !time || !place.trim()) return
  const playDate = { date, time, place: place.trim().slice(0, MAX_PLACE), note: note.trim().slice(0, MAX_TEXT), status: 'pending' }
  const id = newId()
  write(dogId, (msgs) => [...msgs, { id, createdAt: Date.now(), from: 'me', kind: 'playdate', text: '', playDate }])
  replyLater(dogId, () => {
    const current = messagesFor(chats, dogId).find((m) => m.id === id)
    if (current?.playDate.status !== 'pending') return // cancelled meanwhile
    const { ok, text } = ownerOf(dogId).accept(playDate)
    setStatus(dogId, id, ok ? 'accepted' : 'declined')
    add(dogId, { from: 'them', kind: 'text', text })
  }, 2200)
}

// Accept or decline an invite from the other owner, or cancel your own.
export function answerPlayDate(dogId, msgId, status) {
  setStatus(dogId, msgId, status)
  const text = {
    accepted: 'Great, see you then! 🐾',
    declined: 'No worries, maybe another time 🐾',
    cancelled: 'No problem, let me know when works better.',
  }[status]
  if (text) replyLater(dogId, () => add(dogId, { from: 'them', kind: 'text', text }))
}

// Accepted play dates that haven't finished yet (up to an hour after the start).
export function upcomingPlayDates(chatsState, dogIds) {
  const now = Date.now()
  return dogIds
    .flatMap((dogId) => messagesFor(chatsState, dogId)
      .filter((m) => m.kind === 'playdate' && m.playDate.status === 'accepted')
      .map((m) => ({ dogId, msgId: m.id, ...m.playDate, at: playDateAt(m.playDate).getTime() })))
    .filter((p) => p.at > now - 3600e3)
    .sort((a, b) => a.at - b.at)
}

// A calendar file (.ics) for an accepted play date.
export function playDateIcs({ date, time, place, note }, dogName) {
  const start = playDateAt({ date, time })
  const end = new Date(start.getTime() + 3600e3)
  const stamp = (d) => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '')
  const esc = (s) => String(s).replace(/[\;,]/g, (c) => `\\${c}`).replace(/\n/g, '\\n')
  return [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//TailTrail//Play dates//EN',
    'BEGIN:VEVENT',
    `UID:${newId()}@tailtrail`,
    `DTSTAMP:${stamp(new Date())}`,
    `DTSTART:${stamp(start)}`,
    `DTEND:${stamp(end)}`,
    `SUMMARY:${esc(`Play date with ${dogName}`)}`,
    `LOCATION:${esc(place)}`,
    note ? `DESCRIPTION:${esc(note)}` : null,
    'END:VEVENT', 'END:VCALENDAR',
  ].filter(Boolean).join('\r\n')
}
