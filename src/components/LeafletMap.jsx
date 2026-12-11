import { useEffect, useState } from 'react'
import L from 'leaflet'
import { Circle, MapContainer, Marker, Popup, TileLayer, useMap, useMapEvents } from 'react-leaflet'
import { Dog, LocateFixed, Loader2, Maximize2 } from 'lucide-react'
import DogCard from './DogCard'
import ParkCard from './ParkCard'
import BusinessCard from './BusinessCard'
import StrayCard from './StrayCard'
import StrayReport from './StrayReport'
import { businessIcon, dogIcon, parkIcon, strayIcon } from './mapIcons'
import { useDogStatus } from './DogStatus'
import { useNearby } from './Nearby'
import { useStrays } from './Strays'
import { dogs as dogData } from '../data'
import { distanceKm, formatKm, offset } from '../geo'

const VARIANTS = {
  phone: { zoom: 14, dog: 40, pin: 32, card: 'w-[220px]', zoomControl: false, stray: 28 },
  embed: { zoom: 14, dog: 48, pin: 38, card: 'w-64', zoomControl: true, stray: 32 },
  full: { zoom: 15, dog: 56, pin: 44, card: 'w-64', zoomControl: true, stray: 36 },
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
  variant = 'embed', showDogs = false, parks = [], businesses = [],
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
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          maxZoom={19}
        />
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
          <Marker key={s.id} position={[s.lat, s.lng]} icon={strayIcon(cfg.stray)} title="Stray sighting" zIndexOffset={300}>
            <ClosablePopup>
              <CloseWith render={(close) => <StrayCard stray={withDistance(s)} className={cfg.card} onClose={close} />} />
            </ClosablePopup>
          </Marker>
        ))}

        {reporting && <PickSpot onPick={setDraft} />}
        {reporting && draft && (
          <>
            <Circle center={[draft.lat, draft.lng]} radius={radius} pathOptions={{ ...STRAY_AREA, fillOpacity: 0.3 }} interactive={false} />
            <Marker position={[draft.lat, draft.lng]} icon={strayIcon(cfg.stray)} interactive={false} zIndexOffset={1200} />
          </>
        )}

        {showDogs && dogData.map((d) => {
          const pos = offset(center, d.dLat, d.dLng)
          return (
            <Marker key={d.id} position={[pos.lat, pos.lng]} icon={dogIcon(d.look, status[d.id], cfg.dog)} title={d.name} zIndexOffset={500}>
              <ClosablePopup>
                <CloseWith render={(close) => (
                  <DogCard dog={{ ...d, distance: `${formatKm(distanceKm(center, pos))} away` }} compact={variant === 'phone'} onClose={close} />
                )} />
              </ClosablePopup>
            </Marker>
          )
        })}
      </MapContainer>

      <button
        onClick={locate}
        className="absolute left-3 top-3 z-[500] flex items-center gap-1 rounded-full border-2 border-ink bg-white px-3 py-1.5 text-xs font-bold shadow-md hover:bg-apricot"
        style={variant === 'embed' || variant === 'full' ? { left: 54 } : undefined}
      >
        {locating === 'asking' ? <Loader2 size={14} className="animate-spin" /> : <LocateFixed size={14} />}
        {locating === 'found' ? 'Near me ✓' : 'Near me'}
      </button>

      {canReportStray && !reporting && (
        <button
          onClick={() => setReporting(true)}
          className="absolute right-3 top-3 z-[500] flex items-center gap-1 rounded-full border-2 border-ink bg-[#F2B33D] px-3 py-1.5 text-xs font-bold shadow-md hover:brightness-95"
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
