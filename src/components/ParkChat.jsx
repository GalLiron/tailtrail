import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react'
import { Clock, Dog, LogOut, MessageCircle, Send, X } from 'lucide-react'
import { MAX_NAME, MAX_TEXT, postParkMessage, subscribeParkChat } from '../chat'

const ParkChatContext = createContext(null)

export function ParkChatProvider({ children }) {
  const [park, setPark] = useState(null)
  const open = useCallback((p) => setPark(p), [])
  const close = useCallback(() => setPark(null), [])
  return (
    <ParkChatContext.Provider value={{ open }}>
      {children}
      {park && <ParkChatDialog park={park} onClose={close} />}
    </ParkChatContext.Provider>
  )
}

export const useParkChat = () => useContext(ParkChatContext)

export function ParkChatButton({ park, className = '' }) {
  const chat = useParkChat()
  if (!chat) return null
  return (
    <button
      onClick={() => chat.open(park)}
      className={`inline-flex items-center gap-1 rounded-full border-2 border-ink bg-apricot px-3 py-1 text-xs font-bold text-ink hover:bg-peach ${className}`}
    >
      <MessageCircle size={12} /> Park chat
    </button>
  )
}

const QUICK = [
  { kind: 'arriving', etaMin: 15, label: 'On my way (~15 min)', icon: Clock },
  { kind: 'here', label: "We're here now", icon: Dog },
  { kind: 'leaving', label: 'Leaving soon', icon: LogOut },
]

const NAME_KEY = 'tailtrail:chat:name'
const COOLDOWN_MS = 5000

function timeAgo(ms) {
  const s = Math.max(0, Math.round((Date.now() - ms) / 1000))
  if (s < 60) return 'just now'
  if (s < 3600) return `${Math.round(s / 60)} min ago`
  return `${Math.round(s / 3600)} h ago`
}

const clock = (ms) => new Date(ms).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })

function Badge({ msg }) {
  if (msg.kind === 'arriving') {
    const at = msg.createdAt + (msg.etaMin ?? 0) * 60e3
    return <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800">Arriving ~{clock(at)}</span>
  }
  if (msg.kind === 'here') return <span className="rounded-full bg-apricot px-2 py-0.5 text-[10px] font-bold">At the park</span>
  if (msg.kind === 'leaving') return <span className="rounded-full bg-ink/10 px-2 py-0.5 text-[10px] font-bold">Leaving</span>
  return null
}

// Who's around: "here" posts from the last hour, "arriving" posts whose ETA is
// within the last 30 minutes or still ahead. A later post by the same name wins.
function summary(messages) {
  const now = Date.now()
  const latest = new Map()
  for (const m of messages) if (m.kind !== 'note') latest.set(m.name, m)
  let here = 0
  let coming = 0
  for (const m of latest.values()) {
    if (m.kind === 'here' && now - m.createdAt < 3600e3) here++
    if (m.kind === 'arriving' && m.createdAt + (m.etaMin ?? 0) * 60e3 > now - 30 * 60e3) coming++
  }
  return { here, coming }
}

