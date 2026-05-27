/**
 * User and authentication domain types
 * Used across passenger, driver, and admin apps
 */

// ── Enums ──────────────────────────────────────────────────────────────────

export type UserRole = 'passenger' | 'driver' | 'admin' | 'super_admin'

export type AccountStatus =
  | 'pending_verification'
  | 'active'
  | 'suspended'
  | 'banned'
  | 'deactivated'

export type VerificationStatus = 'not_submitted' | 'pending' | 'approved' | 'rejected'

export type Gender = 'male' | 'female' | 'other' | 'prefer_not_to_say'

// ── Core User ──────────────────────────────────────────────────────────────

export interface User {
  readonly id: string // UUID
  phone: string
  email?: string
  name: string
  avatar?: string
  role: UserRole
  status: AccountStatus
  gender?: Gender
  dateOfBirth?: string // ISO 8601 date
  createdAt: string // ISO 8601 datetime
  updatedAt: string
  lastActiveAt?: string
}

// ── Driver Profile ──────────────────────────────────────────────────────────

export interface DriverDocument {
  type: 'driving_license' | 'vehicle_rc' | 'insurance' | 'profile_photo' | 'permit'
  url: string
  expiryDate?: string
  verificationStatus: VerificationStatus
  rejectionReason?: string
  uploadedAt: string
}

export interface DriverProfile {
  readonly userId: string
  licenseNumber: string
  licenseExpiry: string
  aadharNumber?: string // Encrypted
  bankAccountNumber?: string // Encrypted
  bankIfscCode?: string
  upiId?: string
  averageRating: number
  totalRides: number
  acceptanceRate: number // 0-100
  completionRate: number // 0-100
  isOnline: boolean
  isVerified: boolean
  verificationStatus: VerificationStatus
  documents: DriverDocument[]
  joinedAt: string
}

// ── Vehicle ─────────────────────────────────────────────────────────────────

export type VehicleType = 'mini' | 'sedan' | 'suv' | 'luxury' | 'bike'

export type VehicleStatus = 'active' | 'inactive' | 'under_inspection'

export interface Vehicle {
  readonly id: string
  ownerId: string
  type: VehicleType
  make: string // e.g., "Maruti"
  model: string // e.g., "Swift Dzire"
  year: number
  color: string
  licensePlate: string // Unique
  seatingCapacity: number
  features: VehicleFeature[]
  status: VehicleStatus
  registrationExpiry: string
  lastInspectionDate?: string
  photos: string[]
}

export type VehicleFeature =
  | 'ac'
  | 'non_ac'
  | 'pet_friendly'
  | 'wheelchair_accessible'
  | 'child_seat'
  | 'extra_luggage'
  | 'charging_port'
  | 'wifi'

// ── Preferences ────────────────────────────────────────────────────────────

export interface PassengerPreferences {
  preferredPaymentMethod?: 'cash' | 'upi' | 'card' | 'wallet'
  preferAc: boolean
  preferredVehicleType?: VehicleType
  allowPetFriendly: boolean
  savedPlaces: SavedPlace[]
  notificationSettings: NotificationSettings
}

export interface SavedPlace {
  readonly id: string
  label: 'home' | 'work' | 'custom'
  name: string
  address: string
  location: Coordinates
}

export interface NotificationSettings {
  pushEnabled: boolean
  smsEnabled: boolean
  emailEnabled: boolean
  rideUpdates: boolean
  promotions: boolean
  weeklyReport: boolean
}

// ── Auth Tokens ─────────────────────────────────────────────────────────────

export interface AuthTokens {
  accessToken: string
  refreshToken: string
  tokenType: 'Bearer'
  expiresIn: number // seconds
}

export interface DecodedToken {
  sub: string // user ID
  role: UserRole
  iat: number // issued at
  exp: number // expiry
  jti: string // JWT ID (for revocation)
}
