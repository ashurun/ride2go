import axios, { AxiosInstance, AxiosError, InternalAxiosRequestConfig } from 'axios'
import { authStore } from '@/stores/authStore'
import type {
  ApiError, ApiResponse, PaginatedResponse,
  PublishedRide, RidePassenger, LocationSuggestion, Location,
  PublishRideDraft, User, AuthTokens,
} from '@/types'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api'

/* ─── Axios client ──────────────────────────────────────────────── */

interface CustomAxiosRequestConfig extends InternalAxiosRequestConfig {
  _retry?: boolean
}

const createApiClient = (): AxiosInstance => {
  const client = axios.create({ baseURL: API_BASE_URL, timeout: 30000, headers: { 'Content-Type': 'application/json' } })

  client.interceptors.request.use((config: CustomAxiosRequestConfig) => {
    const token = authStore.getState().token
    if (token) config.headers.Authorization = `Bearer ${token}`
    return config
  })

  client.interceptors.response.use(
    (r) => r,
    async (error: AxiosError) => {
      const config = error.config as CustomAxiosRequestConfig
      if (error.response?.status === 401 && !config?._retry) {
        config._retry = true
        try {
          const rt = authStore.getState().refreshToken
          if (!rt) { authStore.getState().logout(); return Promise.reject(error) }
          const { data } = await axios.post(`${API_BASE_URL}/auth/refresh`, { refreshToken: rt }, { timeout: 5000 })
          authStore.getState().setTokens(data.data.accessToken, rt)
          if (config.headers) config.headers.Authorization = `Bearer ${data.data.accessToken}`
          return client(config)
        } catch {
          authStore.getState().logout()
          return Promise.reject(error)
        }
      }
      return Promise.reject(error)
    }
  )
  return client
}

export const apiClient = createApiClient()

function formatError(error: AxiosError): ApiError {
  const r = error.response?.data as Record<string, unknown> | undefined
  return {
    statusCode: error.response?.status || 500,
    message: (r?.message as string) || error.message || 'An error occurred',
    code: (r?.code as string) || 'UNKNOWN_ERROR',
  }
}

/* ─── Dev mock helpers ─────────────────────────────────────────── */

const delay = (ms = 700) => new Promise((r) => setTimeout(r, ms))
const IS_DEV = import.meta.env.DEV

const MOCK_USER: User = {
  id: 'u-demo-1',
  phone: '+91 98765 43210',
  firstName: 'Demo',
  lastName: 'User',
  email: 'demo@ride2go.com',
  rating: 4.8,
  totalRides: 12,
  totalPublished: 7,
  createdAt: new Date().toISOString(),
}

const MOCK_TOKENS: AuthTokens = {
  accessToken: 'mock-access-token',
  refreshToken: 'mock-refresh-token',
  expiresIn: 3600,
}

const DELHI: Location = { latitude: 28.6139, longitude: 77.2090, address: 'New Delhi, Delhi', city: 'New Delhi' }
const MATHURA: Location = { latitude: 27.4924, longitude: 77.6737, address: 'Mathura, Uttar Pradesh', city: 'Mathura' }
const AGRA: Location = { latitude: 27.1767, longitude: 78.0081, address: 'Agra, Uttar Pradesh', city: 'Agra' }
const JAIPUR: Location = { latitude: 26.9124, longitude: 75.7873, address: 'Jaipur, Rajasthan', city: 'Jaipur' }
const CHANDIGARH: Location = { latitude: 30.7333, longitude: 76.7794, address: 'Chandigarh', city: 'Chandigarh' }

const tomorrow = (h: number) => {
  const d = new Date(); d.setDate(d.getDate() + 1); d.setHours(h, 0, 0, 0); return d.toISOString()
}

const mockPassenger = (userId: string, name: string): RidePassenger => ({
  id: `bp-${userId}`,
  userId,
  user: { id: userId, firstName: name.split(' ')[0], lastName: name.split(' ')[1] ?? '', profilePhoto: undefined, rating: 4.6 },
  seatsBooked: 1,
  status: 'confirmed',
  bookedAt: new Date().toISOString(),
})

