import { HeartHandshake, Map, PawPrint, Star } from 'lucide-react'
import PhoneMockup from './PhoneMockup'

const pills = [
  { icon: Map, text: 'GPS map with real-time dog locations' },
  { icon: PawPrint, text: 'Short dog profiles with personality tags' },
  { icon: HeartHandshake, text: 'Connect with friendly dogs, avoid problematic ones' },
  { icon: Star, text: 'Follow your favourite neighbourhood dogs' },
]

export default function Mission({ onExpand }) {
  return (
    <section id="features" className="paw-bg py-16 md:py-24">
      <div className="mx-auto max-w-6xl px-4 md:px-6">
        <div className="text-center">
          <h2 className="text-4xl font-extrabold md:text-5xl">What TailTrail Lets You Do</h2>
          <p className="mt-2 text-lg text-ink/80">Everything you need to connect with your local dog community</p>
        </div>
        <div className="mt-12 grid items-center gap-12 md:grid-cols-2">
          <ul className="space-y-5">
            {pills.map(({ icon: Icon, text }) => (
              <li key={text} className="flex w-fit items-center gap-3 rounded-full bg-peach px-5 py-3.5 font-semibold shadow-md">
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-cream"><Icon size={18} className="text-burgundy" /></span>
                {text}
              </li>
            ))}
            <li className="pl-2 pt-2 text-sm font-semibold text-ink/70">👉 Tap the dogs and the park pin on the phone to try it.</li>
          </ul>
          <div className="flex justify-center">
            <PhoneMockup onExpand={onExpand} />
          </div>
        </div>
      </div>
    </section>
  )
}
