import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Car, Clock, Users, ChevronRight } from 'lucide-react'
import { AppLayout } from '@/components/layouts/AppLayout'
import { api } from '@/services/api'
import type { PublishedRide } from '@/types'

import { cn } from '@/utils/cn'

const stagger = { animate: { transition: { staggerChildren: 0.07 } } }
const item = { initial: { opacity: 0, y: 12 }, animate: { opacity: 1, y: 0, transition: { duration: 0.25 } } }

function RideRow({ ride, label, onPress }: { ride: PublishedRide; label?: string; onPress: () => void }) {
  const dep = new Date(ride.departureTime)
  return (
    <motion.div variants={item}>
      <button onClick={onPress} className="w-full bg-white rounded-2xl border border-neutral-100 shadow-sm p-4 text-left active:scale-[0.99] transition-transform">
        <div className="flex items-start justify-between mb-2">
          <div className="flex-1">
            <div className="flex items-center gap-1.5 mb-0.5">
              <div className="w-2 h-2 rounded-full bg-green-500" />
              <p className="text-sm font-semibold text-neutral-900">{ride.from.city || ride.from.address}</p>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-2 h-2 rounded-full bg-red-500" />
              <p className="text-sm font-semibold text-neutral-900">{ride.to.city || ride.to.address}</p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-base font-bold text-primary-600">₹{ride.pricePerSeat}</p>
            <p className="text-xs text-neutral-400">/seat</p>
          </div>
        </div>
        <div className="flex items-center gap-3 text-xs text-neutral-500 pt-2 border-t border-neutral-100">
          <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" />{dep.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })} · {dep.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true })}</span>
          <span className="flex items-center gap-1"><Users className="w-3.5 h-3.5" />{ride.availableSeats}/{ride.totalSeats}</span>
          {label && <span className={cn('ml-auto text-xs font-semibold px-2 py-0.5 rounded-full', label === 'Published' ? 'bg-primary-50 text-primary-600' : 'bg-green-50 text-green-600')}>{label}</span>}
          <ChevronRight className="w-3.5 h-3.5 ml-auto" />
        </div>
      </button>
    </motion.div>
  )
}

export function MyRidesPage(): JSX.Element {
  const navigate = useNavigate()
  const [tab, setTab] = useState<'published' | 'booked'>('published')
  const [published, setPublished] = useState<PublishedRide[]>([])
  const [booked, setBooked] = useState<PublishedRide[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.rides.getMyRides().then((res) => {
      if (res.success && res.data) {
        setPublished(res.data.published)
        setBooked(res.data.booked)
      }
      setLoading(false)
    })
  }, [])

  const rides = tab === 'published' ? published : booked

  return (
    <AppLayout>
      <div className="max-w-lg mx-auto min-h-screen">
        {/* Header */}
        <div className="bg-white px-5 pt-10 pb-0 border-b border-neutral-100">
          <h1 className="text-xl font-bold text-neutral-900 mb-4">My Rides</h1>
          <div className="flex gap-1">
            {(['published', 'booked'] as const).map((t) => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={cn(
                  'flex-1 py-2.5 text-sm font-semibold rounded-t-xl border-b-2 transition-all',
                  tab === t ? 'text-primary-600 border-primary-600' : 'text-neutral-400 border-transparent'
                )}
              >
                {t === 'published' ? 'Published' : 'Booked'}
              </button>
            ))}
          </div>
        </div>

        <div className="p-4">
          {loading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => <div key={i} className="h-20 bg-neutral-100 rounded-2xl animate-pulse" />)}
            </div>
          ) : rides.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <Car className="w-12 h-12 text-neutral-300 mb-3" />
              <p className="text-neutral-500 font-medium">No {tab} rides yet</p>
              {tab === 'published' && (
                <button onClick={() => navigate('/publish')} className="mt-4 px-5 py-2.5 bg-primary-600 text-white text-sm font-semibold rounded-xl">
                  Publish a Ride
                </button>
              )}
            </div>
          ) : (
            <motion.div className="space-y-3" variants={stagger} initial="initial" animate="animate">
              {rides.map((r) => (
                <RideRow
                  key={r.id}
                  ride={r}
                  label={tab === 'published' ? 'Published' : 'Booked'}
                  onPress={() => navigate(`/rides/${r.id}`)}
                />
              ))}
            </motion.div>
          )}
        </div>
      </div>
    </AppLayout>
  )
}
