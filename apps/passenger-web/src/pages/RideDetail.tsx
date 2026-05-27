import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowLeft, Star, Users, Clock, MapPin, Car, Share2, Calendar, ChevronRight } from 'lucide-react'
import { ridesStore } from '@/stores/ridesStore'
import { authStore } from '@/stores/authStore'
import { MapView } from '@/components/map/MapView'
import { formatDuration } from '@/utils/formatters'
import { cn } from '@/utils/cn'

export function RideDetailPage(): JSX.Element {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { activeRide, isLoading, fetchRide, bookSeat, clearActiveRide } = ridesStore()
  const { user } = authStore()
  const [seats, setSeats] = useState(1)
  const [booking, setBooking] = useState(false)
  const [booked, setBooked] = useState(false)

  useEffect(() => {
    if (id) fetchRide(id)
    return () => clearActiveRide()
  }, [id])

  const handleBook = async () => {
    if (!activeRide) return
    setBooking(true)
    const ok = await bookSeat(activeRide.id, seats)
    setBooking(false)
    if (ok) {
      setBooked(true)
      setTimeout(() => navigate(`/rides/${activeRide.id}/live`), 1200)
    }
  }

  const handleShare = async () => {
    if (!activeRide) return
    const text = `Ride from ${activeRide.from.city} to ${activeRide.to.city} on ${new Date(activeRide.departureTime).toLocaleDateString()} — ₹${activeRide.pricePerSeat}/seat`
    try {
      if (navigator.share) await navigator.share({ title: 'Ride on ride2go', text })
      else await navigator.clipboard.writeText(text)
    } catch { /* ignore */ }
  }

  if (isLoading || !activeRide) {
    return (
      <div className="min-h-screen bg-neutral-50 max-w-lg mx-auto">
        <div className="h-52 bg-neutral-200 animate-pulse" />
        <div className="p-5 space-y-4">
          {[1, 2, 3].map((i) => <div key={i} className="h-14 bg-neutral-100 rounded-2xl animate-pulse" />)}
        </div>
      </div>
    )
  }

  const dep = new Date(activeRide.departureTime)
  const isOwner = activeRide.publisherId === user?.id
  const alreadyBooked = activeRide.passengers.some((p) => p.userId === user?.id)
  const canBook = !isOwner && !alreadyBooked && activeRide.availableSeats > 0 && activeRide.status === 'upcoming'

  return (
    <div className="min-h-screen bg-neutral-50 flex flex-col max-w-lg mx-auto">
      {/* Map */}
      <div className="relative h-56">
        <MapView from={activeRide.from} to={activeRide.to} className="w-full h-full" />
        <button onClick={() => navigate(-1)} className="absolute top-10 left-4 w-9 h-9 bg-white rounded-full shadow flex items-center justify-center">
          <ArrowLeft className="w-4 h-4 text-neutral-700" />
        </button>
        <button onClick={handleShare} className="absolute top-10 right-4 w-9 h-9 bg-white rounded-full shadow flex items-center justify-center">
          <Share2 className="w-4 h-4 text-neutral-700" />
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }} className="p-5 space-y-4">
          {/* Publisher */}
          <div className="bg-white rounded-2xl p-4 flex items-center gap-3 shadow-sm">
            <div className="w-12 h-12 rounded-full bg-primary-100 flex items-center justify-center text-primary-700 font-bold text-lg">
              {activeRide.publisher.firstName[0]}
            </div>
            <div className="flex-1">
              <p className="font-semibold text-neutral-900">{activeRide.publisher.firstName} {activeRide.publisher.lastName}</p>
              <div className="flex items-center gap-2 mt-0.5">
                <Star className="w-3.5 h-3.5 fill-yellow-400 text-yellow-400" />
                <span className="text-sm text-neutral-500">{activeRide.publisher.rating.toFixed(1)}</span>
                <span className="text-xs text-neutral-400">· {activeRide.publisher.totalPublished} rides published</span>
              </div>
            </div>
            <div className="text-right">
              <p className="text-xl font-bold text-primary-600">₹{activeRide.pricePerSeat}</p>
              <p className="text-xs text-neutral-400">per seat</p>
            </div>
          </div>

          {/* Route */}
          <div className="bg-white rounded-2xl p-4 shadow-sm">
            <div className="flex items-start gap-3">
              <div className="flex flex-col items-center gap-1 mt-1">
                <div className="w-3 h-3 rounded-full bg-green-500" />
                <div className="w-px h-10 bg-neutral-200" />
                <div className="w-3 h-3 rounded-full bg-red-500" />
              </div>
              <div className="flex-1 flex flex-col gap-3">
                <div>
                  <p className="text-sm font-semibold text-neutral-900">{activeRide.from.city || activeRide.from.address}</p>
                  <p className="text-xs text-neutral-400">{activeRide.from.address}</p>
                </div>
                <div>
                  <p className="text-sm font-semibold text-neutral-900">{activeRide.to.city || activeRide.to.address}</p>
                  <p className="text-xs text-neutral-400">{activeRide.to.address}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Details grid */}
          <div className="grid grid-cols-2 gap-3">
            <DetailTile icon={<Calendar className="w-4 h-4 text-primary-500" />} label="Date" value={dep.toLocaleDateString('en-IN', { weekday: 'short', month: 'short', day: 'numeric' })} />
            <DetailTile icon={<Clock className="w-4 h-4 text-primary-500" />} label="Time" value={dep.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true })} />
            <DetailTile icon={<Users className="w-4 h-4 text-primary-500" />} label="Seats left" value={`${activeRide.availableSeats} / ${activeRide.totalSeats}`} />
            <DetailTile icon={<MapPin className="w-4 h-4 text-primary-500" />} label="Distance" value={`${activeRide.distance} km · ${formatDuration(activeRide.estimatedDuration)}`} />
          </div>

          {/* Vehicle */}
          {activeRide.vehicle && (
            <div className="bg-white rounded-2xl p-4 shadow-sm flex items-center gap-3">
              <Car className="w-4 h-4 text-neutral-400" />
              <p className="text-sm text-neutral-700">{activeRide.vehicle}</p>
            </div>
          )}

          {/* Notes */}
          {activeRide.notes && (
            <div className="bg-amber-50 rounded-2xl p-4 border border-amber-100">
              <p className="text-xs font-semibold text-amber-700 mb-1">Publisher notes</p>
              <p className="text-sm text-amber-900">{activeRide.notes}</p>
            </div>
          )}

          {/* Passengers */}
          {activeRide.passengers.length > 0 && (
            <div className="bg-white rounded-2xl p-4 shadow-sm">
              <p className="text-xs font-semibold text-neutral-500 mb-3">CO-PASSENGERS ({activeRide.passengers.length})</p>
              <div className="space-y-3">
                {activeRide.passengers.map((p) => (
                  <div key={p.id} className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-neutral-100 flex items-center justify-center text-neutral-600 text-sm font-semibold">
                      {p.user.firstName[0]}
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-neutral-900">{p.user.firstName} {p.user.lastName}</p>
                      <p className="text-xs text-neutral-400">{p.seatsBooked} seat{p.seatsBooked > 1 ? 's' : ''}</p>
                    </div>
                    <div className="flex items-center gap-1">
                      <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
                      <span className="text-xs text-neutral-500">{p.user.rating.toFixed(1)}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Already booked — go to live tracking */}
          {alreadyBooked && (
            <button
              onClick={() => navigate(`/rides/${activeRide.id}/live`)}
              className="w-full bg-primary-50 text-primary-700 font-semibold py-3.5 rounded-2xl flex items-center justify-center gap-2"
            >
              View Live Tracking <ChevronRight className="w-4 h-4" />
            </button>
          )}
        </motion.div>
      </div>

      {/* Book button */}
      {canBook && (
        <div className="p-4 bg-white border-t border-neutral-100">
          <div className="flex items-center gap-3 mb-3">
            <span className="text-sm text-neutral-600">Seats:</span>
            <div className="flex items-center bg-neutral-100 rounded-xl overflow-hidden">
              <button onClick={() => setSeats(Math.max(1, seats - 1))} className="px-3 py-2 text-neutral-600 font-bold">−</button>
              <span className="px-3 text-sm font-semibold">{seats}</span>
              <button onClick={() => setSeats(Math.min(activeRide.availableSeats, seats + 1))} className="px-3 py-2 text-neutral-600 font-bold">+</button>
            </div>
            <span className="ml-auto text-base font-bold text-primary-600">₹{activeRide.pricePerSeat * seats}</span>
          </div>
          <button
            onClick={handleBook}
            disabled={booking || booked}
            className={cn(
              'w-full py-3.5 rounded-2xl font-semibold text-sm flex items-center justify-center gap-2 transition-all',
              booked ? 'bg-green-500 text-white' : 'bg-primary-600 text-white active:bg-primary-700'
            )}
          >
            {booking ? (
              <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : booked ? (
              'Booked! Redirecting…'
            ) : (
              <>Book {seats} Seat{seats > 1 ? 's' : ''}</>
            )}
          </button>
        </div>
      )}

      {isOwner && (
        <div className="p-4 bg-white border-t border-neutral-100">
          <p className="text-center text-sm text-neutral-500 font-medium">This is your published ride</p>
        </div>
      )}
    </div>
  )
}

function DetailTile({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="bg-white rounded-2xl p-4 shadow-sm flex items-start gap-2">
      <div className="mt-0.5">{icon}</div>
      <div>
        <p className="text-xs text-neutral-400">{label}</p>
        <p className="text-sm font-semibold text-neutral-900">{value}</p>
      </div>
    </div>
  )
}
