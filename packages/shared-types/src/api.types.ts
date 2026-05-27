/**
 * API response wrapper types and WebSocket event types
 * Consistent API contract across all services
 */

// ── API Response Wrappers ───────────────────────────────────────────────────

export interface ApiResponse<T> {
  success: true
  data: T
  meta?: ApiMeta
}

export interface ApiErrorResponse {
  success: false
  error: {
    code: string // Machine-readable: "INVALID_OTP", "RIDE_NOT_FOUND"
    message: string // Human-readable
    details?: Record<string, string[]> // Field-level validation errors
  }
}

export type ApiResult<T> = ApiResponse<T> | ApiErrorResponse

export interface ApiMeta {
  page?: number
  pageSize?: number
  totalItems?: number
  totalPages?: number
  cursor?: string
}

export interface PaginatedResponse<T> {
  items: T[]
  meta: Required<ApiMeta>
}

// ── WebSocket Event Types ───────────────────────────────────────────────────
// Naming convention: domain:action (e.g., "ride:status_changed")

export type WsEventName =
  | 'driver:location_update'
  | 'driver:online'
  | 'driver:offline'
  | 'ride:status_changed'
  | 'ride:eta_update'
  | 'ride:request_incoming'
  | 'ride:request_expired'
  | 'ride:new_message'
  | 'sos:alert'
  | 'notification:new'

export interface WsEvent<T = unknown> {
  event: WsEventName
  data: T
  timestamp: string
  rideId?: string
}

// ── Specific WebSocket Payloads ──────────────────────────────────────────────

export interface WsDriverLocationPayload {
  driverId: string
  lat: number
  lng: number
  heading: number
  speed: number
}

export interface WsRideStatusPayload {
  rideId: string
  status: string
  updatedAt: string
  message?: string // Human-readable status message
}

export interface WsEtaPayload {
  rideId: string
  etaMinutes: number
  updatedAt: string
}

export interface WsRideRequestPayload {
  rideId: string
  pickupAddress: string
  dropoffAddress: string
  distanceKm: number
  estimatedFare: number
  passengerName: string
  passengerRating: number
  expiresAt: string // ISO 8601 — driver must respond before this
}

export interface WsChatMessagePayload {
  rideId: string
  senderId: string
  senderName: string
  message: string
  sentAt: string
}

// ── HTTP Error Codes ─────────────────────────────────────────────────────────

export type ApiErrorCode =
  // Auth
  | 'UNAUTHORIZED'
  | 'FORBIDDEN'
  | 'INVALID_TOKEN'
  | 'TOKEN_EXPIRED'
  | 'INVALID_OTP'
  | 'OTP_EXPIRED'
  | 'OTP_MAX_ATTEMPTS'
  // User
  | 'USER_NOT_FOUND'
  | 'USER_SUSPENDED'
  | 'USER_BANNED'
  | 'PHONE_ALREADY_EXISTS'
  // Ride
  | 'RIDE_NOT_FOUND'
  | 'RIDE_ALREADY_ACTIVE'
  | 'NO_DRIVERS_AVAILABLE'
  | 'INVALID_RIDE_STATUS'
  | 'INVALID_OTP_FOR_RIDE'
  // Payment
  | 'PAYMENT_FAILED'
  | 'INSUFFICIENT_WALLET_BALANCE'
  | 'INVALID_COUPON'
  // General
  | 'VALIDATION_ERROR'
  | 'INTERNAL_SERVER_ERROR'
  | 'SERVICE_UNAVAILABLE'
  | 'RATE_LIMIT_EXCEEDED'
