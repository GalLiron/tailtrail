import { useCallback, useState } from 'react'
import Navbar from './components/Navbar'
import Hero from './components/Hero'
import Mission from './components/Mission'
import WhyTailTrail from './components/WhyTailTrail'
import ParkFinder from './components/ParkFinder'
import PetServices from './components/PetServices'
import Testimonials from './components/Testimonials'
import CtaBanner from './components/CtaBanner'
import Footer from './components/Footer'
import MapModal from './components/MapModal'
import { DogStatusProvider } from './components/DogStatus'
import { NearbyProvider } from './components/Nearby'
import { ParkChatProvider } from './components/ParkChat'

export default function App() {
  const [mapOpen, setMapOpen] = useState(false)
  const openMap = useCallback(() => setMapOpen(true), [])
  const closeMap = useCallback(() => setMapOpen(false), [])
  return (
    <DogStatusProvider>
      <NearbyProvider>
      <ParkChatProvider>
      <Navbar />
      <main>
        <Hero />
        <Mission onExpand={openMap} />
        <WhyTailTrail />
        <ParkFinder onExpand={openMap} />
        <PetServices />
        <Testimonials />
        <CtaBanner />
      </main>
      <Footer />
      <MapModal open={mapOpen} onClose={closeMap} />
      </ParkChatProvider>
      </NearbyProvider>
    </DogStatusProvider>
  )
}
