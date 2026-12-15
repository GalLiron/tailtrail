import { useEffect, useMemo, useState } from 'react'
import L from 'leaflet'
import { Circle, MapContainer, Marker, Popup, useMap, useMapEvents } from 'react-leaflet'
import 'maplibre-gl/dist/maplibre-gl.css'
import { maplibreGL } from '@maplibre/maplibre-gl-leaflet'
import { ChevronDown, Dog, LocateFixed, Loader2, Maximize2 } from 'lucide-react'
import DogCard from './DogCard'
import ParkCard from './ParkCard'
import BusinessCard from './BusinessCard'
import StrayCard from './StrayCard'
import StrayReport from './StrayReport'
import { businessIcon, dogIcon, meIcon, myDogIcon, parkIcon, strayIcon } from './mapIcons'
import { MyDogPicture, useMyDogs, useWalkingDog } from './MyDogs'
import { setWalkingDog } from '../myDogs'
import { useDogStatus } from './DogStatus'
import { useNearby } from './Nearby'
import { useStrays } from './Strays'
import { distanceKm, formatKm } from '../geo'

const VARIANTS = {
  phone: { zoom: 14, dog: 40, pin: 32, card: 'w-[220px]', zoomControl: false, me: 18, meDog: 36, stray: 28 },
  embed: { zoom: 14, dog: 48, pin: 38, card: 'w-64', zoomControl: true, me: 20, meDog: 42, stray: 32 },
  full: { zoom: 15, dog: 56, pin: 44, card: 'w-64', zoomControl: true, me: 22, meDog: 48, stray: 36 },
}

// Free, keyless OpenStreetMap basemap from OpenFreeMap (https://openfreemap.org).
const BASEMAP_STYLE = 'https://tiles.openfreemap.org/styles/liberty'
const BASEMAP_ATTRIBUTION = '<a href="https://openfreemap.org" target="_blank">OpenFreeMap</a> &copy; <a href="https://www.openmaptiles.org/" target="_blank">OpenMapTiles</a> Data from <a href="https://www.openstreetmap.org/copyright" target="_blank">OpenStreetMap</a>'

function BaseMap() {
  const map = useMap()
  useEffect(() => {
    const layer = maplibreGL({ style: BASEMAP_STYLE, attributionControl: false })
    layer.getAttribution = () => BASEMAP_ATTRIBUTION
    layer.addTo(map)
    return () => { layer.remove() }
  }, [map])
  return null
}

function Recenter({ center, zoom }) {
  const map = useMap()
  useEffect(() => { map.setView([center.lat, center.lng], zoom) }, [map, center, zoom])
  return null
}

function FlyTo({ target }) {
  const map = useMap()
  useEffect(() => {
    if (target) map.flyTo([target.lat, target.lng], Math.max(map.getZoom(), 15), { duration: 0.6 })
  }, [map, target])
  return null
}

function PickSpot({ onPick }) {
  useMapEvents({ click: (e) => onPick({ lat: e.latlng.lat, lng: e.latlng.lng }) })
  return null
}

const STRAY_AREA = { color: '#B45309', weight: 2, dashArray: '6 6', fillColor: '#F2B33D', fillOpacity: 0.18 }

function ClosablePopup({ children }) {
  return (
    <Popup className="tt-popup" closeButton={false} autoPanPadding={[12, 12]}>
      {children}
    </Popup>
  )
}

function CloseWith({ render }) {
  const map = useMap()
  return render(() => map.closePopup())
}

