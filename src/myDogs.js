// Your own dogs (name, breed, age, photo or avatar, tags). Saved in this
// browser only (localStorage), like the friends list and chats.
const KEY = 'tailtrail:my-dogs'

export const MAX_NAME = 30
export const MAX_BREED = 40
export const MAX_TAG = 24
export const MAX_TAGS = 8

// Same wording as the tags on the dogs nearby, so profiles read alike.
export const TAG_GROUPS = [
  { label: 'With other dogs', tags: ['Dog-friendly', 'Not dog-friendly', 'Shy with big dogs', 'Needs space'] },
  { label: 'With people', tags: ['People-friendly', 'Shy with strangers'] },
  { label: 'Energy & play', tags: ['Calm', 'High energy', 'Loves fetch', 'Loves water', 'Still in training'] },
]

// Picking one of these drops the other, so a profile never says both.
const OPPOSITES = [['Dog-friendly', 'Not dog-friendly'], ['Calm', 'High energy']]

export function toggleTag(tags, tag) {
  if (tags.includes(tag)) return tags.filter((t) => t !== tag)
  const clash = OPPOSITES.find((pair) => pair.includes(tag))?.find((t) => t !== tag)
  return [...tags.filter((t) => t !== clash), tag].slice(0, MAX_TAGS)
}

export function addCustomTag(tags, raw) {
  const tag = raw.trim().replace(/\s+/g, ' ').slice(0, MAX_TAG)
  if (!tag || tags.some((t) => t.toLowerCase() === tag.toLowerCase())) return tags
  return toggleTag(tags, tag)
}

export function formatAge(n, unit) {
  const num = Number(n)
  if (!num) return ''
  const word = unit === 'months' ? 'month' : 'year'
  return `${num} ${word}${num === 1 ? '' : 's'} old`
}

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY))
    return Array.isArray(saved) ? saved : []
  } catch {
    return []
  }
}

let snapshot = load()
const listeners = new Set()

function set(next) {
  snapshot = next
  listeners.forEach((cb) => cb())
  try {
    localStorage.setItem(KEY, JSON.stringify(next))
    return true
  } catch {
    return false // storage full or unavailable; kept for this visit only
  }
}

if (typeof window !== 'undefined') {
  window.addEventListener('storage', (e) => {
    if (e.key !== KEY) return
    snapshot = load()
    listeners.forEach((cb) => cb())
  })
}

export const subscribeMyDogs = (cb) => { listeners.add(cb); return () => listeners.delete(cb) }
export const getMyDogs = () => snapshot

const clean = (dog) => ({
  name: dog.name.trim().slice(0, MAX_NAME),
  breed: dog.breed.trim().slice(0, MAX_BREED),
  ageNum: dog.ageNum ? Math.max(0, Math.min(30, Number(dog.ageNum))) : '',
  ageUnit: dog.ageUnit === 'months' ? 'months' : 'years',
  look: dog.look,
  photo: dog.photo || null,
  tags: dog.tags.slice(0, MAX_TAGS),
})

export function saveMyDog(dog) {
  if (dog.id) return set(snapshot.map((d) => (d.id === dog.id ? { ...d, ...clean(dog) } : d)))
  const id = `mine-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`
  return set([...snapshot, { id, createdAt: Date.now(), ...clean(dog) }])
}

// Which dog you're out with right now; it becomes your "you are here" marker.
// Missing or deleted means the first dog.
const WALK_KEY = 'tailtrail:walking-with'
let walkingId = (() => { try { return localStorage.getItem(WALK_KEY) } catch { return null } })()
const walkListeners = new Set()

export const subscribeWalking = (cb) => { walkListeners.add(cb); return () => walkListeners.delete(cb) }
export const getWalkingId = () => walkingId
export function setWalkingDog(id) {
  walkingId = id
  walkListeners.forEach((cb) => cb())
  try { localStorage.setItem(WALK_KEY, id) } catch { /* kept for this visit only */ }
}

if (typeof window !== 'undefined') {
  window.addEventListener('storage', (e) => {
    if (e.key !== WALK_KEY) return
    walkingId = e.newValue
    walkListeners.forEach((cb) => cb())
  })
}

export const removeMyDog = (id) => set(snapshot.filter((d) => d.id !== id))

// Shrinks a picked photo to a small square JPEG so it fits in localStorage.
export function photoToDataUrl(file, size = 240) {
  return new Promise((resolve, reject) => {
    if (!file?.type?.startsWith('image/')) { reject(new Error('Please pick an image file.')); return }
    const url = URL.createObjectURL(file)
    const img = new Image()
    img.onload = () => {
      const side = Math.min(img.naturalWidth, img.naturalHeight)
      const canvas = document.createElement('canvas')
      canvas.width = size
      canvas.height = size
      canvas.getContext('2d').drawImage(
        img, (img.naturalWidth - side) / 2, (img.naturalHeight - side) / 2, side, side, 0, 0, size, size,
      )
      URL.revokeObjectURL(url)
      resolve(canvas.toDataURL('image/jpeg', 0.82))
    }
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error("That image couldn't be read.")) }
    img.src = url
  })
}
