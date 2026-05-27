import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Plus, MapPin, Clock, Users, Star, ChevronRight, Search, RefreshCw } from 'lucide-react'
import { AppLayout } from '@/components/layouts/AppLayout'
import { ridesStore } from '@/stores/ridesStore'
import { authStore } from '@/stores/authStore'
import { formatDuration } from '@/utils/formatters'
import type { PublishedRide } from '@/types'
import { cn } from '@/utils/cn'

const stagger = {
  animate: { transition: { staggerChildren: 0.07 } },
}
const item = {
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.3 } },
}

function RideCard({ ride, onPress }: { ride: PublishedRide; onPress: () => void }) {
  const dep = new Date(ride.departureTime)
  const timeStr = dep.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true })
  const dateStr = dep.toLocaleDateString('en-IN', { weekday: 'short', month: 'short', day: 'numeric' })

  return (
    <motion.div variants={item}>
      <button
        onClick={onPress}
        className="w-full bg-white rounded-2xl border border-neutral-100 shadow-sm p-4 text-left active:scale-[0.99] transition-transform"
      >
        {/* Publisher */}
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-full bg-primary-100 flex items-center justify-center text-primary-700 font-bold text-sm">
              {ride.publisher.firstName[0]}
            </div>
            <div>
              <p className="text-sm font-semibold text-neutral-900">
                {ride.publisher.firstName} {ride.publisher.lastName}
              </p>
              <div className="flex items-center gap-1">
                <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
                <span className="text-xs text-neutral-500">{ride.publisher.rating.toFixed(1)}</span>
              </div>
            </div>
          </div>
          <div className="text-right">
            <p className="text-lg font-bold text-primary-600">₹{ride.pricePerSeat}</p>
            <p className="text-xs text-neutral-400">per seat</p>
          </div>
        </div>

        {/* Route */}
        <div className="flex items-start gap-3 mb-3">
          <div className="flex flex-col items-center gap-1 mt-1">
            <div className="w-2.5 h-2.5 rounded-full bg-green-500" />
            <div className="w-px h-8 bg-neutral-200" />
            <div className="w-2.5 h-2.5 rounded-full bg-red-500" />
          </div>
          <div className="flex-1 flex flex-col gap-3">
            <div>
              <p className="text-sm font-medium text-neutral-900">{ride.from.city || ride.from.address}</p>
              <p className="text-xs text-neutral-400 truncate">{ride.from.address}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-neutral-900">{ride.to.city || ride.to.address}</p>
              <p className="text-xs text-neutral-400 truncate">{ride.to.address}</p>
            </div>
          </div>
        </div>

        {/* Meta */}
        <div className="flex items-center gap-3 pt-3 border-t border-neutral-100">
          <div className="flex items-center gap-1 text-neutral-500">
            <Clock className="w-3.5 h-3.5" />
            <span className="text-xs">{dateStr} · {timeStr}</span>
          </div>
          <div className="flex items-center gap-1 text-neutral-500">
            <Users className="w-3.5 h-3.5" />
            <span className="text-xs">{ride.availableSeats} seats left</span>
          </div>
          {ride.estimatedDuration && (
            <div className="flex items-center gap-1 text-neutral-500 ml-auto">
              <span className="text-xs">{formatDuration(ride.estimatedDuration)}</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </div>
          )}
        </div>

        {/* Vehicle */}
        {ride.vehicle && (
          <p className="text-xs text-neutral-400 mt-2 truncate">{ride.vehicle}</p>
        )}
      </button>
    </motion.div>
  )
}

export function HomePage(): JSX.Element {
  const navigate = useNavigate()
  const { feed, isLoading, fetchFeed } = ridesStore()
  const { user } = authStore()
  const [search, setSearch] = useState('')

  useEffect(() => {
    fetchFeed()
  }, [fetchFeed])

  const filtered = search.trim()
    ? feed.filter(
        (r) =>
          r.from.city?.toLowerCase().includes(search.toLowerCase()) ||
          r.to.city?.toLowerCase().includes(search.toLowerCase()) ||
          r.from.address.toLowerCase().includes(search.toLowerCase()) ||
          r.to.address.toLowerCase().includes(search.toLowerCase())
      )
    : feed

  return (
    <AppLayout>
      <div className="max-w-lg mx-auto min-h-screen pb-8">
        {/* Header */}
        <div className="bg-gradient-to-br from-primary-600 to-primary-800 px-5 pt-10 pb-6">
          <div className="flex items-center justify-between mb-5">
            <div>
              <p className="text-primary-200 text-sm">Good {getGreeting()},</p>
              <h1 className="text-white text-xl font-bold">{user?.firstName ?? 'Traveller'} 👋</h1>
            </div>
            <button
              onClick={() => fetchFeed()}
              className="w-9 h-9 rounded-full bg-white/10 flex items-center justify-center text-white active:bg-white/20"
            >
              <RefreshCw className={cn('w-4 h-4', isLoading && 'animate-spin')} />
            </button>
          </div>

          {/* Search bar */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
            <input
              type="text"
              placeholder="Search by city or destination…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-3 bg-white rounded-xl text-sm text-neutral-900 placeholder-neutral-400 focus:outline-none"
            />
          </div>
        </div>

        {/* Feed */}
        <div className="px-4 pt-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-neutral-900">
              {search ? `Results for "${search}"` : 'Available Rides'}
            </h2>
            <span className="text-sm text-neutral-500">{filtered.length} rides</span>
          </div>

          {isLoading && feed.length === 0 ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="bg-white rounded-2xl border border-neutral-100 p-4 animate-pulse">
                  <div className="flex gap-3 mb-3">
                    <div className="w-9 h-9 rounded-full bg-neutral-200" />
                    <div className="flex-1 space-y-1.5">
                      <div className="h-3.5 bg-neutral-200 rounded w-28" />
                      <div className="h-3 bg-neutral-100 rounded w-16" />
                    </div>
                    <div className="h-5 bg-neutral-200 rounded w-12" />
                  </div>
                  <div className="space-y-2">
                    <div className="h-3 bg-neutral-100 rounded w-3/4" />
                    <div className="h-3 bg-neutral-100 rounded w-2/3" />
                  </div>
                </div>
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <MapPin className="w-12 h-12 text-neutral-300 mb-3" />
              <p className="text-neutral-500 font-medium">No rides found</p>
              <p className="text-neutral-400 text-sm mt-1">Try a different search or publish your own</p>
            </div>
          ) : (
            <motion.div className="space-y-3" variants={stagger} initial="initial" animate="animate">
              {filtered.map((ride) => (
                <RideCard
                  key={ride.id}
                  ride={ride}
                  onPress={() => navigate(`/rides/${ride.id}`)}
                />
              ))}
            </motion.div>
          )}
        </div>
      </div>

      {/* Publish FAB */}
      <motion.button
        onClick={() => navigate('/publish')}
        className="fixed bottom-24 right-5 w-14 h-14 bg-primary-600 rounded-full shadow-lg flex items-center justify-center text-white z-40"
        whileHover={{ scale: 1.08 }}
        whileTap={{ scale: 0.94 }}
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ type: 'spring', damping: 12, stiffness: 200, delay: 0.4 }}
      >
        <Plus className="w-6 h-6" />
      </motion.button>
    </AppLayout>
  )
}

function getGreeting(): string {
  const h = new Date().getHours()
  if (h < 12) return 'morning'
  if (h < 17) return 'afternoon'
  return 'evening'
}
