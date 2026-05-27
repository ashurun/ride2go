import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { ArrowLeft, ArrowRight, Check, MapPin, Calendar, Users, IndianRupee, Car, FileText } from 'lucide-react'
import { publishStore } from '@/stores/publishStore'
import { ridesStore } from '@/stores/ridesStore'
import { api } from '@/services/api'
import { LocationSearchInput } from '@/components/map/LocationSearchInput'
import { MapView } from '@/components/map/MapView'
import type { SeatPreference } from '@/types'
import { cn } from '@/utils/cn'

const SEAT_PREFS: { value: SeatPreference; label: string }[] = [
  { value: 'any', label: 'Any seat' },
  { value: 'window', label: 'Window' },
  { value: 'aisle', label: 'Aisle' },
  { value: 'front', label: 'Front' },
]

const slide = {
  initial: { opacity: 0, x: 40 },
  animate: { opacity: 1, x: 0, transition: { duration: 0.25 } },
  exit: { opacity: 0, x: -40, transition: { duration: 0.2 } },
}

function StepDots({ step }: { step: number }) {
  return (
    <div className="flex items-center gap-2">
      {['route', 'details', 'preview'].map((s, i) => (
        <div
          key={s}
          className={cn(
            'rounded-full transition-all duration-300',
            i === step ? 'w-6 h-2 bg-primary-600' : i < step ? 'w-2 h-2 bg-primary-400' : 'w-2 h-2 bg-neutral-300'
          )}
        />
      ))}
    </div>
  )
}

