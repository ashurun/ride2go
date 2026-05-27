import { create } from 'zustand'
import type { PublishRideDraft, Location, SeatPreference } from '@/types'

const DEFAULT_DRAFT: PublishRideDraft = {
  from: null,
  to: null,
  departureTime: '',
  totalSeats: 2,
  pricePerSeat: 200,
  seatPreference: 'any',
  vehicle: '',
  notes: '',
}

interface PublishState {
  draft: PublishRideDraft
  step: 'route' | 'details' | 'preview'

  setFrom: (loc: Location | null) => void
  setTo: (loc: Location | null) => void
  setDepartureTime: (t: string) => void
  setTotalSeats: (n: number) => void
  setPricePerSeat: (n: number) => void
  setSeatPreference: (p: SeatPreference) => void
  setVehicle: (v: string) => void
  setNotes: (n: string) => void
  setStep: (s: PublishState['step']) => void
  resetDraft: () => void
}

export const publishStore = create<PublishState>((set) => ({
  draft: { ...DEFAULT_DRAFT },
  step: 'route',

  setFrom: (loc) => set((s) => ({ draft: { ...s.draft, from: loc } })),
  setTo: (loc) => set((s) => ({ draft: { ...s.draft, to: loc } })),
  setDepartureTime: (t) => set((s) => ({ draft: { ...s.draft, departureTime: t } })),
  setTotalSeats: (n) => set((s) => ({ draft: { ...s.draft, totalSeats: n } })),
  setPricePerSeat: (n) => set((s) => ({ draft: { ...s.draft, pricePerSeat: n } })),
  setSeatPreference: (p) => set((s) => ({ draft: { ...s.draft, seatPreference: p } })),
  setVehicle: (v) => set((s) => ({ draft: { ...s.draft, vehicle: v } })),
  setNotes: (n) => set((s) => ({ draft: { ...s.draft, notes: n } })),
  setStep: (step) => set({ step }),
  resetDraft: () => set({ draft: { ...DEFAULT_DRAFT }, step: 'route' }),
}))
