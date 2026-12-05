import { PawPrint } from 'lucide-react'

export default function CtaBanner() {
  return (
    <section id="download" className="bg-burgundy py-16 text-center text-white md:py-20">
      <div className="mx-auto max-w-3xl px-4">
        <h2 className="text-4xl font-extrabold md:text-5xl">Download TailTrail &amp; wag into action</h2>
        <p className="mt-3 text-lg text-white/85">Free on iOS and Android. Your dog's next best friend is around the corner.</p>
        <a href="#download" className="btn-peach mt-8 px-8 py-4 text-lg"><PawPrint size={22} /> Download TailTrail</a>
      </div>
    </section>
  )
}
