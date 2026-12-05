export default function ParkPin({ className = '' }) {
  return (
    <svg viewBox="0 0 40 52" className={className} aria-hidden="true">
      <path d="M20 51 C20 51 3 31 3 19 A17 17 0 0 1 37 19 C37 31 20 51 20 51 Z" fill="#8B1B1F" stroke="#31150F" strokeWidth="2" />
      <g fill="#F8D7A9">
        <ellipse cx="20" cy="23" rx="6" ry="5" />
        <circle cx="12.5" cy="16" r="2.6" />
        <circle cx="17" cy="11.5" r="2.6" />
        <circle cx="23" cy="11.5" r="2.6" />
        <circle cx="27.5" cy="16" r="2.6" />
      </g>
    </svg>
  )
}
