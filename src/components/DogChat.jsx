import { createContext, useCallback, useContext, useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { CalendarDays, CalendarPlus, Check, Clock, MapPin, MessageCircle, Send, X } from 'lucide-react'
import DogAvatar from './DogAvatar'
import { useAllMapItems } from '../map/MapFilters'
import {
  MAX_PLACE, MAX_TEXT, answerPlayDate, formatPlayDate, getDogChats, isoDate, messagesFor,
  playDateIcs, sendPlayDate, sendText, subscribeDogChats,
} from '../dogChat'

export const useDogChats = () => useSyncExternalStore(subscribeDogChats, getDogChats)

const DogChatContext = createContext(null)

export function DogChatProvider({ children }) {
  const [dog, setDog] = useState(null)
  const open = useCallback((d) => setDog(d), [])
  const close = useCallback(() => setDog(null), [])
  return (
    <DogChatContext.Provider value={{ open }}>
      {children}
      {dog && <DogChatDialog dog={dog} onClose={close} />}
    </DogChatContext.Provider>
  )
}

export const useDogChat = () => useContext(DogChatContext)

export function DogChatButton({ dog, className = '', label = 'Message' }) {
  const chat = useDogChat()
  if (!chat) return null
  return (
    <button
      onClick={() => chat.open(dog)}
      className={`flex items-center justify-center gap-1 rounded-full border-2 border-ink bg-apricot px-2 py-1.5 text-xs font-bold transition hover:bg-peach ${className}`}
    >
      <MessageCircle size={14} /> {label}
    </button>
  )
}

export function downloadIcs(playDate, dogName) {
  const blob = new Blob([playDateIcs(playDate, dogName)], { type: 'text/calendar' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `play-date-${dogName.toLowerCase()}-${playDate.date}.ics`
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

const clock = (ms) => new Date(ms).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })

const STATUS = {
  pending: { label: 'Waiting for an answer', cls: 'bg-apricot' },
  accepted: { label: 'Accepted', cls: 'bg-emerald-100 text-emerald-800' },
  declined: { label: 'Declined', cls: 'bg-ink/10' },
  cancelled: { label: 'Cancelled', cls: 'bg-ink/10' },
}

function PlayDateCard({ msg, dog }) {
  const pd = msg.playDate
  const mine = msg.from === 'me'
  const s = STATUS[pd.status] ?? STATUS.pending
  const past = new Date(`${pd.date}T${pd.time}`).getTime() < Date.now() - 3600e3
  return (
    <div className="w-64 max-w-full rounded-2xl border-2 border-ink bg-white p-3 text-ink shadow-sm">
      <p className="flex items-center gap-1 text-xs font-bold uppercase tracking-wide text-burgundy">
        <CalendarDays size={14} /> Play date {mine ? 'invite sent' : 'invite'}
      </p>
      <p className="mt-1 flex items-center gap-1 text-sm font-bold"><Clock size={14} className="shrink-0" /> {formatPlayDate(pd)}</p>
      <p className="mt-0.5 flex items-start gap-1 text-sm" dir="auto"><MapPin size={14} className="mt-0.5 shrink-0" /> {pd.place}</p>
      {pd.note && <p className="mt-1 whitespace-pre-wrap break-words text-xs text-ink/80" dir="auto">“{pd.note}”</p>}
      <span className={`mt-2 inline-block rounded-full px-2 py-0.5 text-[10px] font-bold ${s.cls}`}>
        {past && pd.status === 'pending' ? 'Expired' : s.label}
      </span>
      {pd.status === 'pending' && !past && (
        mine ? (
          <button onClick={() => answerPlayDate(dog.id, msg.id, 'cancelled')} className="mt-2 w-full rounded-full border-2 border-ink bg-white px-2 py-1 text-xs font-bold hover:bg-cream">
            Cancel invite
          </button>
        ) : (
          <div className="mt-2 grid grid-cols-2 gap-2">
            <button onClick={() => answerPlayDate(dog.id, msg.id, 'accepted')} className="flex items-center justify-center gap-1 rounded-full border-2 border-ink bg-emerald-600 px-2 py-1 text-xs font-bold text-white hover:bg-emerald-700">
              <Check size={12} /> Accept
            </button>
            <button onClick={() => answerPlayDate(dog.id, msg.id, 'declined')} className="rounded-full border-2 border-ink bg-white px-2 py-1 text-xs font-bold hover:bg-cream">
              Decline
            </button>
          </div>
        )
      )}
      {pd.status === 'accepted' && !past && (
        <button onClick={() => downloadIcs(pd, dog.name)} className="mt-2 flex w-full items-center justify-center gap-1 rounded-full border-2 border-ink bg-peach px-2 py-1 text-xs font-bold hover:bg-apricot">
          <CalendarPlus size={12} /> Add to calendar
        </button>
      )}
    </div>
  )
}

function PlayDateForm({ dog, onDone }) {
  const { parks } = useAllMapItems()
  const [date, setDate] = useState(() => { const d = new Date(); d.setDate(d.getDate() + 1); return isoDate(d) })
  const [time, setTime] = useState('17:30')
  const [place, setPlace] = useState(() => parks[0]?.name ?? '')
  const [note, setNote] = useState('')
  const inPast = new Date(`${date}T${time}`).getTime() < Date.now()
  const ok = date && time && place.trim() && !inPast
  const field = 'w-full rounded-xl border-2 border-ink/30 bg-white px-2 py-1.5 text-sm focus:border-ink focus:outline-none'
  return (
    <form
      className="space-y-2 rounded-2xl border-2 border-ink bg-white p-3"
      onSubmit={(e) => { e.preventDefault(); if (ok) { sendPlayDate(dog.id, { date, time, place, note }); onDone() } }}
    >
      <div className="flex items-center justify-between">
        <p className="flex items-center gap-1 text-sm font-bold"><CalendarDays size={16} className="text-burgundy" /> Plan a play date with {dog.name}</p>
        <button type="button" onClick={onDone} className="rounded-full p-1 text-ink/60 hover:bg-cream" aria-label="Close play date form"><X size={14} /></button>
      </div>
      <div className="grid grid-cols-2 gap-2">
        <label className="text-[11px] font-bold">Day
          <input type="date" value={date} min={isoDate(new Date())} onChange={(e) => setDate(e.target.value)} required className={field} />
        </label>
        <label className="text-[11px] font-bold">Time
          <input type="time" value={time} onChange={(e) => setTime(e.target.value)} required className={field} />
        </label>
      </div>
      <label className="block text-[11px] font-bold">Where
        <input
          value={place}
          onChange={(e) => setPlace(e.target.value)}
          list="tt-playdate-parks"
          maxLength={MAX_PLACE}
          placeholder="A park or meeting spot"
          required
          dir="auto"
          className={field}
        />
        <datalist id="tt-playdate-parks">
          {parks.slice(0, 15).map((p) => <option key={p.id} value={p.name} />)}
        </datalist>
      </label>
      <label className="block text-[11px] font-bold">Note (optional)
        <input value={note} onChange={(e) => setNote(e.target.value)} maxLength={MAX_TEXT} placeholder="e.g. We'll bring a ball" dir="auto" className={field} />
      </label>
      {inPast && <p className="text-xs font-semibold text-burgundy">Pick a time that hasn't passed yet.</p>}
      <button type="submit" disabled={!ok} className="btn-peach w-full py-2 text-sm disabled:opacity-50">
        <Send size={14} /> Send invite
      </button>
    </form>
  )
}

function DogChatDialog({ dog, onClose }) {
  const { chats, typing } = useDogChats()
  const messages = messagesFor(chats, dog.id)
  const isTyping = typing.has(dog.id)
  const [text, setText] = useState('')
  const [planning, setPlanning] = useState(false)
  const listRef = useRef(null)

  useEffect(() => {
    // Capture phase so Escape closes only the chat, not the map behind it.
    const onKey = (e) => { if (e.key === 'Escape') { e.stopPropagation(); onClose() } }
    document.addEventListener('keydown', onKey, true)
    return () => document.removeEventListener('keydown', onKey, true)
  }, [onClose])

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: 'smooth' })
  }, [messages.length, isTyping, planning])

  const owner = dog.owner ?? `${dog.name}'s owner`

  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center bg-ink/60 animate-fade sm:items-center sm:p-6" onClick={onClose} role="dialog" aria-modal="true" aria-label={`Chat with ${owner} and ${dog.name}`}>
      <div className="flex h-[85vh] w-full max-w-md flex-col overflow-hidden rounded-t-3xl border-2 border-ink bg-cream sm:h-[640px] sm:rounded-3xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center gap-3 border-b-2 border-ink/10 px-4 py-3">
          <DogAvatar look={dog.look} bg="#F8D7A9" title={dog.name} className="h-11 w-11 shrink-0 rounded-full" />
          <div className="min-w-0 flex-1">
            <h3 className="truncate text-xl font-extrabold leading-tight text-burgundy">{dog.name}</h3>
            <p className="truncate text-xs font-semibold text-ink/70">
              {isTyping ? `${owner} is typing…` : `Chat with ${owner} · ${dog.breed}`}
            </p>
          </div>
          <button onClick={onClose} className="rounded-full border-2 border-ink bg-peach p-2 hover:bg-apricot" aria-label="Close chat"><X size={16} /></button>
        </div>

        <ul ref={listRef} className="flex-1 space-y-2 overflow-y-auto px-4 py-3">
          {messages.map((m) => {
            const mine = m.from === 'me'
            return (
              <li key={m.id} className={`flex flex-col ${mine ? 'items-end' : 'items-start'}`}>
                {m.kind === 'playdate' ? (
                  <PlayDateCard msg={m} dog={dog} />
                ) : (
                  <p
                    dir="auto"
                    className={`max-w-[80%] whitespace-pre-wrap break-words rounded-2xl px-3 py-2 text-sm ${mine ? 'rounded-br-md bg-burgundy text-white' : 'rounded-bl-md border-2 border-ink/10 bg-white'}`}
                  >
                    {m.text}
                  </p>
                )}
                <span className="mt-0.5 px-1 text-[10px] font-semibold text-ink/50">{mine ? 'You' : owner} · {clock(m.createdAt)}</span>
              </li>
            )
          })}
          {isTyping && (
            <li className="flex items-start">
              <span className="rounded-2xl rounded-bl-md border-2 border-ink/10 bg-white px-3 py-2 text-sm font-bold tracking-widest text-ink/50" aria-label={`${owner} is typing`}>•••</span>
            </li>
          )}
          {planning && <li><PlayDateForm dog={dog} onDone={() => setPlanning(false)} /></li>}
        </ul>

        <div className="space-y-2 border-t-2 border-ink/10 bg-white/60 px-4 py-3">
          {!planning && (
            <button onClick={() => setPlanning(true)} className="inline-flex items-center gap-1 rounded-full border-2 border-ink bg-apricot px-3 py-1 text-xs font-bold hover:bg-peach">
              <CalendarDays size={12} /> Schedule a play date
            </button>
          )}
          <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); sendText(dog.id, text); setText('') }}>
            <input
              value={text}
              onChange={(e) => setText(e.target.value)}
              maxLength={MAX_TEXT}
              placeholder={`Message ${owner}…`}
              aria-label="Message"
              dir="auto"
              className="min-w-0 flex-1 rounded-full border-2 border-ink/30 bg-white px-3 py-2 text-sm focus:border-ink focus:outline-none"
            />
            <button type="submit" disabled={!text.trim()} className="grid h-10 w-10 shrink-0 place-items-center rounded-full border-2 border-ink bg-burgundy text-white disabled:opacity-50" aria-label="Send">
              <Send size={16} />
            </button>
          </form>
          <p className="text-[10px] font-semibold text-ink/50">Chats are saved on this device only for now, and replies are a preview.</p>
        </div>
      </div>
    </div>
  )
}
