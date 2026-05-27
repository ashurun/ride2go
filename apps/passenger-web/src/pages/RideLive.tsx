import { useEffect, useRef, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowLeft, Share2, Navigation } from 'lucide-react'

import { ridesStore } from '@/stores/ridesStore'
import { authStore } from '@/stores/authStore'
import { socketService } from '@/services/socket'
import { MapView } from '@/components/map/MapView'
import { formatDuration } from '@/utils/formatters'

export function RideLivePage(): JSX.Element {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { activeRide, isLoading, fetchRide, setPublisherLocation, publisherLocation, clearActiveRide } = ridesStore()
  const { user } = authStore()
  const [eta, setEta] = useState<number | null>(null)
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)

  useEffect(() => {
    if (id) fetchRide(id)
    return () => { clearActiveRide(); if (intervalRef.current) clearInterval(intervalRef.current) }
  }, [id])

  // Subscribe to real-time location updates via socket
  useEffect(() => {
    if (!id) return
    socketService.connect()
    const unsub = socketService.on('ride:location-update', (data) => {
      if (data.rideId === id) setPublisherLocation({ latitude: data.latitude, longitude: data.longitude })
    })
    return () => { unsub() }
  }, [id])

  // Simulate decreasing ETA in dev (no real socket)
  useEffect(() => {
    if (!activeRide) return
    const dep = new Date(activeRide.departureTime)
    const diffMin = Math.round((dep.getTime() - Date.now()) / 60000)
    setEta(Math.max(0, diffMin))
    intervalRef.current = setInterval(() => setEta((e) => (e !== null && e > 0 ? e - 1 : e)), 60000)
    return () => { if (intervalRef.current) clearInterval(intervalRef.current) }
  }, [activeRide])

  const handleShare = async () => {
    if (!activeRide) return
    const text = `I'm on a ride from ${activeRide.from.city} to ${activeRide.to.city} with ride2go!`
    try {
      if (navigator.share) await navigator.share({ title: 'My ride', text })
      else await navigator.clipboard.writeText(text)
    } catch { /* ignore */ }
  }

  if (isLoading || !activeRide) {
    return (
      <div className="min-h-screen bg-neutral-50 max-w-lg mx-auto">
        <div className="h-2/3 bg-neutral-200 animate-pulse" />
        <div className="p-5 space-y-3">
          {[1, 2].map((i) => <div key={i} className="h-16 bg-neutral-100 rounded-2xl animate-pulse" />)}
        </div>
      </div>
    )
  }

  const isPublisher = activeRide.publisherId === user?.id
  const livePos = publisherLocation ?? (activeRide.from ? { latitude: activeRide.from.latitude, longitude: activeRide.from.longitude } : null)

  return (
    <div className="min-h-screen bg-neutral-900 flex flex-col max-w-lg mx-auto">
      {/* Full-screen map */}
      <div className="relative flex-1 min-h-0" style={{ height: '65vh' }}>
        <MapView
          from={activeRide.from}
          to={activeRide.to}
          liveMarker={livePos}
          className="w-full h-full"
        />

        {/* Top bar */}
        <div className="absolute top-0 left-0 right-0 flex items-center justify-between px-4 pt-10 pb-4 bg-gradient-to-b from-black/50 to-transparent">
          <button onClick={() => navigate(-1)} className="w-9 h-9 bg-white/90 backdrop-blur rounded-full flex items-center justify-center">
            <ArrowLeft className="w-4 h-4 text-neutral-800" />
          </button>

          <div className="bg-white/90 backdrop-blur rounded-2xl px-4 py-2 text-center">
            <p className="text-xs text-neutral-500">ETA</p>
            <p className="text-sm font-bold text-neutral-900">
              {eta !== null ? (eta <= 0 ? 'Arriving' : `${eta} min`) : formatDuration(activeRide.estimatedDuration)}
            </p>
          </div>

          <button onClick={handleShare} className="w-9 h-9 bg-white/90 backdrop-blur rounded-full flex items-center justify-center">
            <Share2 className="w-4 h-4 text-neutral-800" />
          </button>
        </div>

        {/* Live pill */}
        {!isPublisher && (
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-1.5 bg-primary-600 text-white text-xs font-semibold px-3 py-1.5 rounded-full shadow-lg">
            <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
            LIVE TRACKING
          </div>
        )}
        {isPublisher && (
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-white text-neutral-800 text-xs font-semibold px-3 py-1.5 rounded-full shadow-lg">
            You are the driver
          </div>
        )}
      </div>

      {/* Bottom sheet */}
      <motion.div
        className="bg-white rounded-t-3xl px-5 pt-4 pb-8"
        initial={{ y: 40, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.3 }}
      >
        {/* Drag handle */}
        <div className="w-10 h-1 bg-neutral-200 rounded-full mx-auto mb-4" />

        {/* Route summary */}
        <div className="flex items-center gap-2 mb-4">
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <div className="w-2.5 h-2.5 rounded-full bg-green-500" />
              <p className="text-sm font-semibold text-neutral-900 truncate">{activeRide.from.city || activeRide.from.address}</p>
            </div>
            <div className="ml-1.5 border-l border-dashed border-neutral-300 pl-3 py-1 my-0.5">
              <p className="text-xs text-neutral-400">{formatDuration(activeRide.estimatedDuration)}</p>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2.5 h-2.5 rounded-full bg-red-500" />
              <p className="text-sm font-semibold text-neutral-900 truncate">{activeRide.to.city || activeRide.to.address}</p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-lg font-bold text-primary-600">₹{activeRide.pricePerSeat}</p>
            <p className="text-xs text-neutral-400">per seat</p>
          </div>
        </div>

        {/* Divider */}
        <div className="h-px bg-neutral-100 my-3" />

        {/* Publisher */}
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-full bg-primary-100 flex items-center justify-center text-primary-700 font-bold">
            {activeRide.publisher.firstName[0]}
          </div>
          <div className="flex-1">
            <p className="text-sm font-semibold text-neutral-900">{activeRide.publisher.firstName} {activeRide.publisher.lastName}</p>
            {activeRide.vehicle && <p className="text-xs text-neutral-400 truncate">{activeRide.vehicle}</p>}
          </div>
          <Navigation className="w-4 h-4 text-primary-500" />
        </div>

        {/* Co-passengers */}
        {activeRide.passengers.length > 0 && (
          <>
            <div className="h-px bg-neutral-100 my-3" />
            <p className="text-xs font-semibold text-neutral-400 mb-3">CO-PASSENGERS</p>
            <div className="flex gap-2 flex-wrap">
              {activeRide.passengers.map((p) => (
                <div key={p.id} className="flex items-center gap-2 bg-neutral-50 rounded-xl px-3 py-2">
                  <div className="w-6 h-6 rounded-full bg-neutral-200 flex items-center justify-center text-xs font-semibold text-neutral-600">
                    {p.user.firstName[0]}
                  </div>
                  <span className="text-xs font-medium text-neutral-700">{p.user.firstName}</span>
                </div>
              ))}
            </div>
          </>
        )}
      </motion.div>
    </div>
  )
}
