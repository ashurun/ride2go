/**
 * Payment and financial domain types
 */

export type PaymentMethod = 'cash' | 'upi' | 'card' | 'wallet' | 'corporate'

export type PaymentStatus =
  | 'pending'
  | 'processing'
  | 'completed'
  | 'failed'
  | 'refunded'
  | 'partially_refunded'

export type TransactionType =
  | 'ride_payment'
  | 'wallet_topup'
  | 'refund'
  | 'driver_payout'
  | 'cancellation_fee'
  | 'tip'
  | 'adjustment'

// ── Transaction ──────────────────────────────────────────────────────────────

export interface Transaction {
  readonly id: string
  userId: string
  rideId?: string
  type: TransactionType
  method: PaymentMethod
  amount: number
  currency: string // ISO 4217
  status: PaymentStatus
  gatewayTransactionId?: string
  gatewayProvider?: 'razorpay' | 'stripe' | 'mock'
  description: string
  metadata?: Record<string, unknown>
  createdAt: string
  updatedAt: string
  completedAt?: string
}

// ── Wallet ────────────────────────────────────────────────────────────────────

export interface Wallet {
  readonly id: string
  userId: string
  balance: number
  currency: string
  isActive: boolean
  updatedAt: string
}

export interface WalletTopupRequest {
  amount: number
  paymentMethod: Exclude<PaymentMethod, 'cash' | 'wallet'>
}

// ── Payout (Driver) ───────────────────────────────────────────────────────────

export interface DriverPayout {
  readonly id: string
  driverId: string
  amount: number
  currency: string
  status: 'pending' | 'processing' | 'completed' | 'failed'
  bankAccountLast4?: string
  upiId?: string
  transferReference?: string
  periodStart: string
  periodEnd: string
  ridesCount: number
  createdAt: string
  completedAt?: string
}

// ── Card ──────────────────────────────────────────────────────────────────────

export interface SavedCard {
  readonly id: string
  last4: string
  brand: 'visa' | 'mastercard' | 'rupay' | 'amex' | 'other'
  expiryMonth: number
  expiryYear: number
  isDefault: boolean
  gatewayCardId: string // Token from payment gateway (never store raw card)
}

// ── Coupon ────────────────────────────────────────────────────────────────────

export interface Coupon {
  readonly id: string
  code: string
  type: 'percentage' | 'flat_amount' | 'free_ride'
  value: number // % or amount
  minRideAmount?: number
  maxDiscountAmount?: number
  expiryDate: string
  usageLimit: number
  usedCount: number
  isActive: boolean
}
