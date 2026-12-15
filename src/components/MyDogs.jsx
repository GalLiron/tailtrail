import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { Camera, Check, Dog, Footprints, Pencil, Plus, Trash2, X } from 'lucide-react'
import DogAvatar, { AVATAR_LOOKS } from './DogAvatar'
import {
  MAX_BREED, MAX_NAME, MAX_TAG, MAX_TAGS, TAG_GROUPS, addCustomTag, formatAge, getMyDogs,
  getWalkingId, photoToDataUrl, removeMyDog, saveMyDog, setWalkingDog, subscribeMyDogs,
  subscribeWalking, toggleTag,
} from '../myDogs'

export const useMyDogs = () => useSyncExternalStore(subscribeMyDogs, getMyDogs)

// The dog you're out with: the one you picked, else your first dog.
export function useWalkingDog() {
  const dogs = useMyDogs()
  const id = useSyncExternalStore(subscribeWalking, getWalkingId)
  return dogs.find((d) => d.id === id) ?? dogs[0]
}

// Your dog's picture: the uploaded photo, or the drawn avatar you picked.
export function MyDogPicture({ dog, className = '' }) {
  if (dog.photo) {
    return <img src={dog.photo} alt={dog.name || 'Your dog'} className={`rounded-full object-cover ${className}`} />
  }
  return <DogAvatar look={dog.look} bg="#F8D7A9" title={dog.name || 'Your dog'} className={`rounded-full ${className}`} />
}

const PRESET_TAGS = TAG_GROUPS.flatMap((g) => g.tags)
const EMPTY = { name: '', breed: '', ageNum: '', ageUnit: 'years', look: 'buddy', photo: null, tags: [] }

function Chip({ on, onClick, children, label }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={on}
      aria-label={label}
      className={`rounded-full border-2 border-ink px-2.5 py-0.5 text-xs font-bold transition ${on ? 'bg-burgundy text-white' : 'bg-white hover:bg-apricot'}`}
    >
      {children}
    </button>
  )
}

