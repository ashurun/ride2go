import { create } from 'zustand'
import type { Location } from '@/types'

interface RideState {
  pickup: Location | null
  dropoff: Location | null

  setPickup: (location: Location | null) => void
  setDropoff: (location: Location | null) => void
  resetBookingState: () => void
}

export const rideStore = create<RideState>((set) => ({
  pickup: null,
  dropoff: null,

  setPickup: (location) => set({ pickup: location }),
  setDropoff: (location) => set({ dropoff: location }),
  resetBookingState: () => set({ pickup: null, dropoff: null }),
}))
