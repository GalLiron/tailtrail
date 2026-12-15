import L from 'leaflet'
import { renderToStaticMarkup } from 'react-dom/server'
import { Dog, House, Scissors, ShoppingBag, Stethoscope } from 'lucide-react'
import DogAvatar from './DogAvatar'
import ParkPin from './ParkPin'
import { MyDogPicture } from './MyDogs'

const ICONS = { vet: Stethoscope, petshop: ShoppingBag, grooming: Scissors, boarding: House }

export function CategoryIcon({ category, size = 16 }) {
  const Icon = ICONS[category] ?? ShoppingBag
  return <Icon size={size} className="text-burgundy" />
}

const cache = new Map()
const memo = (key, make) => {
  if (!cache.has(key)) cache.set(key, make())
  return cache.get(key)
}

export const dogIcon = (look, status, size) =>
  memo(`dog:${look}:${status}:${size}`, () => L.divIcon({
    className: '',
    html: `<div class="tt-dog tt-dog-${status ?? 'none'}" style="width:${size}px;height:${size}px">${renderToStaticMarkup(<DogAvatar look={look} bg="#FFFFFF" />)}</div>`,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
    popupAnchor: [0, -size / 2],
  }))

export const parkIcon = (size, selected) =>
  memo(`park:${size}:${selected}`, () => {
    const w = selected ? size * 1.3 : size
    return L.divIcon({
      className: '',
      html: `<div class="tt-pin">${renderToStaticMarkup(<ParkPin className="h-full w-full" />)}</div>`,
      iconSize: [w * 0.77, w],
      iconAnchor: [(w * 0.77) / 2, w],
      popupAnchor: [0, -w],
    })
  })

export const businessIcon = (category, selected) =>
  memo(`biz:${category}:${selected}`, () => {
    const s = selected ? 40 : 32
    return L.divIcon({
      className: '',
      html: `<div class="tt-biz${selected ? ' tt-biz-selected' : ''}" style="width:${s}px;height:${s}px">${renderToStaticMarkup(<CategoryIcon category={category} size={s / 2} />)}</div>`,
      iconSize: [s, s],
      iconAnchor: [s / 2, s / 2],
      popupAnchor: [0, -s / 2],
    })
  })

export const meIcon = (size) =>
  memo(`me:${size}`, () => L.divIcon({
    className: '',
    html: `<div class="tt-me" style="width:${size}px;height:${size}px"><span class="tt-me-pulse"></span><span class="tt-me-dot"></span></div>`,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
    popupAnchor: [0, -size / 2],
  }))

// "You are here" as your own dog: its photo, or the avatar you picked. Not
// memoised in the shared cache since a photo is a big data URL; callers keep it
// in a useMemo keyed on the dog instead.
export const myDogIcon = (dog, size) => L.divIcon({
  className: '',
  html: `<div class="tt-me tt-me-dog" style="width:${size}px;height:${size}px"><span class="tt-me-pulse"></span><span class="tt-me-face">${renderToStaticMarkup(<MyDogPicture dog={dog} className="h-full w-full" />)}</span></div>`,
  iconSize: [size, size],
  iconAnchor: [size / 2, size / 2],
  popupAnchor: [0, -size / 2],
})

export const strayIcon = (size) =>
  memo(`stray:${size}`, () => L.divIcon({
    className: '',
    html: `<div class="tt-stray" style="width:${size}px;height:${size}px">${renderToStaticMarkup(<Dog size={size * 0.55} />)}</div>`,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
    popupAnchor: [0, -size / 2],
  }))
