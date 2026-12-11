import { CalendarDays, CalendarPlus, MapPin, MessageCircle, UserMinus, UserPlus, Users } from 'lucide-react'
import DogAvatar from './DogAvatar'
import { useDogStatus } from './DogStatus'
import { useAllMapItems, useMapFilters } from '../map/MapFilters'
import { timeAgo } from '../strays'
import { DogChatButton, downloadIcs, useDogChat, useDogChats } from './DogChat'
import { formatPlayDate, upcomingPlayDates } from '../dogChat'

// The dogs you tapped Connect on, newest first.
export function useFriends() {
  const { status, connectedAt } = useDogStatus()
  const { dogs } = useAllMapItems()
  return dogs
    .filter((d) => status[d.id] === 'connected')
    .sort((a, b) => (connectedAt[b.id] ?? 0) - (connectedAt[a.id] ?? 0))
}

export default function Friends() {
  const friends = useFriends()
  const { connectedAt, toggle } = useDogStatus()
  const { setFilter, setSelectedId } = useMapFilters()
  const { chats } = useDogChats()
  const chat = useDogChat()
  const playDates = upcomingPlayDates(chats, friends.map((d) => d.id))
  const byId = Object.fromEntries(friends.map((d) => [d.id, d]))

  const showOnMap = (id) => {
    setFilter('all')
    setSelectedId(id)
    document.getElementById('map')?.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <section id="friends" className="scroll-mt-16 bg-cream py-16 md:py-20">
      <div className="mx-auto max-w-6xl px-4 md:px-6">
        <div className="text-center">
          <h2 className="text-4xl font-extrabold md:text-5xl">Your Pack 🐾</h2>
          <p className="mt-2 text-lg text-ink/80">The dogs you connected with. Message their owners and plan play dates.</p>
        </div>

        {friends.length === 0 ? (
          <div className="mx-auto mt-8 max-w-md rounded-3xl border-2 border-dashed border-ink/40 bg-white/60 p-6 text-center">
            <Users className="mx-auto text-burgundy" />
            <p className="mt-2 font-bold">No friends yet</p>
            <p className="mt-1 text-sm text-ink/70">Tap a dog on the map and press Connect to add them to your pack.</p>
            <a href="#map" className="btn-peach mt-4 py-2 text-sm"><UserPlus size={16} /> Find dogs nearby</a>
          </div>
        ) : (
          <>
            <p className="mt-6 text-center text-sm font-bold text-ink/70">
              {friends.length} {friends.length === 1 ? 'friend' : 'friends'}
            </p>
            {playDates.length > 0 && (
              <div className="mx-auto mt-6 max-w-2xl rounded-3xl border-2 border-ink bg-white p-4 shadow-md">
                <p className="flex items-center gap-2 font-heading text-lg font-bold"><CalendarDays size={18} className="text-burgundy" /> Upcoming play dates</p>
                <ul className="mt-2 divide-y-2 divide-ink/10">
                  {playDates.map((p) => (
                    <li key={p.msgId} className="flex flex-wrap items-center gap-3 py-2">
                      <DogAvatar look={byId[p.dogId].look} bg="#F8D7A9" title={byId[p.dogId].name} className="h-10 w-10 shrink-0 rounded-full" />
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-bold">{byId[p.dogId].name} · {formatPlayDate(p)}</p>
                        <p className="truncate text-xs text-ink/70" dir="auto">{p.place}</p>
                      </div>
                      <div className="flex gap-2">
                        <button onClick={() => chat.open(byId[p.dogId])} className="rounded-full border-2 border-ink bg-apricot p-1.5 hover:bg-peach" aria-label={`Open chat with ${byId[p.dogId].name}`}><MessageCircle size={14} /></button>
                        <button onClick={() => downloadIcs(p, byId[p.dogId].name)} className="rounded-full border-2 border-ink bg-white p-1.5 hover:bg-cream" aria-label="Add to calendar"><CalendarPlus size={14} /></button>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            <ul className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {friends.map((d) => (
                <li key={d.id} className="flex flex-col rounded-3xl border-2 border-ink bg-white p-4 shadow-md">
                  <div className="flex items-center gap-3">
                    <DogAvatar look={d.look} bg="#F8D7A9" title={d.name} className="h-14 w-14 shrink-0 rounded-full ring-4 ring-emerald-600" />
                    <div className="min-w-0">
                      <p className="truncate font-heading text-lg font-bold leading-tight">{d.name}</p>
                      <p className="truncate text-xs font-semibold">{d.breed}</p>
                      <p className="text-[11px] text-ink/70">
                        {d.distance} away{connectedAt[d.id] ? ` · connected ${timeAgo(connectedAt[d.id])}` : ''}
                      </p>
                    </div>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-1">
                    {d.tags.map((t) => (
                      <span key={t} className="rounded-full bg-apricot px-2 py-0.5 text-[10px] font-bold">{t}</span>
                    ))}
                  </div>
                  <DogChatButton dog={d} label="Message & plan a play date" className="mt-3 w-full" />
                  <div className="mt-auto grid grid-cols-2 gap-2 pt-2">
                    <button
                      onClick={() => showOnMap(d.id)}
                      className="flex items-center justify-center gap-1 rounded-full border-2 border-ink bg-peach px-2 py-1.5 text-xs font-bold transition hover:bg-apricot"
                    >
                      <MapPin size={14} /> Show on map
                    </button>
                    <button
                      onClick={() => toggle(d.id, 'connected')}
                      className="flex items-center justify-center gap-1 rounded-full border-2 border-ink bg-white px-2 py-1.5 text-xs font-bold transition hover:bg-cream"
                      aria-label={`Remove ${d.name} from friends`}
                    >
                      <UserMinus size={14} /> Remove
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </section>
  )
}
