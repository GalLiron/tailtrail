import { useEffect, useState } from 'react'
import { ChevronLeft, ChevronRight, Quote } from 'lucide-react'
import DogAvatar from './DogAvatar'
import { testimonials } from '../data'

export default function Testimonials() {
  const [i, setI] = useState(0)
  const [paused, setPaused] = useState(false)
  const n = testimonials.length
  const go = (d) => setI((x) => (x + d + n) % n)

  useEffect(() => {
    if (paused) return
    const t = setInterval(() => setI((x) => (x + 1) % n), 6000)
    return () => clearInterval(t)
  }, [paused, n])

  const t = testimonials[i]
  return (
    <section id="reviews" className="paw-bg py-16 md:py-20">
      <div className="mx-auto max-w-4xl px-4 md:px-6">
        <h2 className="text-center text-4xl font-extrabold text-burgundy md:text-5xl">Loved by local dog owners</h2>
        <div className="mt-10 flex items-center gap-2 md:gap-4" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
          <button onClick={() => go(-1)} className="shrink-0 rounded-full border-2 border-ink bg-peach p-2 hover:bg-apricot" aria-label="Previous review"><ChevronLeft /></button>
          <article key={i} className="flex flex-1 animate-fade flex-col items-center gap-5 rounded-3xl border-2 border-ink bg-white p-6 shadow-md sm:flex-row md:p-8" aria-live="polite">
            <DogAvatar look={t.look} bg="#F8D7A9" className="h-24 w-24 shrink-0 rounded-full border-2 border-ink md:h-28 md:w-28" title={t.dog} />
            <div className="text-center sm:text-left">
              <Quote className="mx-auto text-peach sm:mx-0" />
              <p className="mt-1 text-lg font-semibold leading-snug">“{t.quote}”</p>
              <p className="mt-3 font-heading text-lg font-bold text-burgundy">{t.owner}</p>
              <p className="text-sm text-ink/70">Owner of {t.dog} · {t.breed}</p>
            </div>
          </article>
          <button onClick={() => go(1)} className="shrink-0 rounded-full border-2 border-ink bg-peach p-2 hover:bg-apricot" aria-label="Next review"><ChevronRight /></button>
        </div>
        <div className="mt-6 flex justify-center gap-2">
          {testimonials.map((_, k) => (
            <button key={k} onClick={() => setI(k)} aria-label={`Review ${k + 1}`}
              className={`h-3 rounded-full border-2 border-ink transition-all ${k === i ? 'w-8 bg-burgundy' : 'w-3 bg-peach'}`} />
          ))}
        </div>
      </div>
    </section>
  )
}
