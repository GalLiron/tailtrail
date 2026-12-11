export const AVATAR_LOOKS = ['buddy', 'daisy', 'rocky', 'max', 'luna', 'bella']

const LOOKS = {
  buddy: { fur: '#E2A35C', ear: '#C98440', muzzle: '#F4CF98', ears: 'floppy' },
  daisy: { fur: '#FBF3E8', ear: '#9A4E2A', muzzle: '#FFFFFF', ears: 'floppy', patch: '#B9653A' },
  rocky: { fur: '#2E2422', ear: '#2E2422', muzzle: '#B86A35', ears: 'pointy', brows: '#B86A35' },
  max: { fur: '#C9803F', ear: '#5B3A26', muzzle: '#FFFFFF', ears: 'floppy', blaze: true },
  luna: { fur: '#7D8794', ear: '#59626E', muzzle: '#FFFFFF', ears: 'pointy', mask: true },
  bella: { fur: '#3B2A25', ear: '#3B2A25', muzzle: '#FFFFFF', ears: 'floppy', blaze: true },
}

export default function DogAvatar({ look = 'buddy', bg = '#FCEDE3', className = '', title }) {
  const d = LOOKS[look] ?? LOOKS.buddy
  return (
    <svg viewBox="0 0 100 100" className={className} role="img" aria-label={title ?? `${look} avatar`}>
      <circle cx="50" cy="50" r="50" fill={bg} />
      {d.ears === 'pointy' ? (
        <>
          <path d="M24 42 L28 10 L46 30 Z" fill={d.ear} />
          <path d="M76 42 L72 10 L54 30 Z" fill={d.ear} />
          <path d="M29 34 L31 18 L41 29 Z" fill="#E8A5A0" opacity=".7" />
          <path d="M71 34 L69 18 L59 29 Z" fill="#E8A5A0" opacity=".7" />
        </>
      ) : null}
      <ellipse cx="50" cy="54" rx="28" ry="27" fill={d.fur} />
      {d.mask && <path d="M28 52 Q50 30 72 52 Q62 70 50 64 Q38 70 28 52 Z" fill="#FFFFFF" />}
      {d.blaze && <path d="M46 28 Q50 26 54 28 L56 58 L44 58 Z" fill="#FFFFFF" />}
      {d.patch && <ellipse cx="38" cy="46" rx="10" ry="9" fill={d.patch} />}
      {d.ears === 'floppy' && (
        <>
          <ellipse cx="23" cy="50" rx="10" ry="19" transform="rotate(18 23 50)" fill={d.ear} />
          <ellipse cx="77" cy="50" rx="10" ry="19" transform="rotate(-18 77 50)" fill={d.ear} />
        </>
      )}
      {d.brows && (
        <>
          <circle cx="39" cy="40" r="3.5" fill={d.brows} />
          <circle cx="61" cy="40" r="3.5" fill={d.brows} />
        </>
      )}
      <ellipse cx="50" cy="67" rx="15" ry="11" fill={d.muzzle} />
      <circle cx="39" cy="49" r="4" fill="#1E1210" />
      <circle cx="61" cy="49" r="4" fill="#1E1210" />
      <circle cx="40.3" cy="47.6" r="1.3" fill="#fff" />
      <circle cx="62.3" cy="47.6" r="1.3" fill="#fff" />
      <ellipse cx="50" cy="61" rx="6" ry="4.5" fill="#1E1210" />
      <path d="M50 65 V69 M44 70 Q50 75 56 70" stroke="#1E1210" strokeWidth="1.8" fill="none" strokeLinecap="round" />
    </svg>
  )
}
