import { PawPrint } from 'lucide-react'
import dog from '../assets/dog.png'
import StoreButtons from './StoreButtons'

export default function Hero() {
  return (
    // Fills the screen below the sticky navbar (66px on phones, 70px from md up).
    // On phones the hero is exactly one screen tall and the dog shrinks to fit
    // whatever space the text leaves; from md up it is at least one screen tall.
    <section
      id="top"
      className="paw-bg-hero flex h-[calc(100svh-66px)] min-h-[480px] items-center overflow-hidden text-white md:h-auto md:min-h-[calc(100svh-70px)]"
    >
      <div className="mx-auto flex h-full w-full max-w-6xl flex-col gap-4 px-4 py-6 md:grid md:h-auto md:grid-cols-2 md:items-center md:gap-10 md:px-6 md:py-20">
        <div className="shrink-0 text-center md:text-left">
          <h1 className="text-4xl font-extrabold leading-[1.05] sm:text-5xl md:text-6xl lg:text-7xl">
            Sniff out friends.<br />
            <span className="text-apricot">Or avoid them.</span>
          </h1>
          <p className="mt-3 font-heading text-2xl font-bold text-apricot md:mt-5 md:text-3xl">TailTrail</p>
          <p className="mx-auto mt-1 max-w-md text-base text-white/90 md:mx-0 md:mt-2 md:text-lg">
            The community app for dog owners. See which dogs are nearby, meet the friendly ones, steer clear of the rest, and find the best parks in your neighbourhood.
          </p>
          {/* Phones: two compact buttons side by side. */}
          <div className="mt-5 flex justify-center gap-3 md:hidden">
            <a href="#download" className="btn-peach whitespace-nowrap px-4 py-2.5 text-sm"><PawPrint size={18} /> App Store</a>
            <a href="#download" className="btn-peach whitespace-nowrap px-4 py-2.5 text-sm"><PawPrint size={18} /> Google Play</a>
          </div>
          <StoreButtons className="mt-8 hidden md:flex md:justify-start" />
        </div>
        <div className="flex min-h-0 flex-1 items-center justify-center md:justify-end">
          <img
            src={dog}
            alt="Happy cartoon dog sitting"
            className="h-full max-h-[26rem] w-auto max-w-full object-contain drop-shadow-[0_12px_20px_rgba(0,0,0,0.25)] md:h-auto md:max-h-none md:w-[85%] md:max-w-sm"
          />
        </div>
      </div>
    </section>
  )
}
