/**
 * Geographic and location domain types
 * PostGIS-aligned coordinate types
 */

// ── Core Geo ────────────────────────────────────────────────────────────────

export interface Coordinates {
  lat: number // -90 to 90
  lng: number // -180 to 180
}

export interface GeoPoint {
  type: 'Point'
  coordinates: [number, number] // [longitude, latitude] — GeoJSON order!
}

export interface BoundingBox {
  southwest: Coordinates
  northeast: Coordinates
}

// ── Driver Location (real-time) ──────────────────────────────────────────────

export interface DriverLocation {
  driverId: string
  coordinates: Coordinates
  heading: number // 0-360 degrees (north = 0)
  speed: number // km/h
  accuracy: number // meters
  timestamp: string // ISO 8601
  isOnline: boolean
}

// ── Location Update (WebSocket payload) ─────────────────────────────────────

export interface LocationUpdate {
  lat: number
  lng: number
  heading?: number
  speed?: number
  accuracy?: number
  timestamp: number // Unix ms
}

// ── Address / Geocoding ──────────────────────────────────────────────────────

export interface Address {
  formatted: string // "123 Main St, Mumbai, Maharashtra 400001"
  street?: string
  neighborhood?: string
  city: string
  state: string
  country: string
  postalCode?: string
  placeId?: string // Google Places ID
}

export interface SearchResult {
  placeId: string
  name: string
  address: Address
  location: Coordinates
  distance?: number // meters from query point
  types: PlaceType[]
}

export type PlaceType =
  | 'airport'
  | 'train_station'
  | 'bus_station'
  | 'hospital'
  | 'hotel'
  | 'restaurant'
  | 'shopping_mall'
  | 'park'
  | 'home'
  | 'work'
  | 'point_of_interest'
  | 'street_address'

// ── Route / Navigation ────────────────────────────────────────────────────────

export interface RouteInfo {
  distanceKm: number
  durationMinutes: number
  polyline: string // Encoded polyline
  steps?: RouteStep[]
  warnings?: string[]
  trafficCondition: 'light' | 'moderate' | 'heavy'
}

export interface RouteStep {
  instruction: string
  distanceKm: number
  durationMinutes: number
  startLocation: Coordinates
  endLocation: Coordinates
  maneuver?: string
}

// ── Zone / Geofence ──────────────────────────────────────────────────────────

export interface Zone {
  readonly id: string
  name: string
  city: string
  polygon: Coordinates[] // Polygon vertices
  type: ZoneType
  isActive: boolean
}

export type ZoneType =
  | 'surge_zone'
  | 'restricted_zone' // No pickups/dropoffs
  | 'airport_zone' // Special pricing
  | 'service_zone' // Operating area
