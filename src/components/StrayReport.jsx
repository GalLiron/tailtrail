import { useState } from 'react'
import { Dog, X } from 'lucide-react'
import { STRAY_CONDITIONS, STRAY_RADII } from '../strays'

// Panel shown over the map while reporting. The map click sets `draft`.
export default function StrayReport({ draft, radius, onRadius, onSubmit, onCancel }) {
  const [condition, setCondition] = useState('ok')
  const [note, setNote] = useState('')
  const [saving, setSaving] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    if (!draft) return
    setSaving(true)
    await onSubmit({ ...draft, radius, condition, note })
    setSaving(false)
  }

  return (
    <form
      onSubmit={submit}
      className="absolute inset-x-3 bottom-3 z-[1000] mx-auto max-w-md rounded-3xl border-2 border-ink bg-white p-4 shadow-lg animate-fade"
      aria-label="Report a stray"
    >
      <button type="button" onClick={onCancel} className="absolute right-3 top-3 rounded-full p-1 text-ink/60 hover:bg-cream" aria-label="Cancel report">
        <X size={16} />
      </button>
      <p className="flex items-center gap-2 font-heading text-lg font-bold text-burgundy">
        <Dog size={18} /> Report a stray
      </p>
      {!draft ? (
        <p className="mt-1 text-sm font-semibold text-ink/80">Tap the map where you saw the dog.</p>
      ) : (
        <>
          <fieldset className="mt-2">
            <legend className="text-xs font-bold text-ink/70">How precise?</legend>
            <div className="mt-1 flex flex-wrap gap-1.5">
              {STRAY_RADII.map(({ m, label }) => (
                <button key={m} type="button" onClick={() => onRadius(m)} aria-pressed={radius === m}
                  className={`rounded-full border-2 border-ink px-3 py-1 text-xs font-bold ${radius === m ? 'bg-burgundy text-white' : 'bg-peach hover:bg-apricot'}`}>
                  {label}
                </button>
              ))}
            </div>
          </fieldset>
          <fieldset className="mt-2">
            <legend className="text-xs font-bold text-ink/70">How did it look?</legend>
            <div className="mt-1 flex flex-wrap gap-1.5">
              {Object.entries(STRAY_CONDITIONS).map(([key, label]) => (
                <button key={key} type="button" onClick={() => setCondition(key)} aria-pressed={condition === key}
                  className={`rounded-full border-2 border-ink px-3 py-1 text-xs font-bold ${condition === key ? 'bg-burgundy text-white' : 'bg-peach hover:bg-apricot'}`}>
                  {label}
                </button>
              ))}
            </div>
          </fieldset>
          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            maxLength={280}
            rows={2}
            dir="auto"
            placeholder="Optional: colour, size, collar, which way it went…"
            className="mt-2 w-full resize-none rounded-2xl border-2 border-ink/30 px-3 py-2 text-sm focus:border-ink focus:outline-none"
          />
          <div className="mt-2 flex items-center justify-between gap-2">
            <span className="text-[11px] font-semibold text-ink/60">Tap the map again to move the spot.</span>
            <button type="submit" disabled={saving} className="rounded-full border-2 border-ink bg-burgundy px-4 py-1.5 text-sm font-bold text-white hover:opacity-90 disabled:opacity-60">
              {saving ? 'Saving…' : 'Mark sighting'}
            </button>
          </div>
        </>
      )}
    </form>
  )
}