export function PublishRidePage(): JSX.Element {
  const navigate = useNavigate()
  const store = publishStore()
  const { fetchFeed } = ridesStore()
  const [publishing, setPublishing] = useState(false)
  const [published, setPublished] = useState(false)

  const stepIndex = store.step === 'route' ? 0 : store.step === 'details' ? 1 : 2

  const canGoNext = () => {
    if (store.step === 'route') return !!store.draft.from && !!store.draft.to
    if (store.step === 'details') return !!store.draft.departureTime && store.draft.totalSeats > 0 && store.draft.pricePerSeat > 0
    return true
  }

  const handleNext = () => {
    if (store.step === 'route') store.setStep('details')
    else if (store.step === 'details') store.setStep('preview')
  }

  const handlePublish = async () => {
    setPublishing(true)
    const res = await api.rides.publish(store.draft)
    setPublishing(false)
    if (res.success) {
      setPublished(true)
      fetchFeed()
      setTimeout(() => {
        store.resetDraft()
        navigate('/', { replace: true })
      }, 1800)
    }
  }

  if (published) {
    return (
      <div className="min-h-screen bg-white flex flex-col items-center justify-center gap-4 px-6">
        <motion.div
          className="w-20 h-20 rounded-full bg-green-100 flex items-center justify-center"
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', damping: 10, stiffness: 200 }}
        >
          <Check className="w-10 h-10 text-green-600" />
        </motion.div>
        <h2 className="text-xl font-bold text-neutral-900">Ride Published!</h2>
        <p className="text-neutral-500 text-center text-sm">Your ride is now visible to other travellers.</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-neutral-50 flex flex-col max-w-lg mx-auto">
      {/* Header */}
      <div className="bg-white border-b border-neutral-100 px-4 pt-10 pb-4 flex items-center gap-3">
        <button onClick={() => (stepIndex > 0 ? store.setStep((['route', 'details', 'preview'] as const)[stepIndex - 1]) : navigate(-1))} className="w-9 h-9 rounded-full bg-neutral-100 flex items-center justify-center">
          <ArrowLeft className="w-4 h-4 text-neutral-700" />
        </button>
        <div className="flex-1">
          <h1 className="text-base font-bold text-neutral-900">Publish a Ride</h1>
          <p className="text-xs text-neutral-500">{store.step === 'route' ? 'Set your route' : store.step === 'details' ? 'Add trip details' : 'Review & publish'}</p>
        </div>
        <StepDots step={stepIndex} />
      </div>

      {/* Map (route step only) */}
      {store.step === 'route' && (
        <div className="h-44 bg-neutral-100">
          <MapView from={store.draft.from} to={store.draft.to} className="w-full h-full" />
        </div>
      )}

      {/* Steps */}
      <div className="flex-1 overflow-y-auto">
        <AnimatePresence mode="wait">
          {store.step === 'route' && (
            <motion.div key="route" variants={slide} initial="initial" animate="animate" exit="exit" className="p-5 space-y-4">
              <div>
                <label className="text-xs font-semibold text-neutral-500 mb-1.5 block">FROM</label>
                <LocationSearchInput
                  placeholder="Departure city / pickup point"
                  value={store.draft.from}
                  onChange={store.setFrom}
                  showCurrentLocation
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-neutral-500 mb-1.5 block">TO</label>
                <LocationSearchInput
                  placeholder="Destination city"
                  value={store.draft.to}
                  onChange={store.setTo}
                />
              </div>
            </motion.div>
          )}

          {store.step === 'details' && (
            <motion.div key="details" variants={slide} initial="initial" animate="animate" exit="exit" className="p-5 space-y-5">
              {/* Departure time */}
              <div>
                <label className="text-xs font-semibold text-neutral-500 mb-1.5 flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5" /> DEPARTURE
                </label>
                <input
                  type="datetime-local"
                  value={store.draft.departureTime}
                  onChange={(e) => store.setDepartureTime(e.target.value)}
                  className="w-full px-4 py-3 bg-white border border-neutral-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
              </div>

              {/* Seats + Price */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-neutral-500 mb-1.5 flex items-center gap-1">
                    <Users className="w-3.5 h-3.5" /> SEATS
                  </label>
                  <div className="flex items-center bg-white border border-neutral-200 rounded-xl overflow-hidden">
                    <button onClick={() => store.setTotalSeats(Math.max(1, store.draft.totalSeats - 1))} className="px-4 py-3 text-neutral-600 text-lg font-bold active:bg-neutral-50">−</button>
                    <span className="flex-1 text-center text-sm font-semibold">{store.draft.totalSeats}</span>
                    <button onClick={() => store.setTotalSeats(Math.min(8, store.draft.totalSeats + 1))} className="px-4 py-3 text-neutral-600 text-lg font-bold active:bg-neutral-50">+</button>
                  </div>
                </div>
                <div>
                  <label className="text-xs font-semibold text-neutral-500 mb-1.5 flex items-center gap-1">
                    <IndianRupee className="w-3.5 h-3.5" /> PRICE/SEAT
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400 text-sm">₹</span>
                    <input
                      type="number"
                      value={store.draft.pricePerSeat}
                      onChange={(e) => store.setPricePerSeat(Number(e.target.value))}
                      className="w-full pl-7 pr-4 py-3 bg-white border border-neutral-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
                    />
                  </div>
                </div>
              </div>

              {/* Seat preference */}
              <div>
                <label className="text-xs font-semibold text-neutral-500 mb-1.5 block">SEAT PREFERENCE</label>
                <div className="grid grid-cols-4 gap-2">
                  {SEAT_PREFS.map((p) => (
                    <button
                      key={p.value}
                      onClick={() => store.setSeatPreference(p.value)}
                      className={cn(
                        'py-2 rounded-xl text-xs font-medium border transition-all',
                        store.draft.seatPreference === p.value
                          ? 'bg-primary-600 text-white border-primary-600'
                          : 'bg-white text-neutral-600 border-neutral-200'
                      )}
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Vehicle */}
              <div>
                <label className="text-xs font-semibold text-neutral-500 mb-1.5 flex items-center gap-1">
                  <Car className="w-3.5 h-3.5" /> VEHICLE (optional)
                </label>
                <input
                  type="text"
                  placeholder="e.g. Honda City • White • DL-3C-AB-1234"
                  value={store.draft.vehicle}
                  onChange={(e) => store.setVehicle(e.target.value)}
                  className="w-full px-4 py-3 bg-white border border-neutral-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
              </div>

              {/* Notes */}
              <div>
                <label className="text-xs font-semibold text-neutral-500 mb-1.5 flex items-center gap-1">
                  <FileText className="w-3.5 h-3.5" /> NOTES (optional)
                </label>
                <textarea
                  rows={2}
                  placeholder="Any preferences or info for passengers…"
                  value={store.draft.notes}
                  onChange={(e) => store.setNotes(e.target.value)}
                  className="w-full px-4 py-3 bg-white border border-neutral-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 resize-none"
                />
              </div>
            </motion.div>
          )}

          {store.step === 'preview' && (
            <motion.div key="preview" variants={slide} initial="initial" animate="animate" exit="exit" className="p-5 space-y-4">
              <div className="h-40 rounded-2xl overflow-hidden">
                <MapView from={store.draft.from} to={store.draft.to} className="w-full h-full" />
              </div>

              <div className="bg-white rounded-2xl border border-neutral-100 divide-y divide-neutral-100">
                <PreviewRow icon={<MapPin className="w-4 h-4 text-green-500" />} label="From" value={store.draft.from?.address ?? '—'} />
                <PreviewRow icon={<MapPin className="w-4 h-4 text-red-500" />} label="To" value={store.draft.to?.address ?? '—'} />
                <PreviewRow icon={<Calendar className="w-4 h-4 text-primary-500" />} label="Departure" value={store.draft.departureTime ? new Date(store.draft.departureTime).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }) : '—'} />
                <PreviewRow icon={<Users className="w-4 h-4 text-primary-500" />} label="Seats" value={`${store.draft.totalSeats} seats available`} />
                <PreviewRow icon={<IndianRupee className="w-4 h-4 text-primary-500" />} label="Price" value={`₹${store.draft.pricePerSeat} per seat`} />
                {store.draft.vehicle && <PreviewRow icon={<Car className="w-4 h-4 text-primary-500" />} label="Vehicle" value={store.draft.vehicle} />}
                {store.draft.notes && <PreviewRow icon={<FileText className="w-4 h-4 text-primary-500" />} label="Notes" value={store.draft.notes} />}
              </div>

              <p className="text-xs text-neutral-400 text-center">Once published, passengers can see and book your ride.</p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Bottom CTA */}
      <div className="p-4 bg-white border-t border-neutral-100">
        {store.step !== 'preview' ? (
          <button
            onClick={handleNext}
            disabled={!canGoNext()}
            className={cn(
              'w-full py-3.5 rounded-2xl font-semibold text-sm flex items-center justify-center gap-2 transition-all',
              canGoNext()
                ? 'bg-primary-600 text-white active:bg-primary-700'
                : 'bg-neutral-100 text-neutral-400 cursor-not-allowed'
            )}
          >
            Continue <ArrowRight className="w-4 h-4" />
          </button>
        ) : (
          <button
            onClick={handlePublish}
            disabled={publishing}
            className="w-full py-3.5 rounded-2xl bg-primary-600 text-white font-semibold text-sm flex items-center justify-center gap-2 active:bg-primary-700"
          >
            {publishing ? (
              <span className="flex items-center gap-2"><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />Publishing…</span>
            ) : (
              <><Check className="w-4 h-4" /> Publish Ride</>
            )}
          </button>
        )}
      </div>
    </div>
  )
}

function PreviewRow({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="flex items-start gap-3 px-4 py-3">
      <div className="mt-0.5">{icon}</div>
      <div className="flex-1 min-w-0">
        <p className="text-xs text-neutral-400">{label}</p>
        <p className="text-sm font-medium text-neutral-900 break-words">{value}</p>
      </div>
    </div>
  )
}
