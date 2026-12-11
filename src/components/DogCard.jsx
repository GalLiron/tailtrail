import { Check, Ban, UserPlus, X } from 'lucide-react'
import DogAvatar from './DogAvatar'
import { useDogStatus } from './DogStatus'
import { DogChatButton } from './DogChat'

export default function DogCard({ dog, onClose, compact = false }) {
  const { status, toggle } = useDogStatus()
  const s = status[dog.id]
  return (
    <div className={`relative rounded-3xl border-2 border-ink bg-white p-3 shadow-md ${compact ? 'w-[220px]' : 'w-64'}`}>
      <button onClick={onClose} className="absolute right-2 top-2 rounded-full p-1 text-ink/60 hover:bg-cream" aria-label="Close">
        <X size={14} />
      </button>
      <div className="flex items-center gap-3">
        <DogAvatar look={dog.look} bg="#F8D7A9" className={`shrink-0 ${compact ? 'h-12 w-12' : 'h-16 w-16'}`} />
        <div className="min-w-0 pr-4">
          <p className="font-heading text-lg font-bold leading-tight">{dog.name}</p>
          <p className="text-xs font-semibold leading-tight">{dog.breed}</p>
          <p className="text-[11px] text-ink/70">{dog.age} · {dog.distance}</p>
        </div>
      </div>
      <div className="mt-2 flex flex-wrap gap-1">
        {dog.tags.map((t) => (
          <span key={t} className="rounded-full bg-apricot px-2 py-0.5 text-[10px] font-bold">{t}</span>
        ))}
      </div>
      <div className="mt-3 grid grid-cols-2 gap-2">
        <button
          onClick={() => toggle(dog.id, 'connected')}
          className={`flex items-center justify-center gap-1 rounded-full border-2 border-ink px-2 py-1.5 text-xs font-bold transition ${s === 'connected' ? 'bg-emerald-600 text-white' : 'bg-peach hover:bg-apricot'}`}
          aria-pressed={s === 'connected'}
        >
          {s === 'connected' ? <Check size={14} /> : <UserPlus size={14} />}
          {s === 'connected' ? 'Connected' : 'Connect'}
        </button>
        <button
          onClick={() => toggle(dog.id, 'avoided')}
          className={`flex items-center justify-center gap-1 rounded-full border-2 border-ink px-2 py-1.5 text-xs font-bold transition ${s === 'avoided' ? 'bg-burgundy text-white' : 'bg-white hover:bg-cream'}`}
          aria-pressed={s === 'avoided'}
        >
          <Ban size={14} />
          {s === 'avoided' ? 'Avoided' : 'Avoid'}
        </button>
      </div>
      {s !== 'avoided' && <DogChatButton dog={dog} label="Message & plan a play date" className="mt-2 w-full" />}
      {s && (
        <p className="mt-2 text-center text-[11px] font-semibold text-ink/70">
          {s === 'connected' ? `You'll see when ${dog.name} is nearby 🐾` : `We'll warn you when ${dog.name} is close.`}
        </p>
      )}
    </div>
  )
}
