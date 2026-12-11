import { useCallback, useState } from 'react'
import Navbar from './components/Navbar'
import Hero from './components/Hero'
import Mission from './components/Mission'
import WhyTailTrail from './components/WhyTailTrail'
import MapExplorer from './map/MapExplorer'
import { MapFiltersProvider } from './map/MapFilters'
import MyDogs from './components/MyDogs'
import Friends from './components/Friends'
import Testimonials from './components/Testimonials'
import CtaBanner from './components/CtaBanner'
import Footer from './components/Footer'
import MapModal from './components/MapModal'
import { DogStatusProvider } from './components/DogStatus'
import { NearbyProvider } from './components/Nearby'
import { ParkChatProvider } from './components/ParkChat'
import { StraysProvider } from './components/Strays'
import { DogChatProvider } from './components/DogChat'

export default function App() {
  const [mapOpen, setMapOpen] = useState(false)
  const openMap = useCallback(() => setMapOpen(true), [])
  const closeMap = useCallback(() => setMapOpen(false), [])
  return (
    <DogStatusProvider>
      <NearbyProvider>
      <StraysProvider>
      <MapFiltersProvider>
      <ParkChatProvider>
      <DogChatProvider>
      <Navbar />
      <main>
        <Hero />
        <Mission />
        <WhyTailTrail />
        <MapExplorer onExpand={openMap} />
        <MyDogs />
        <Friends />
        <Testimonials />
        <CtaBanner />
      </main>
      <Footer />
      <MapModal open={mapOpen} onClose={closeMap} />
      </DogChatProvider>
      </ParkChatProvider>
      </MapFiltersProvider>
      </StraysProvider>
      </NearbyProvider>
    </DogStatusProvider>
  )
}