const MOCK_RIDES: PublishedRide[] = [
  {
    id: 'ride-1',
    publisherId: 'u-rahul',
    publisher: { id: 'u-rahul', firstName: 'Rahul', lastName: 'Kumar', profilePhoto: undefined, rating: 4.9, totalPublished: 23 },
    from: DELHI, to: MATHURA,
    departureTime: tomorrow(8),
    totalSeats: 3, availableSeats: 2, pricePerSeat: 250,
    seatPreference: 'any',
    passengers: [mockPassenger('u-p1', 'Anjali Singh')],
    status: 'upcoming', distance: 147, estimatedDuration: 155,
    vehicle: 'Honda City • White • DL-3C-AB-1234',
    createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
  },
  {
    id: 'ride-2',
    publisherId: 'u-priya',
    publisher: { id: 'u-priya', firstName: 'Priya', lastName: 'Sharma', profilePhoto: undefined, rating: 4.7, totalPublished: 15 },
    from: DELHI, to: AGRA,
    departureTime: tomorrow(9),
    totalSeats: 4, availableSeats: 3, pricePerSeat: 350,
    seatPreference: 'window',
    passengers: [mockPassenger('u-p2', 'Vikram Nair')],
    status: 'upcoming', distance: 233, estimatedDuration: 235,
    vehicle: 'Maruti Swift • Red • DL-8C-XY-5678',
    createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
  },
  {
    id: 'ride-3',
    publisherId: 'u-amit',
    publisher: { id: 'u-amit', firstName: 'Amit', lastName: 'Verma', profilePhoto: undefined, rating: 4.6, totalPublished: 8 },
    from: DELHI, to: JAIPUR,
    departureTime: tomorrow(6),
    totalSeats: 2, availableSeats: 1, pricePerSeat: 450,
    seatPreference: 'any',
    passengers: [mockPassenger('u-p3', 'Sneha Patel')],
    status: 'upcoming', distance: 281, estimatedDuration: 285,
    vehicle: 'Toyota Innova • Silver • DL-1C-MN-9012',
    notes: 'Non-AC. Music lover preferred 🎵',
    createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
  },
  {
    id: 'ride-4',
    publisherId: 'u-kavya',
    publisher: { id: 'u-kavya', firstName: 'Kavya', lastName: 'Reddy', profilePhoto: undefined, rating: 5.0, totalPublished: 31 },
    from: DELHI, to: CHANDIGARH,
    departureTime: tomorrow(7),
    totalSeats: 3, availableSeats: 3, pricePerSeat: 400,
    seatPreference: 'any',
    passengers: [],
    status: 'upcoming', distance: 260, estimatedDuration: 270,
    vehicle: 'Hyundai Creta • Blue • HR-26-AB-3456',
    createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
  },
]

const MOCK_LOCATIONS: LocationSuggestion[] = [
  { placeId: 'delhi', mainText: 'New Delhi', secondaryText: 'Delhi', description: 'New Delhi, Delhi', location: DELHI },
  { placeId: 'mathura', mainText: 'Mathura', secondaryText: 'Uttar Pradesh', description: 'Mathura, Uttar Pradesh', location: MATHURA },
  { placeId: 'agra', mainText: 'Agra', secondaryText: 'Uttar Pradesh', description: 'Agra, Uttar Pradesh', location: AGRA },
  { placeId: 'jaipur', mainText: 'Jaipur', secondaryText: 'Rajasthan', description: 'Jaipur, Rajasthan', location: JAIPUR },
  { placeId: 'chandigarh', mainText: 'Chandigarh', secondaryText: 'Punjab', description: 'Chandigarh', location: CHANDIGARH },
  { placeId: 'lucknow', mainText: 'Lucknow', secondaryText: 'Uttar Pradesh', description: 'Lucknow, Uttar Pradesh', location: { latitude: 26.8467, longitude: 80.9462, address: 'Lucknow, Uttar Pradesh', city: 'Lucknow' } },
  { placeId: 'mumbai', mainText: 'Mumbai', secondaryText: 'Maharashtra', description: 'Mumbai, Maharashtra', location: { latitude: 19.0760, longitude: 72.8777, address: 'Mumbai, Maharashtra', city: 'Mumbai' } },
]

/* ─── API ──────────────────────────────────────────────────────── */

