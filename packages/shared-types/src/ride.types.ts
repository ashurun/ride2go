/**
 * Ride, booking, and matching domain types
 * The core domain of the platform
 */

import type { Coordinates, GeoPoint } from './geo.types'
import type { VehicleType, Vehicle, User, DriverProfile } from './user.types'

// ── Ride Status State Machine ───────────────────────────────────────────────
//
//   REQUESTED → SEARCHING → DRIVER_ASSIGNED → DRIVER_EN_ROUTE
//             → DRIVER_ARRIVED → OTP_VERIFIED → IN_PROGRESS → COMPLETED
//             → CANCELLED_*
//
export type RideStatus =
  | 'requested'
  | 'searching'
  | 'driver_assigned'
  | 'driver_en_route'
  | 'driver_arrived'
  | 'otp_verified'
  | 'in_progress'
  | 'completed'
  | 'cancelled_passenger'
  | 'cancelled_driver'
  | 'cancelled_system'

export type CancellationReason =
  | 'passenger_no_show'
  | 'driver_no_show'
  | 'changed_plans'
  | 'wrong_pickup'
  | 'driver_behaviour'
  | 'vehicle_condition'
  | 'driver_requested'
  | 'system_timeout'
  | 'payment_failed'
  | 'other'

// ── Location ────────────────────────────────────────────────────────────────

export interface RideLocation {
  coordinates: Coordinates
  address: string
  landmark?: string
  placeId?: string // Google Places ID
}

// ── Fare ────────────────────────────────────────────────────────────────────

export interface FareBreakdown {
  baseFare: number
  distanceFare: number // per km
  timeFare: number // per minute (while in ride)
  waitingCharge: number // per minute (driver waiting at pickup)
  surgeMultiplier: number // 1.0 = normal, 1.5 = 1.5x surge
  surgeAmount: number
  addOns: FareAddOn[]
  discount: number
  couponCode?: string
  subtotal: number
  taxAmount: number
  taxRate: number // e.g., 0.05 for 5%
  totalFare: number
  currency: string // ISO 4217, e.g., "INR"
}

export interface FareAddOn {
  label: string
  amount: number
  reason: 'luggage' | 'toll' | 'late_night' | 'peak_hours' | 'other'
}

export interface FareEstimate {
  vehicleType: VehicleType
  estimatedFare: FareBreakdown
  fareRange: { min: number; max: number }
  estimatedDurationMinutes: number
  estimatedDistanceKm: number
  etaMinutes: number // ETA for driver to arrive
  availableDriversCount: number
}

// ── Ride ─────────────────────────────────────────────────────────────────────

export interface Ride {
  readonly id: string
  passengerId: string
  driverId?: string
  vehicleId?: string

  // Locations
  pickupLocation: RideLocation
  dropoffLocation: RideLocation
  waypoints?: RideLocation[]
  routePolyline?: string // Encoded polyline string

  // Booking details
  vehicleType: VehicleType
  seatsBooked: number
  preferences: RidePreferences

  // Status
  status: RideStatus
  otp?: string // 4-digit OTP for ride start verification

  // Financials
  fareBreakdown: FareBreakdown
  paymentMethod: 'cash' | 'upi' | 'card' | 'wallet'
  paymentStatus: 'pending' | 'collected' | 'failed' | 'refunded'
  paymentId?: string

  // Timestamps
  requestedAt: string
  assignedAt?: string
  driverArrivedAt?: string
  startedAt?: string
  completedAt?: string
  cancelledAt?: string

  // Metrics
  actualDistanceKm?: number
  actualDurationMinutes?: number
  actualFare?: number

  // Cancellation
  cancellationReason?: CancellationReason
  cancellationNote?: string
  cancellationFee?: number

  // Tracking
  driverCurrentLocation?: Coordinates

  // Rating
  passengerRating?: RideRating
  driverRating?: RideRating

  // Metadata
  createdAt: string
  updatedAt: string
}

export interface RidePreferences {
  ac: boolean
  petFriendly: boolean
  extraLuggage: boolean
  quietRide: boolean
  musicPreference?: 'no_preference' | 'no_music' | 'soft' | 'any'
}

// ── Rating ───────────────────────────────────────────────────────────────────

export interface RideRating {
  score: number // 1-5
  tags: RatingTag[]
  comment?: string
  tip?: number
  submittedAt: string
}

export type RatingTag =
  // Positive
  | 'great_driver'
  | 'clean_vehicle'
  | 'on_time'
  | 'friendly'
  | 'safe_driving'
  | 'knew_route'
  // Negative
  | 'rude_behaviour'
  | 'unsafe_driving'
  | 'dirty_vehicle'
  | 'wrong_route'
  | 'late_arrival'
  | 'overcharged'

// ── Booking Request / Response ────────────────────────────────────────────────

export interface CreateRideRequest {
  pickupLocation: RideLocation
  dropoffLocation: RideLocation
  waypoints?: RideLocation[]
  vehicleType: VehicleType
  preferences?: Partial<RidePreferences>
  paymentMethod: 'cash' | 'upi' | 'card' | 'wallet'
  couponCode?: string
}

export interface RideWithUsers extends Ride {
  passenger?: Pick<User, 'id' | 'name' | 'avatar' | 'phone'>
  driver?: Pick<User, 'id' | 'name' | 'avatar' | 'phone'> & {
    profile: Pick<DriverProfile, 'averageRating' | 'totalRides'>
    vehicle: Pick<Vehicle, 'make' | 'model' | 'color' | 'licensePlate' | 'type'>
  }
}