function MyDogForm({ initial, onClose }) {
  const [dog, setDog] = useState(() => ({ ...EMPTY, ...initial }))
  const [custom, setCustom] = useState('')
  const [error, setError] = useState('')
  const [confirmDelete, setConfirmDelete] = useState(false)
  const fileRef = useRef(null)
  const nameRef = useRef(null)
  const editing = Boolean(initial?.id)
  const set = (patch) => setDog((d) => ({ ...d, ...patch }))
  const customTags = dog.tags.filter((t) => !PRESET_TAGS.includes(t))
  const full = dog.tags.length >= MAX_TAGS

  useEffect(() => {
    nameRef.current?.focus()
    const onKey = (e) => { if (e.key === 'Escape') { e.stopPropagation(); onClose() } }
    window.addEventListener('keydown', onKey, true)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { window.removeEventListener('keydown', onKey, true); document.body.style.overflow = prev }
  }, [onClose])

  const pickPhoto = async (e) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    try {
      set({ photo: await photoToDataUrl(file) })
      setError('')
    } catch (err) {
      setError(err.message)
    }
  }

  const addCustom = () => {
    set({ tags: addCustomTag(dog.tags, custom) })
    setCustom('')
  }

  const submit = (e) => {
    e.preventDefault()
    if (!dog.name.trim()) { setError('Give your dog a name.'); nameRef.current?.focus(); return }
    const ok = saveMyDog(dog)
    if (!ok) { setError("Couldn't save on this device (storage is full). Try a smaller photo or none."); return }
    onClose()
  }

  const field = 'w-full rounded-xl border-2 border-ink/30 bg-white px-3 py-2 text-sm focus:border-ink focus:outline-none'

  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center bg-ink/60 animate-fade sm:items-center sm:p-6" onClick={onClose} role="dialog" aria-modal="true" aria-label={editing ? `Edit ${initial.name}` : 'Add your dog'}>
      <form
        onSubmit={submit}
        onClick={(e) => e.stopPropagation()}
        className="relative max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-t-3xl border-2 border-ink bg-cream p-5 shadow-lg sm:rounded-3xl"
      >
        <button type="button" onClick={onClose} className="absolute right-3 top-3 rounded-full p-1 text-ink/60 hover:bg-apricot" aria-label="Close">
          <X size={18} />
        </button>
        <p className="flex items-center gap-2 font-heading text-2xl font-bold text-burgundy">
          <Dog size={22} /> {editing ? `Edit ${initial.name}` : 'Add your dog'}
        </p>

        <div className="mt-4 flex items-center gap-4">
          <MyDogPicture dog={dog} className="h-20 w-20 shrink-0 border-2 border-ink" />
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => fileRef.current?.click()} className="flex items-center gap-1 rounded-full border-2 border-ink bg-peach px-3 py-1.5 text-xs font-bold hover:bg-apricot">
              <Camera size={14} /> {dog.photo ? 'Change photo' : 'Upload a photo'}
            </button>
            {dog.photo && (
              <button type="button" onClick={() => set({ photo: null })} className="rounded-full border-2 border-ink bg-white px-3 py-1.5 text-xs font-bold hover:bg-cream">
                Use an avatar
              </button>
            )}
            <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={pickPhoto} />
          </div>
        </div>
        {!dog.photo && (
          <fieldset className="mt-3">
            <legend className="text-xs font-bold text-ink/70">Or pick an avatar</legend>
            <div className="mt-1 flex flex-wrap gap-2">
              {AVATAR_LOOKS.map((look) => (
                <button
                  key={look}
                  type="button"
                  onClick={() => set({ look })}
                  aria-pressed={dog.look === look}
                  aria-label={`Avatar ${look}`}
                  className={`rounded-full border-2 transition ${dog.look === look ? 'border-burgundy ring-2 ring-burgundy' : 'border-transparent hover:border-ink/40'}`}
                >
                  <DogAvatar look={look} bg="#F8D7A9" className="h-10 w-10" />
                </button>
              ))}
            </div>
          </fieldset>
        )}

        <label className="mt-4 block text-xs font-bold text-ink/70">
          Name
          <input ref={nameRef} value={dog.name} onChange={(e) => set({ name: e.target.value })} maxLength={MAX_NAME} dir="auto" placeholder="e.g. Pepper" className={`${field} mt-1`} required />
        </label>
        <label className="mt-3 block text-xs font-bold text-ink/70">
          Breed
          <input value={dog.breed} onChange={(e) => set({ breed: e.target.value })} maxLength={MAX_BREED} dir="auto" placeholder="e.g. Mixed breed" className={`${field} mt-1`} />
        </label>
        <div className="mt-3 grid grid-cols-[1fr_auto] gap-2">
          <label className="block text-xs font-bold text-ink/70">
            Age
            <input type="number" min="0" max="30" step="1" inputMode="numeric" value={dog.ageNum} onChange={(e) => set({ ageNum: e.target.value })} placeholder="e.g. 3" className={`${field} mt-1`} />
          </label>
          <label className="block text-xs font-bold text-ink/70">
            <span className="sr-only">Age unit</span>
            <span aria-hidden="true">&nbsp;</span>
            <select value={dog.ageUnit} onChange={(e) => set({ ageUnit: e.target.value })} className={`${field} mt-1`}>
              <option value="years">years</option>
              <option value="months">months</option>
            </select>
          </label>
        </div>

        <div className="mt-4">
          <p className="text-xs font-bold text-ink/70">
            Tags <span className="font-semibold">· {dog.tags.length}/{MAX_TAGS}</span>
          </p>
          {TAG_GROUPS.map((g) => (
            <fieldset key={g.label} className="mt-2">
              <legend className="text-[11px] font-semibold text-ink/60">{g.label}</legend>
              <div className="mt-1 flex flex-wrap gap-1.5">
                {g.tags.map((t) => {
                  const on = dog.tags.includes(t)
                  return <Chip key={t} on={on} onClick={() => (on || !full) && set({ tags: toggleTag(dog.tags, t) })}>{t}</Chip>
                })}
              </div>
            </fieldset>
          ))}
          <fieldset className="mt-2">
            <legend className="text-[11px] font-semibold text-ink/60">Your own tags</legend>
            {customTags.length > 0 && (
              <div className="mt-1 flex flex-wrap gap-1.5">
                {customTags.map((t) => (
                  <Chip key={t} on onClick={() => set({ tags: toggleTag(dog.tags, t) })} label={`Remove tag ${t}`}>
                    <span dir="auto">{t}</span> <X size={10} className="inline" />
                  </Chip>
                ))}
              </div>
            )}
            <div className="mt-1 flex gap-2">
              <input
                value={custom}
                onChange={(e) => setCustom(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addCustom() } }}
                maxLength={MAX_TAG}
                disabled={full}
                dir="auto"
                placeholder={full ? 'Tag limit reached' : 'e.g. Loves belly rubs'}
                className={`${field} py-1.5`}
              />
              <button type="button" onClick={addCustom} disabled={full || !custom.trim()} className="flex shrink-0 items-center gap-1 rounded-full border-2 border-ink bg-apricot px-3 text-xs font-bold hover:bg-peach disabled:opacity-50">
                <Plus size={14} /> Add
              </button>
            </div>
          </fieldset>
        </div>

        {error && <p role="alert" className="mt-3 text-sm font-bold text-burgundy">{error}</p>}

        <div className="mt-5 flex flex-wrap items-center justify-between gap-2">
          {editing ? (
            confirmDelete ? (
              <span className="flex items-center gap-2 text-xs font-bold">
                Remove {initial.name}?
                <button type="button" onClick={() => { removeMyDog(initial.id); onClose() }} className="rounded-full border-2 border-ink bg-burgundy px-3 py-1 text-white hover:opacity-90">Remove</button>
                <button type="button" onClick={() => setConfirmDelete(false)} className="rounded-full border-2 border-ink bg-white px-3 py-1 hover:bg-cream">Keep</button>
              </span>
            ) : (
              <button type="button" onClick={() => setConfirmDelete(true)} className="flex items-center gap-1 rounded-full px-2 py-1 text-xs font-bold text-burgundy hover:bg-apricot">
                <Trash2 size={14} /> Remove dog
              </button>
            )
          ) : <span />}
          <div className="flex gap-2">
            <button type="button" onClick={onClose} className="rounded-full border-2 border-ink bg-white px-4 py-2 text-sm font-bold hover:bg-cream">Cancel</button>
            <button type="submit" className="rounded-full border-2 border-ink bg-burgundy px-5 py-2 text-sm font-bold text-white hover:opacity-90">
              {editing ? 'Save changes' : 'Add dog'}
            </button>
          </div>
        </div>
        <p className="mt-3 text-center text-[11px] font-semibold text-ink/60">Saved on this device only.</p>
      </form>
    </div>
  )
}