function ParkChatDialog({ park, onClose }) {
  const [messages, setMessages] = useState(null)
  const [error, setError] = useState(null)
  const [name, setName] = useState(() => { try { return localStorage.getItem(NAME_KEY) ?? '' } catch { return '' } })
  const [text, setText] = useState('')
  const [sending, setSending] = useState(false)
  const lastSent = useRef(0)
  const listRef = useRef(null)

  useEffect(() => subscribeParkChat(park.id, setMessages), [park.id])

  useEffect(() => {
    // Capture phase so Escape closes only the chat, not the map behind it.
    const onKey = (e) => { if (e.key === 'Escape') { e.stopPropagation(); onClose() } }
    document.addEventListener('keydown', onKey, true)
    return () => document.removeEventListener('keydown', onKey, true)
  }, [onClose])

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight })
  }, [messages])

  const send = async (msg) => {
    if (sending) return
    if (Date.now() - lastSent.current < COOLDOWN_MS) { setError('Easy there! Wait a few seconds between messages.'); return }
    setSending(true)
    setError(null)
    try {
      try { localStorage.setItem(NAME_KEY, name.trim()) } catch { /* storage unavailable */ }
      await postParkMessage(park.id, { name, ...msg })
      lastSent.current = Date.now()
      if (msg.kind === 'note') setText('')
    } catch {
      setError('Message not sent. Try again in a moment.')
    } finally {
      setSending(false)
    }
  }

  const { here, coming } = summary(messages ?? [])

  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center bg-ink/60 animate-fade sm:items-center sm:p-6" onClick={onClose} role="dialog" aria-modal="true" aria-label={`Chat for ${park.name}`}>
      <div className="flex h-[85vh] w-full max-w-md flex-col overflow-hidden rounded-t-3xl border-2 border-ink bg-cream sm:h-[640px] sm:rounded-3xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-start justify-between gap-3 border-b-2 border-ink/10 px-4 py-3">
          <div className="min-w-0">
            <p className="text-xs font-bold uppercase tracking-wide text-ink/60">Park chat</p>
            <h3 className="truncate text-xl font-extrabold leading-tight text-burgundy" dir="auto">{park.name}</h3>
            <p className="text-xs font-semibold text-ink/70">
              {here} at the park · {coming} on the way
            </p>
          </div>
          <button onClick={onClose} className="rounded-full border-2 border-ink bg-peach p-2 hover:bg-apricot" aria-label="Close chat"><X size={16} /></button>
        </div>

        <ul ref={listRef} className="flex-1 space-y-2 overflow-y-auto px-4 py-3">
          {messages === null && <li className="text-center text-sm text-ink/60">Loading…</li>}
          {messages?.length === 0 && (
            <li className="rounded-2xl bg-white/70 p-4 text-center text-sm font-semibold">
              No messages in the last 24 hours. Let others know if you're heading over!
            </li>
          )}
          {messages?.map((m) => (
            <li key={m.id} className="rounded-2xl border-2 border-ink/10 bg-white px-3 py-2">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                <span className="text-sm font-bold" dir="auto">{m.name}</span>
                <Badge msg={m} />
                <span className="ml-auto text-[10px] font-semibold text-ink/50">{timeAgo(m.createdAt)}</span>
              </div>
              <p className="mt-0.5 whitespace-pre-wrap break-words text-sm" dir="auto">{m.text}</p>
            </li>
          ))}
        </ul>

        <div className="space-y-2 border-t-2 border-ink/10 bg-white/60 px-4 py-3">
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={MAX_NAME}
            placeholder="Your name or your dog's name"
            aria-label="Your name"
            dir="auto"
            className="w-full rounded-full border-2 border-ink/30 bg-white px-3 py-1.5 text-sm focus:border-ink focus:outline-none"
          />
          <div className="flex flex-wrap gap-1.5">
            {QUICK.map(({ kind, etaMin, label, icon: Icon }) => (
              <button
                key={kind}
                disabled={sending}
                onClick={() => send({ kind, etaMin: etaMin ?? null, text: label })}
                className="inline-flex items-center gap-1 rounded-full border-2 border-ink bg-apricot px-2.5 py-1 text-xs font-bold hover:bg-peach disabled:opacity-50"
              >
                <Icon size={12} /> {label}
              </button>
            ))}
          </div>
          <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); send({ kind: 'note', text }) }}>
            <input
              value={text}
              onChange={(e) => setText(e.target.value)}
              maxLength={MAX_TEXT}
              placeholder="Write something about this park…"
              aria-label="Message"
              dir="auto"
              className="min-w-0 flex-1 rounded-full border-2 border-ink/30 bg-white px-3 py-2 text-sm focus:border-ink focus:outline-none"
            />
            <button type="submit" disabled={sending || !text.trim()} className="grid h-10 w-10 shrink-0 place-items-center rounded-full border-2 border-ink bg-burgundy text-white disabled:opacity-50" aria-label="Send">
              <Send size={16} />
            </button>
          </form>
          {error && <p className="text-xs font-semibold text-burgundy">{error}</p>}
          <p className="text-[10px] font-semibold text-ink/50">Messages are saved on this device only for now.</p>
        </div>
      </div>
    </div>
  )
}
