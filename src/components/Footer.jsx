import Logo from './Logo'

const links = ['Blog', 'Privacy', 'Contact', 'FAQ', 'Careers']

const social = [
  { label: 'Instagram', path: 'M7 2h10a5 5 0 0 1 5 5v10a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5V7a5 5 0 0 1 5-5zm5 5a5 5 0 1 0 0 10 5 5 0 0 0 0-10zm0 2a3 3 0 1 1 0 6 3 3 0 0 1 0-6zm5.5-3a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3z' },
  { label: 'Facebook', path: 'M14 8h3V4h-3a4 4 0 0 0-4 4v2H8v4h2v8h4v-8h3l1-4h-4V8z' },
  { label: 'TikTok', path: 'M16 3c.4 2.4 2 4 4.5 4.3v3.3a8 8 0 0 1-4.4-1.4v6.5A5.8 5.8 0 1 1 10 9.9v3.4a2.5 2.5 0 1 0 2.8 2.4V3H16z' },
]

export default function Footer() {
  return (
    <footer className="paw-bg border-t-2 border-ink/10">
      <div className="mx-auto flex max-w-6xl flex-col items-center gap-6 px-4 py-10 md:flex-row md:justify-between md:px-6">
        <Logo />
        <nav className="flex flex-wrap justify-center gap-x-2 gap-y-1 font-semibold">
          {links.map((l, k) => (
            <span key={l} className="flex items-center gap-2">
              <a href="#top" className="hover:text-burgundy">{l}</a>
              {k < links.length - 1 && <span className="text-ink/40">·</span>}
            </span>
          ))}
        </nav>
        <div className="flex gap-3">
          {social.map((s) => (
            <a key={s.label} href="#top" aria-label={s.label} className="grid h-10 w-10 place-items-center rounded-full border-2 border-ink bg-peach hover:bg-apricot">
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="#31150F" fillRule="evenodd"><path d={s.path} /></svg>
            </a>
          ))}
        </div>
      </div>
      <p className="pb-6 text-center text-sm text-ink/70">© {new Date().getFullYear()} TailTrail. All rights reserved.</p>
    </footer>
  )
}
