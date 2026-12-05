import { CalendarHeart, Dog, Siren } from 'lucide-react'

const cards = [
  { icon: CalendarHeart, title: 'Find events 🐾', text: 'Discover dog-friendly meetups and local neighbourhood events.' },
  { icon: Dog, title: 'Meet nearby dogs 🐶', text: 'See nearby dogs with dog/people-friendliness tags and Connect/Avoid controls.' },
  { icon: Siren, title: 'Report strays 🚨', text: 'Get community alerts and report stray dogs spotted nearby.' },
]

export default function WhyTailTrail() {
  return (
    <section className="paw-bg py-16 md:py-20">
      <div className="mx-auto max-w-6xl px-4 md:px-6">
        <h2 className="text-center text-4xl font-extrabold md:text-5xl">Why TailTrail?</h2>
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {cards.map(({ icon: Icon, title, text }) => (
            <article key={title} className="flex h-full flex-col rounded-3xl border-2 border-ink bg-peach p-7 shadow-md transition hover:-translate-y-1">
              <span className="grid h-14 w-14 place-items-center rounded-2xl border-2 border-ink bg-cream"><Icon size={28} className="text-burgundy" /></span>
              <h3 className="mt-5 text-2xl font-bold">{title}</h3>
              <p className="mt-2 font-semibold text-ink/85">{text}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
