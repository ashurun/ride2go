import { useEffect, useRef } from 'react'
import type { Location } from '@/types'

const MAPS_API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY || ''

interface MapViewProps {
  from?: Location | null
  to?: Location | null
  liveMarker?: { latitude: number; longitude: number } | null
  className?: string
}

declare global {
  interface Window {
    google: typeof google
    initMap?: () => void
  }
}

let scriptLoaded = false
let scriptLoading = false
const callbacks: Array<() => void> = []

function loadGoogleMaps(apiKey: string, cb: () => void) {
  if (scriptLoaded) { cb(); return }
  callbacks.push(cb)
  if (scriptLoading) return
  scriptLoading = true
  window.initMap = () => {
    scriptLoaded = true
    callbacks.forEach((fn) => fn())
    callbacks.length = 0
  }
  const s = document.createElement('script')
  s.src = `https://maps.googleapis.com/maps/api/js?key=${apiKey}&callback=initMap&libraries=geometry`
  s.async = true
  s.defer = true
  document.head.appendChild(s)
}

export function MapView({ from, to, liveMarker, className = 'w-full h-full' }: MapViewProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const mapRef = useRef<google.maps.Map | null>(null)
  const directionsRef = useRef<google.maps.DirectionsRenderer | null>(null)
  const liveMarkerRef = useRef<google.maps.Marker | null>(null)

  useEffect(() => {
    if (!MAPS_API_KEY) return

    loadGoogleMaps(MAPS_API_KEY, () => {
      if (!containerRef.current || mapRef.current) return

      const center = from
        ? { lat: from.latitude, lng: from.longitude }
        : { lat: 28.6139, lng: 77.209 }

      mapRef.current = new window.google.maps.Map(containerRef.current, {
        center,
        zoom: 10,
        disableDefaultUI: true,
        zoomControl: true,
        styles: [
          { featureType: 'poi', stylers: [{ visibility: 'off' }] },
          { featureType: 'transit', stylers: [{ visibility: 'off' }] },
        ],
      })

      directionsRef.current = new window.google.maps.DirectionsRenderer({
        suppressMarkers: false,
        polylineOptions: { strokeColor: '#6366f1', strokeWeight: 4 },
      })
      directionsRef.current.setMap(mapRef.current)
    })
  }, [])

  useEffect(() => {
    if (!mapRef.current || !directionsRef.current || !from || !to) return

    const service = new window.google.maps.DirectionsService()
    service.route(
      {
        origin: { lat: from.latitude, lng: from.longitude },
        destination: { lat: to.latitude, lng: to.longitude },
        travelMode: window.google.maps.TravelMode.DRIVING,
      },
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (result: any, status: any) => {
        if (status === 'OK' && result) directionsRef.current?.setDirections(result)
      }
    )
  }, [from, to])

  useEffect(() => {
    if (!mapRef.current || !liveMarker) return

    const pos = { lat: liveMarker.latitude, lng: liveMarker.longitude }
    if (!liveMarkerRef.current) {
      liveMarkerRef.current = new window.google.maps.Marker({
        position: pos,
        map: mapRef.current,
        icon: {
          path: window.google.maps.SymbolPath.CIRCLE,
          scale: 10,
          fillColor: '#6366f1',
          fillOpacity: 1,
          strokeColor: '#fff',
          strokeWeight: 2,
        },
        title: 'Publisher location',
      })
    } else {
      liveMarkerRef.current.setPosition(pos)
    }
    mapRef.current.panTo(pos)
  }, [liveMarker])

  if (!MAPS_API_KEY) {
    return (
      <div className={`${className} bg-neutral-100 flex items-center justify-center relative overflow-hidden`}>
        <svg className="absolute inset-0 w-full h-full opacity-20" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
              <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#6366f1" strokeWidth="1" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#grid)" />
        </svg>
        {from && to && (
          <div className="relative z-10 text-center">
            <div className="flex flex-col items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-green-500" />
              <div className="w-px h-16 bg-primary-400 border-l-2 border-dashed border-primary-400" />
              <div className="w-3 h-3 rounded-full bg-red-500" />
            </div>
            <p className="mt-3 text-xs text-neutral-500">Route: {from.city} → {to.city}</p>
          </div>
        )}
        {(!from || !to) && (
          <div className="relative z-10 text-center px-4">
            <p className="text-sm text-neutral-400 font-medium">Map Preview</p>
            <p className="text-xs text-neutral-400 mt-1">Add VITE_GOOGLE_MAPS_API_KEY to .env</p>
          </div>
        )}
        {liveMarker && (
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-primary-600 text-white text-xs px-3 py-1.5 rounded-full z-10">
            Live tracking active
          </div>
        )}
      </div>
    )
  }

  return <div ref={containerRef} className={className} />
}
