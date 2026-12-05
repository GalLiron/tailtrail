import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { DEFAULT_CENTER } from '../geo'
import { fetchNearby } from '../osm'

const NearbyContext = createContext(null)

export function NearbyProvider({ children }) {
  const [center, setCenter] = useState(DEFAULT_CENTER)
  const [locating, setLocating] = useState('idle')
  const [data, setData] = useState({ parks: [], businesses: [], live: true })
  const [loading, setLoading] = useState(true)

  const locate = useCallback(() => {
    if (!navigator.geolocation) { setLocating('unavailable'); return }
    setLocating('asking')
    navigator.geolocation.getCurrentPosition(
      (p) => {
        setCenter({ lat: p.coords.latitude, lng: p.coords.longitude, label: 'your location' })
        setLocating('found')
      },
      () => setLocating('denied'),
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 600000 },
    )
  }, [])

  useEffect(() => {
    navigator.permissions?.query({ name: 'geolocation' })
      .then((s) => { if (s.state === 'granted') locate() })
      .catch(() => {})
  }, [locate])

  useEffect(() => {
    let alive = true
    setLoading(true)
    fetchNearby(center).then((d) => {
      if (!alive) return
      setData(d)
      setLoading(false)
    })
    return () => { alive = false }
  }, [center])

  return (
    <NearbyContext.Provider value={{ center, locate, locating, loading, ...data }}>
      {children}
    </NearbyContext.Provider>
  )
}

export const useNearby = () => useContext(NearbyContext)
