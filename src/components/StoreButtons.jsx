import { PawPrint } from 'lucide-react'

export default function StoreButtons({ className = '' }) {
  return (
    <div className={`flex flex-col gap-3 sm:flex-row sm:flex-wrap ${className}`}>
      <a href="#download" className="btn-peach whitespace-nowrap"><PawPrint size={20} /> Download on the App Store</a>
      <a href="#download" className="btn-peach whitespace-nowrap"><PawPrint size={20} /> Get it on Google Play</a>
    </div>
  )
}
