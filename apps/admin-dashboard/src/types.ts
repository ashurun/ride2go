export type VerificationStatus = 'unverified' | 'pending' | 'verified' | 'rejected'
export type UserStatus = 'active' | 'suspended' | 'banned'
export type RideStatus = 'active' | 'scheduled' | 'completed' | 'cancelled'
export type ReportStatus = 'open' | 'investigating' | 'resolved' | 'dismissed'

export interface User {
  id: string
  firstName: string
  lastName: string
  phone: string
  email?: string
  rating: number
  totalRides: number
  totalPublished: number
  status: UserStatus
  joinedAt: string
  verification: {
    mobile: VerificationStatus
    email: VerificationStatus
    aadhaar: VerificationStatus
    drivingLicense: VerificationStatus
    aadhaarNumber?: string
    licenseNumber?: string
  }
}

export interface Ride {
  id: string
  publisherId: string
  publisherName: string
  from: string
  to: string
  departureTime: string
  totalSeats: number
  seatsBooked: number
  pricePerSeat: number
  status: RideStatus
  vehicleModel: string
  vehicleNumber: string
  passengers: string[]
}

export interface VerificationRequest {
  id: string
  userId: string
  userName: string
  userPhone: string
  type: 'aadhaar' | 'driving_license'
  documentNumber: string
  documentName: string
  submittedAt: string
  status: 'pending' | 'approved' | 'rejected'
  rejectionReason?: string
}

export interface Report {
  id: string
  reporterId: string
  reporterName: string
  reportedId: string
  reportedName: string
  rideId?: string
  reason: string
  description: string
  status: ReportStatus
  createdAt: string
  resolution?: string
}

export interface DashboardStats {
  totalUsers: number
  activeRides: number
  totalRides: number
  totalRevenue: number
  pendingVerifications: number
  openReports: number
  newUsersToday: number
  ridesCompletedToday: number
}

export interface ChartData {
  date: string
  rides: number
  users: number
  revenue: number
}
