import pin from '../assets/logo-pin.png'

export default function Logo({ className = '', textClass = 'text-burgundy' }) {
  return (
    <a href="#top" className={`flex items-center gap-2 ${className}`} aria-label="TailTrail home">
      <img src={pin} alt="" className="h-10 w-auto" />
      <span className={`font-heading text-3xl font-extrabold leading-none ${textClass}`}>TailTrail</span>
    </a>
  )
}
