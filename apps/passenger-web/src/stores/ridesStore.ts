import { create } from 'zustand'
import type { PublishedRide } from '@/types'
import { api } from '@/services/api'

interface RidesState {
  feed: PublishedRide[]
  activeRide: PublishedRide | null
  isLoading: boolean
  error: string | null
  publisherLocation: { latitude: number; longitude: number } | null

  fetchFeed: (params?: { from?: string; to?: string; date?: string; lat?: number; lng?: number }) => Promise<void>
  fetchRide: (rideId: string) => Promise<void>
  bookSeat: (rideId: string, seats: number) => Promise<boolean>
  setPublisherLocation: (loc: { latitude: number; longitude: number }) => void
  clearActiveRide: () => void
}

export const ridesStore = create<RidesState>((set, get) => ({
  feed: [],
  activeRide: null,
  isLoading: false,
  error: null,
  publisherLocation: null,

  fetchFeed: async (params) => {
    set({ isLoading: true, error: null })
    try {
      const res = await api.rides.getFeed(params)
      if (res.success && res.data) set({ feed: res.data.data })
      else set({ error: res.error?.message ?? 'Failed to load rides' })
    } catch {
      set({ error: 'Failed to load rides' })
    } finally {
      set({ isLoading: false })
    }
  },

  fetchRide: async (rideId) => {
    set({ isLoading: true, error: null })
    try {
      const res = await api.rides.getById(rideId)
      if (res.success && res.data) set({ activeRide: res.data })
      else set({ error: res.error?.message ?? 'Ride not found' })
    } catch {
      set({ error: 'Failed to load ride' })
    } finally {
      set({ isLoading: false })
    }
  },

  bookSeat: async (rideId, seats) => {
    try {
      const res = await api.rides.bookSeat(rideId, seats)
      if (res.success) {
        // Refresh the active ride to get updated passenger list
        await get().fetchRide(rideId)
        return true
      }
      return false
    } catch {
      return false
    }
  },

  setPublisherLocation: (loc) => set({ publisherLocation: loc }),

  clearActiveRide: () => set({ activeRide: null, publisherLocation: null }),
}))
