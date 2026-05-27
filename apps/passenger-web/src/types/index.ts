/* ─── Auth ────────────────────────────────────────────────────── */

export interface User {
  id: string
  phone: string
  firstName: string
  lastName: string
  email: string
  profilePhoto?: string
  rating: number
  totalRides: number
  totalPublished: number
  createdAt: string
}

export interface AuthTokens {
  accessToken: string
  refreshToken: string
  expiresIn: number
}

export interface AuthResponse {
  user: User
  tokens: AuthTokens
}

/* ─── Location ────────────────────────────────────────────────── */

export interface Location {
  latitude: number
  longitude: number
  address: string
  city?: string
  placeId?: string
}

export interface LocationSuggestion {
  placeId: string
  description: string
  mainText: string
  secondaryText?: string
  location: Location
}

/* ─── Carpooling ──────────────────────────────────────────────── */

export type SeatPreference = 'any' | 'window' | 'aisle' | 'front'

export type RideStatus = 'upcoming' | 'in_progress' | 'completed' | 'cancelled'

export type BookingStatus = 'pending' | 'confirmed' | 'cancelled'

export interface RidePassenger {
  id: string
  userId: string
  user: Pick<User, 'id' | 'firstName' | 'lastName' | 'profilePhoto' | 'rating'>
  seatsBooked: number
  status: BookingStatus
  bookedAt: string
}

export interface PublishedRide {
  id: string
  publisherId: string
  publisher: Pick<User, 'id' | 'firstName' | 'lastName' | 'profilePhoto' | 'rating' | 'totalPublished'>
  from: Location
  to: Location
  departureTime: string      // ISO
  totalSeats: number
  availableSeats: number
  pricePerSeat: number       // ₹
  seatPreference: SeatPreference
  passengers: RidePassenger[]
  status: RideStatus
  distance: number           // km
  estimatedDuration: number  // minutes
  vehicle?: string           // e.g. "Honda City • White"
  notes?: string
  createdAt: string
  updatedAt: string
}

export interface PublishRideDraft {
  from: Location | null
  to: Location | null
  departureTime: string
  totalSeats: number
  pricePerSeat: number
  seatPreference: SeatPreference
  vehicle: string
  notes: string
}

/* ─── API ─────────────────────────────────────────────────────── */

export interface ApiError {
  statusCode: number
  message: string
  code: string
  details?: Record<string, unknown>
}

export interface ApiResponse<T> {
  success: boolean
  data?: T
  error?: ApiError
}

export interface PaginatedResponse<T> {
  data: T[]
  total: number
  page: number
  pageSize: number
  hasMore: boolean
}

/* ─── Socket ──────────────────────────────────────────────────── */

export interface SocketEventMap {
  'ride:location-update': {
    rideId: string
    latitude: number
    longitude: number
    timestamp: string
  }
  'ride:status-update': {
    rideId: string
    status: RideStatus
    timestamp: string
  }
  'ride:passenger-joined': {
    rideId: string
    passenger: RidePassenger
  }
  'ride:passenger-left': {
    rideId: string
    passengerId: string
  }
}
