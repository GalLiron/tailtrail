import { useState } from 'react'
import { Menu, PawPrint, X } from 'lucide-react'
import Logo from './Logo'

const links = [
  { label: 'Features', href: '#features' },
  { label: 'Map', href: '#map' },
  { label: 'My Dogs', href: '#my-dogs' },
  { label: 'Friends', href: '#friends' },
  { label: 'Reviews', href: '#reviews' },
]

export default function Navbar() {
  const [open, setOpen] = useState(false)
  return (
    <header className="sticky top-0 z-40 [transform:translateZ(0)] border-b-2 border-ink/10 bg-cream/95 backdrop-blur">
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 md:px-6">
        <Logo />
        <ul className="hidden items-center gap-8 font-bold md:flex">
          {links.map((l) => (
            <li key={l.href}><a href={l.href} className="hover:text-burgundy">{l.label}</a></li>
          ))}
        </ul>
        <a href="#download" className="btn-peach hidden py-2 md:inline-flex"><PawPrint size={18} /> Download App</a>
        <button className="rounded-full p-2 md:hidden" onClick={() => setOpen((o) => !o)} aria-label="Toggle menu" aria-expanded={open}>
          {open ? <X /> : <Menu />}
        </button>
      </nav>
      {open && (
        <ul className="space-y-1 border-t-2 border-ink/10 px-4 pb-4 pt-2 font-bold md:hidden">
          {links.map((l) => (
            <li key={l.href}><a href={l.href} onClick={() => setOpen(false)} className="block rounded-xl px-2 py-2 hover:bg-apricot">{l.label}</a></li>
          ))}
          <li><a href="#download" onClick={() => setOpen(false)} className="btn-peach mt-2 w-full"><PawPrint size={18} /> Download App</a></li>
        </ul>
      )}
    </header>
  )
}
