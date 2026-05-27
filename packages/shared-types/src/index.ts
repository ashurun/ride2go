/**
 * @ride2go/types — Shared TypeScript types for all Ride2Go applications
 * Single source of truth for all domain types across passenger, driver, and admin apps.
 *
 * @example
 * import type { User, Ride, FareEstimate, Coordinates } from '@ride2go/types'
 */

// ── Domain types (use these — full, precise, production-grade) ───────────────
export type * from './user.types'
export type * from './ride.types'
export type * from './geo.types'
export type * from './payment.types'
export type * from './api.types'

// ── Socket event map (kept for socket.io generics) ──────────────────────────
export interface ServerToClientEvents {
  'ride:status_changed': (data: import('./api.types').WsRideStatusPayload) => void
  'ride:eta_update': (data: import('./api.types').WsEtaPayload) => void
  'driver:location_update': (data: import('./api.types').WsDriverLocationPayload) => void
  'ride:request_incoming': (data: import('./api.types').WsRideRequestPayload) => void
  'ride:new_message': (data: import('./api.types').WsChatMessagePayload) => void
  notification: (data: Record<string, unknown>) => void
}

export interface ClientToServerEvents {
  'driver:location_update': (data: import('./geo.types').LocationUpdate) => void
  'ride:accept': (data: { rideId: string }) => void
  'ride:decline': (data: { rideId: string; reason: string }) => void
  'ride:message': (data: { rideId: string; message: string }) => void
  'sos:alert': (data: { rideId: string; location: import('./geo.types').Coordinates }) => void
}
