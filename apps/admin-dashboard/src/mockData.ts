import type { User, Ride, VerificationRequest, Report, DashboardStats, ChartData } from './types'

export const mockStats: DashboardStats = {
  totalUsers: 1284,
  activeRides: 47,
  totalRides: 3892,
  totalRevenue: 1245800,
  pendingVerifications: 23,
  openReports: 8,
  newUsersToday: 34,
  ridesCompletedToday: 126,
}

export const mockChartData: ChartData[] = [
  { date: 'Apr 11', rides: 84, users: 22, revenue: 32400 },
  { date: 'Apr 12', rides: 97, users: 18, revenue: 41200 },
  { date: 'Apr 13', rides: 112, users: 31, revenue: 49800 },
  { date: 'Apr 14', rides: 89, users: 25, revenue: 38600 },
  { date: 'Apr 15', rides: 134, users: 42, revenue: 61200 },
  { date: 'Apr 16', rides: 121, users: 38, revenue: 55400 },
  { date: 'Apr 17', rides: 126, users: 34, revenue: 58800 },
]

export const mockUsers: User[] = [
  { id: 'u1', firstName: 'Arjun', lastName: 'Sharma', phone: '+91 98765 43210', email: 'arjun@gmail.com', rating: 4.8, totalRides: 24, totalPublished: 12, status: 'active', joinedAt: '2024-01-15', verification: { mobile: 'verified', email: 'verified', aadhaar: 'verified', drivingLicense: 'verified', aadhaarNumber: '2345 6789 0123', licenseNumber: 'DL-1234567890' } },
  { id: 'u2', firstName: 'Priya', lastName: 'Patel', phone: '+91 87654 32109', email: 'priya@gmail.com', rating: 4.9, totalRides: 41, totalPublished: 0, status: 'active', joinedAt: '2024-02-03', verification: { mobile: 'verified', email: 'verified', aadhaar: 'pending', drivingLicense: 'unverified' } },
  { id: 'u3', firstName: 'Rahul', lastName: 'Verma', phone: '+91 76543 21098', rating: 3.2, totalRides: 8, totalPublished: 3, status: 'suspended', joinedAt: '2024-03-20', verification: { mobile: 'verified', email: 'unverified', aadhaar: 'verified', drivingLicense: 'pending' } },
  { id: 'u4', firstName: 'Kavya', lastName: 'Reddy', phone: '+91 65432 10987', email: 'kavya@gmail.com', rating: 5.0, totalRides: 67, totalPublished: 31, status: 'active', joinedAt: '2023-11-08', verification: { mobile: 'verified', email: 'verified', aadhaar: 'verified', drivingLicense: 'verified', aadhaarNumber: '9876 5432 1098', licenseNumber: 'HR-9876543210' } },
  { id: 'u5', firstName: 'Amit', lastName: 'Singh', phone: '+91 54321 09876', rating: 4.1, totalRides: 15, totalPublished: 7, status: 'active', joinedAt: '2024-04-01', verification: { mobile: 'verified', email: 'unverified', aadhaar: 'pending', drivingLicense: 'pending', aadhaarNumber: '1234 5678 9012' } },
  { id: 'u6', firstName: 'Sneha', lastName: 'Kumar', phone: '+91 43210 98765', email: 'sneha@gmail.com', rating: 4.6, totalRides: 32, totalPublished: 14, status: 'active', joinedAt: '2024-01-28', verification: { mobile: 'verified', email: 'verified', aadhaar: 'verified', drivingLicense: 'rejected', licenseNumber: 'UP-1234567890' } },
]