export const api = {
  /* Auth */
  auth: {
    login: async (phone: string): Promise<ApiResponse<{ otp: string }>> => {
      if (IS_DEV) { await delay(); return { success: true, data: { otp: '1234' } } }
      try { return (await apiClient.post('/auth/login', { phone })).data } catch (e) { throw formatError(e as AxiosError) }
    },

    verifyOtp: async (phone: string, _otp: string): Promise<ApiResponse<{ user: User; tokens: AuthTokens }>> => {
      if (IS_DEV) { await delay(); return { success: true, data: { user: { ...MOCK_USER, phone }, tokens: MOCK_TOKENS } } }
      try { return (await apiClient.post('/auth/verify-otp', { phone, otp: _otp })).data } catch (e) { throw formatError(e as AxiosError) }
    },

    logout: async (): Promise<ApiResponse<void>> => {
      if (IS_DEV) { await delay(300); return { success: true } }
      try { return (await apiClient.post('/auth/logout')).data } catch (e) { throw formatError(e as AxiosError) }
    },
  },

  /* Rides feed */
  rides: {
    getFeed: async (params?: { lat?: number; lng?: number; from?: string; to?: string; date?: string }): Promise<ApiResponse<PaginatedResponse<PublishedRide>>> => {
      if (IS_DEV) {
        await delay()
        let rides = [...MOCK_RIDES]
        if (params?.from) rides = rides.filter(r => r.from.city?.toLowerCase().includes(params.from!.toLowerCase()) || r.from.address.toLowerCase().includes(params.from!.toLowerCase()))
        if (params?.to) rides = rides.filter(r => r.to.city?.toLowerCase().includes(params.to!.toLowerCase()) || r.to.address.toLowerCase().includes(params.to!.toLowerCase()))
        return { success: true, data: { data: rides, total: rides.length, page: 1, pageSize: 20, hasMore: false } }
      }
      try { return (await apiClient.get('/rides/feed', { params })).data } catch (e) { throw formatError(e as AxiosError) }
    },

    getById: async (rideId: string): Promise<ApiResponse<PublishedRide>> => {
      if (IS_DEV) {
        await delay(400)
        const ride = MOCK_RIDES.find(r => r.id === rideId)
        if (ride) return { success: true, data: ride }
        return { success: false, error: { statusCode: 404, message: 'Ride not found', code: 'NOT_FOUND' } }
      }
      try { return (await apiClient.get(`/rides/${rideId}`)).data } catch (e) { throw formatError(e as AxiosError) }
    },

    publish: async (draft: PublishRideDraft): Promise<ApiResponse<PublishedRide>> => {
      if (IS_DEV) {
        await delay()
        const newRide: PublishedRide = {
          id: `ride-${Date.now()}`,
          publisherId: MOCK_USER.id,
          publisher: { id: MOCK_USER.id, firstName: MOCK_USER.firstName, lastName: MOCK_USER.lastName, profilePhoto: undefined, rating: MOCK_USER.rating, totalPublished: MOCK_USER.totalPublished },
          from: draft.from!,
          to: draft.to!,
          departureTime: draft.departureTime,
          totalSeats: draft.totalSeats,
          availableSeats: draft.totalSeats,
          pricePerSeat: draft.pricePerSeat,
          seatPreference: draft.seatPreference,
          passengers: [],
          status: 'upcoming',
          distance: Math.round(Math.random() * 200 + 100),
          estimatedDuration: Math.round(Math.random() * 200 + 90),
          vehicle: draft.vehicle,
          notes: draft.notes,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        }
        MOCK_RIDES.unshift(newRide)
        return { success: true, data: newRide }
      }
      try { return (await apiClient.post('/rides/publish', draft)).data } catch (e) { throw formatError(e as AxiosError) }
    },

    bookSeat: async (rideId: string, seats: number): Promise<ApiResponse<RidePassenger>> => {
      if (IS_DEV) {
        await delay()
        const ride = MOCK_RIDES.find(r => r.id === rideId)
        if (!ride) return { success: false, error: { statusCode: 404, message: 'Ride not found', code: 'NOT_FOUND' } }
        if (ride.availableSeats < seats) return { success: false, error: { statusCode: 400, message: 'Not enough seats', code: 'INSUFFICIENT_SEATS' } }
        const booking = mockPassenger(MOCK_USER.id, `${MOCK_USER.firstName} ${MOCK_USER.lastName}`)
        booking.seatsBooked = seats
        ride.passengers.push(booking)
        ride.availableSeats -= seats
        return { success: true, data: booking }
      }
      try { return (await apiClient.post(`/rides/${rideId}/book`, { seats })).data } catch (e) { throw formatError(e as AxiosError) }
    },

    cancel: async (rideId: string): Promise<ApiResponse<void>> => {
      if (IS_DEV) { await delay(); return { success: true } }
      try { return (await apiClient.post(`/rides/${rideId}/cancel`)).data } catch (e) { throw formatError(e as AxiosError) }
    },

    getMyRides: async (): Promise<ApiResponse<{ published: PublishedRide[]; booked: PublishedRide[] }>> => {
      if (IS_DEV) {
        await delay()
        return { success: true, data: { published: MOCK_RIDES.slice(0, 2), booked: MOCK_RIDES.slice(2, 4) } }
      }
      try { return (await apiClient.get('/rides/my-rides')).data } catch (e) { throw formatError(e as AxiosError) }
    },
  },

  /* Location search */
  locations: {
    search: async (query: string): Promise<ApiResponse<LocationSuggestion[]>> => {
      if (IS_DEV) {
        await delay(400)
        const q = query.toLowerCase()
        const filtered = MOCK_LOCATIONS.filter(l =>
          l.mainText.toLowerCase().includes(q) ||
          l.secondaryText?.toLowerCase().includes(q) ||
          l.description.toLowerCase().includes(q)
        )
        return { success: true, data: filtered.length ? filtered : MOCK_LOCATIONS.slice(0, 4) }
      }
      try { return (await apiClient.get('/locations/search', { params: { q: query } })).data } catch (e) { throw formatError(e as AxiosError) }
    },

    reverseGeocode: async (lat: number, lng: number): Promise<ApiResponse<Location>> => {
      if (IS_DEV) {
        await delay(600)
        return { success: true, data: { latitude: lat, longitude: lng, address: 'Current Location (New Delhi, Delhi)', city: 'New Delhi' } }
      }
      try { return (await apiClient.get('/locations/reverse-geocode', { params: { lat, lng } })).data } catch (e) { throw formatError(e as AxiosError) }
    },
  },

  /* User */
  user: {
    getProfile: async (): Promise<ApiResponse<User>> => {
      if (IS_DEV) { await delay(300); return { success: true, data: MOCK_USER } }
      try { return (await apiClient.get('/users/profile')).data } catch (e) { throw formatError(e as AxiosError) }
    },
  },
}
