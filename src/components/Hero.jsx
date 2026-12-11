import dog from '../assets/dog.png'
import StoreButtons from './StoreButtons'

export default function Hero() {
  return (
    <section id="top" className="paw-bg-hero flex min-h-[calc(100svh-66px)] items-center overflow-hidden text-white md:min-h-[calc(100svh-70px)]">
      {/* Fills the screen below the sticky navbar (66px mobile, 70px desktop) */}
      <div className="mx-auto grid w-full max-w-6xl items-center gap-10 px-4 py-14 md:grid-cols-2 md:px-6 md:py-20">
        <div className="text-center md:text-left">
          <h1 className="text-5xl font-extrabold leading-[1.05] md:text-6xl lg:text-7xl">
            Sniff out friends.<br />
            <span className="text-apricot">Or avoid them.</span>
          </h1>
          <p className="mt-5 font-heading text-3xl font-bold text-apricot">TailTrail</p>
          <p className="mx-auto mt-2 max-w-md text-lg text-white/90 md:mx-0">
            The community app for dog owners. See which dogs are nearby, meet the friendly ones, steer clear of the rest, and find the best parks in your neighbourhood.
          </p>
          <StoreButtons className="mt-8 justify-center md:justify-start" />
        </div>
        <div className="flex justify-center md:justify-end">
          <img src={dog} alt="Happy cartoon dog sitting" className="w-3/4 max-w-sm drop-shadow-[0_12px_20px_rgba(0,0,0,0.25)] md:w-[85%]" />
        </div>
      </div>
    </section>
  )
}