export default function MyDogs() {
  const myDogs = useMyDogs()
  const walking = useWalkingDog()
  const [editing, setEditing] = useState(null) // null = closed, {} = new dog, dog = edit
  const close = useCallback(() => setEditing(null), [])

  return (
    <section id="my-dogs" className="scroll-mt-16 paw-bg py-16 md:py-20">
      <div className="mx-auto max-w-6xl px-4 md:px-6">
        <div className="text-center">
          <h2 className="text-4xl font-extrabold md:text-5xl">Your Dogs 🐶</h2>
          <p className="mt-2 text-lg text-ink/80">Tell other owners who your dog is, so the right friends find you.</p>
        </div>

        {myDogs.length === 0 ? (
          <div className="mx-auto mt-8 max-w-md rounded-3xl border-2 border-dashed border-ink/40 bg-white/60 p-6 text-center">
            <Dog className="mx-auto text-burgundy" />
            <p className="mt-2 font-bold">No dog profile yet</p>
            <p className="mt-1 text-sm text-ink/70">Add your dog's name, breed, age, a photo, and tags like Dog-friendly or Needs space.</p>
            <button onClick={() => setEditing({})} className="btn-peach mt-4 py-2 text-sm"><Plus size={16} /> Add your dog</button>
          </div>
        ) : (
          <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {myDogs.map((d) => {
              const age = formatAge(d.ageNum, d.ageUnit)
              return (
                <li key={d.id} className="flex flex-col rounded-3xl border-2 border-ink bg-white p-4 shadow-md">
                  <div className="flex items-center gap-3">
                    <MyDogPicture dog={d} className="h-14 w-14 shrink-0 ring-4 ring-burgundy" />
                    <div className="min-w-0">
                      <p className="truncate font-heading text-lg font-bold leading-tight" dir="auto">{d.name}</p>
                      {d.breed && <p className="truncate text-xs font-semibold" dir="auto">{d.breed}</p>}
                      {age && <p className="text-[11px] text-ink/70">{age}</p>}
                    </div>
                  </div>
                  {d.tags.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-1">
                      {d.tags.map((t) => (
                        <span key={t} className="rounded-full bg-apricot px-2 py-0.5 text-[10px] font-bold" dir="auto">{t}</span>
                      ))}
                    </div>
                  )}
                  <div className="mt-auto flex flex-col gap-2 pt-3">
                    {myDogs.length > 1 && (walking?.id === d.id ? (
                      <p className="flex items-center justify-center gap-1 rounded-full bg-[#DBEAFE] px-2 py-1.5 text-xs font-bold text-[#1D4ED8]">
                        <Check size={14} /> Out with you on the map
                      </p>
                    ) : (
                      <button
                        onClick={() => setWalkingDog(d.id)}
                        className="flex w-full items-center justify-center gap-1 rounded-full border-2 border-ink bg-white px-2 py-1.5 text-xs font-bold transition hover:bg-apricot"
                      >
                        <Footprints size={14} /> Going out with {d.name || 'this dog'}
                      </button>
                    ))}
                    <button
                      onClick={() => setEditing(d)}
                      className="flex w-full items-center justify-center gap-1 rounded-full border-2 border-ink bg-peach px-2 py-1.5 text-xs font-bold transition hover:bg-apricot"
                    >
                      <Pencil size={14} /> Edit profile
                    </button>
                  </div>
                </li>
              )
            })}
            <li>
              <button
                onClick={() => setEditing({})}
                className="flex h-full min-h-[150px] w-full flex-col items-center justify-center gap-1 rounded-3xl border-2 border-dashed border-ink/40 bg-white/60 p-4 font-bold transition hover:bg-white"
              >
                <Plus className="text-burgundy" /> Add another dog
              </button>
            </li>
          </ul>
        )}
      </div>
      {editing && <MyDogForm initial={editing.id ? editing : null} onClose={close} />}
    </section>
  )
}