export default function LeafletMap({
  variant = 'embed', dogs = [], parks = [], businesses = [],
  strays = [], canReportStray = false,
  selected, onSelect, onExpand,
}) {
  const cfg = VARIANTS[variant]
  const { center, locate, locating } = useNearby()
  const { status } = useDogStatus()
  const embedded = variant !== 'full'
  const withDistance = (p) => ({ ...p, distance: formatKm(distanceKm(center, p)) })
  const { addStray } = useStrays()
  const [reporting, setReporting] = useState(false)
  const [draft, setDraft] = useState(null)
  const [radius, setRadius] = useState(150)
  // The dog you're out with stands in for the "you are here" dot; no dog yet keeps the dot.
  const myDogs = useMyDogs()
  const myDog = useWalkingDog()
  const [picking, setPicking] = useState(false)
  const youIcon = useMemo(
    () => (myDog ? myDogIcon(myDog, cfg.meDog) : meIcon(cfg.me)),
    [myDog, cfg.meDog, cfg.me],
  )
  const stopReporting = () => { setReporting(false); setDraft(null) }

  return (
    <div className={`map-clip absolute inset-0 isolate${reporting ? ' tt-reporting' : ''}`}>
      <MapContainer
        center={[center.lat, center.lng]}
        zoom={cfg.zoom}
        zoomControl={cfg.zoomControl}
        scrollWheelZoom={!embedded}
        dragging={!embedded || !L.Browser.mobile}
        attributionControl
        className="h-full w-full"
      >
        <BaseMap />
        <Recenter center={center} zoom={cfg.zoom} />
        <FlyTo target={selected} />

        {parks.map((p) => (
          <Marker
            key={p.id}
            position={[p.lat, p.lng]}
            icon={parkIcon(cfg.pin, selected?.id === p.id)}
            eventHandlers={onSelect ? { click: () => onSelect(p.id) } : undefined}
            title={p.name}
          >
            {!onSelect && (
              <ClosablePopup>
                <CloseWith render={(close) => <ParkCard park={withDistance(p)} className={cfg.card} onClose={close} />} />
              </ClosablePopup>
            )}
          </Marker>
        ))}

        {businesses.map((b) => (
          <Marker
            key={b.id}
            position={[b.lat, b.lng]}
            icon={businessIcon(b.category, selected?.id === b.id)}
            eventHandlers={onSelect ? { click: () => onSelect(b.id) } : undefined}
            title={b.name}
          >
            {!onSelect && (
              <ClosablePopup>
                <CloseWith render={(close) => <BusinessCard biz={withDistance(b)} className={cfg.card} onClose={close} />} />
              </ClosablePopup>
            )}
          </Marker>
        ))}

        {strays.map((s) => (
          <Circle key={`area-${s.id}`} center={[s.lat, s.lng]} radius={s.radius ?? 150} pathOptions={STRAY_AREA} interactive={false} />
        ))}
        {strays.map((s) => (
          <Marker
            key={s.id}
            position={[s.lat, s.lng]}
            icon={strayIcon(cfg.stray)}
            eventHandlers={onSelect ? { click: () => onSelect(s.id) } : undefined}
            title="Stray sighting"
            zIndexOffset={300}
          >
            {!onSelect && (
              <ClosablePopup>
                <CloseWith render={(close) => <StrayCard stray={withDistance(s)} className={cfg.card} onClose={close} />} />
              </ClosablePopup>
            )}
          </Marker>
        ))}

        {reporting && <PickSpot onPick={setDraft} />}
        {reporting && draft && (
          <>
            <Circle center={[draft.lat, draft.lng]} radius={radius} pathOptions={{ ...STRAY_AREA, fillOpacity: 0.3 }} interactive={false} />
            <Marker position={[draft.lat, draft.lng]} icon={strayIcon(cfg.stray)} interactive={false} zIndexOffset={1200} />
          </>
        )}

        {dogs.map((d) => (
          <Marker
            key={d.id}
            position={[d.lat, d.lng]}
            icon={dogIcon(d.look, status[d.id], cfg.dog)}
            eventHandlers={onSelect ? { click: () => onSelect(d.id) } : undefined}
            title={d.name}
            zIndexOffset={500}
          >
            {!onSelect && (
              <ClosablePopup>
                <CloseWith render={(close) => (
                  <DogCard dog={{ ...d, distance: `${formatKm(distanceKm(center, d))} away` }} compact={variant === 'phone'} onClose={close} />
                )} />
              </ClosablePopup>
            )}
          </Marker>
        ))}

        {locating === 'found' && (
          <Marker position={[center.lat, center.lng]} icon={youIcon} title={myDog?.name ? `You and ${myDog.name} are here` : 'You are here'} zIndexOffset={1000}>
            <ClosablePopup>
              <div className="rounded-full border-2 border-ink bg-white px-3 py-1 text-xs font-bold shadow-md">{myDog?.name ? `You and ${myDog.name} are here` : 'You are here'}</div>
            </ClosablePopup>
          </Marker>
        )}
      </MapContainer>

      <button
        onClick={locate}
        className="absolute left-3 top-3 z-[500] flex items-center gap-1 rounded-full border-2 border-ink bg-white px-3 py-1.5 text-xs font-bold shadow-md hover:bg-apricot"
        style={variant === 'embed' || variant === 'full' ? { left: 54 } : undefined}
      >
        {locating === 'asking' ? <Loader2 size={14} className="animate-spin" /> : <LocateFixed size={14} />}
        {locating === 'found' ? 'Near me ✓' : 'Near me'}
      </button>

      {myDogs.length > 1 && variant !== 'phone' && !reporting && (
        <div className="absolute bottom-6 left-3 z-[500]">
          {picking && (
            <ul className="mb-2 max-h-48 overflow-auto rounded-2xl border-2 border-ink bg-white p-1 shadow-md">
              {myDogs.map((d) => (
                <li key={d.id}>
                  <button
                    onClick={() => { setWalkingDog(d.id); setPicking(false) }}
                    className={`flex w-full items-center gap-2 rounded-xl px-2 py-1 text-left text-xs font-bold hover:bg-apricot${d.id === myDog?.id ? ' bg-[#DBEAFE]' : ''}`}
                  >
                    <MyDogPicture dog={d} className="h-6 w-6 shrink-0" />
                    <span className="max-w-[9rem] truncate" dir="auto">{d.name || 'Your dog'}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
          <button
            onClick={() => setPicking((p) => !p)}
            aria-expanded={picking}
            className="flex items-center gap-1.5 rounded-full border-2 border-ink bg-white py-1 pl-1 pr-3 text-xs font-bold shadow-md hover:bg-apricot"
          >
            <MyDogPicture dog={myDog} className="h-6 w-6 shrink-0 ring-2 ring-[#2563EB]" />
            <span className="max-w-[8rem] truncate" dir="auto">Out with {myDog.name || 'your dog'}</span>
            <ChevronDown size={14} className={picking ? 'rotate-180' : ''} />
          </button>
        </div>
      )}

      {canReportStray && !reporting && (
        <button
          onClick={() => setReporting(true)}
          className="absolute right-3 top-3 z-[500] flex items-center gap-1 rounded-full border-2 border-ink bg-red-600 px-3 py-1.5 text-xs font-bold text-white shadow-md hover:bg-red-700"
        >
          <Dog size={14} /> Report a stray
        </button>
      )}

      {reporting && (
        <StrayReport
          draft={draft}
          radius={radius}
          onRadius={setRadius}
          onCancel={stopReporting}
          onSubmit={async (s) => { await addStray(s); stopReporting() }}
        />
      )}

      {onExpand && (
        <button
          onClick={onExpand}
          className="absolute bottom-6 right-3 z-[500] flex items-center gap-1 rounded-full border-2 border-ink bg-peach px-3 py-1.5 text-xs font-bold shadow-md hover:bg-apricot"
        >
          <Maximize2 size={14} /> Expand Map
        </button>
      )}
    </div>
  )
}