export const mockRides: Ride[] = [
  { id: 'r1', publisherId: 'u1', publisherName: 'Arjun Sharma', from: 'New Delhi', to: 'Mathura', departureTime: new Date(Date.now() + 86400000).toISOString(), totalSeats: 4, seatsBooked: 2, pricePerSeat: 350, status: 'scheduled', vehicleModel: 'Honda City', vehicleNumber: 'DL-3C-AB-1234', passengers: ['Priya Patel', 'Sneha Kumar'] },
  { id: 'r2', publisherId: 'u4', publisherName: 'Kavya Reddy', from: 'New Delhi', to: 'Chandigarh', departureTime: new Date(Date.now() + 172800000).toISOString(), totalSeats: 3, seatsBooked: 2, pricePerSeat: 400, status: 'scheduled', vehicleModel: 'Hyundai Creta', vehicleNumber: 'HR-26-AB-3456', passengers: ['Amit Singh', 'Rahul Verma'] },
  { id: 'r3', publisherId: 'u1', publisherName: 'Arjun Sharma', from: 'Mumbai', to: 'Pune', departureTime: new Date(Date.now() - 3600000).toISOString(), totalSeats: 4, seatsBooked: 4, pricePerSeat: 300, status: 'active', vehicleModel: 'Maruti Swift', vehicleNumber: 'MH-02-CD-5678', passengers: ['Kavya Reddy', 'Priya Patel', 'Amit Singh', 'Sneha Kumar'] },
  { id: 'r4', publisherId: 'u6', publisherName: 'Sneha Kumar', from: 'Bangalore', to: 'Mysore', departureTime: new Date(Date.now() - 86400000).toISOString(), totalSeats: 3, seatsBooked: 0, pricePerSeat: 250, status: 'completed', vehicleModel: 'Tata Nexon', vehicleNumber: 'KA-09-EF-9012', passengers: [] },
  { id: 'r5', publisherId: 'u3', publisherName: 'Rahul Verma', from: 'Jaipur', to: 'Agra', departureTime: new Date(Date.now() + 259200000).toISOString(), totalSeats: 4, seatsBooked: 1, pricePerSeat: 320, status: 'cancelled', vehicleModel: 'Suzuki Baleno', vehicleNumber: 'RJ-14-GH-3456', passengers: ['Priya Patel'] },
]

export const mockVerifications: VerificationRequest[] = [
  { id: 'v1', userId: 'u2', userName: 'Priya Patel', userPhone: '+91 87654 32109', type: 'aadhaar', documentNumber: '4567 8901 2345', documentName: 'Priya Rajesh Patel', submittedAt: new Date(Date.now() - 3600000 * 2).toISOString(), status: 'pending' },
  { id: 'v2', userId: 'u5', userName: 'Amit Singh', userPhone: '+91 54321 09876', type: 'aadhaar', documentNumber: '1234 5678 9012', documentName: 'Amit Kumar Singh', submittedAt: new Date(Date.now() - 3600000 * 5).toISOString(), status: 'pending' },
  { id: 'v3', userId: 'u5', userName: 'Amit Singh', userPhone: '+91 54321 09876', type: 'driving_license', documentNumber: 'UP-1234567890', documentName: 'Amit Kumar Singh', submittedAt: new Date(Date.now() - 3600000 * 5).toISOString(), status: 'pending' },
  { id: 'v4', userId: 'u3', userName: 'Rahul Verma', userPhone: '+91 76543 21098', type: 'driving_license', documentNumber: 'DL-9876543210', documentName: 'Rahul Kumar Verma', submittedAt: new Date(Date.now() - 3600000 * 8).toISOString(), status: 'pending' },
  { id: 'v5', userId: 'u6', userName: 'Sneha Kumar', userPhone: '+91 43210 98765', type: 'driving_license', documentNumber: 'UP-1234567890', documentName: 'Sneha Anil Kumar', submittedAt: new Date(Date.now() - 3600000 * 24).toISOString(), status: 'rejected', rejectionReason: 'Document unclear, please re-upload' },
]

export const mockReports: Report[] = [
  { id: 'rep1', reporterId: 'u2', reporterName: 'Priya Patel', reportedId: 'u3', reportedName: 'Rahul Verma', rideId: 'r5', reason: 'Rude behaviour', description: 'Driver was extremely rude during the journey and used inappropriate language.', status: 'open', createdAt: new Date(Date.now() - 3600000 * 3).toISOString() },
  { id: 'rep2', reporterId: 'u5', reporterName: 'Amit Singh', reportedId: 'u1', reportedName: 'Arjun Sharma', rideId: 'r1', reason: 'No-show', description: 'Driver did not show up at the pickup point and stopped responding to messages.', status: 'investigating', createdAt: new Date(Date.now() - 3600000 * 12).toISOString() },
  { id: 'rep3', reporterId: 'u4', reporterName: 'Kavya Reddy', reportedId: 'u3', reportedName: 'Rahul Verma', reason: 'Fake profile', description: 'Suspected fake profile — profile photo does not match the actual person.', status: 'open', createdAt: new Date(Date.now() - 86400000).toISOString() },
]
