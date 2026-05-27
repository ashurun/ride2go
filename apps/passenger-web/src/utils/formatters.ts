import { format, formatDistanceToNow, parseISO } from 'date-fns'

/**
 * Format currency value
 */
export function formatCurrency(
  amount: number,
  currency: string = 'USD',
  locale: string = 'en-US'
): string {
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
  }).format(amount)
}

/**
 * Format distance in kilometers or miles
 */
export function formatDistance(distanceInKm: number, unit: 'km' | 'mi' = 'km'): string {
  if (unit === 'mi') {
    const miles = distanceInKm * 0.621371
    return `${miles.toFixed(1)} mi`
  }
  return `${distanceInKm.toFixed(1)} km`
}

/**
 * Format duration in minutes or hours
 */
export function formatDuration(minutes: number): string {
  if (minutes < 1) {
    return 'Just now'
  }

  if (minutes < 60) {
    return `${Math.round(minutes)} min`
  }

  const hours = Math.floor(minutes / 60)
  const mins = minutes % 60

  if (mins === 0) {
    return `${hours}h`
  }

  return `${hours}h ${mins}m`
}

/**
 * Format date to readable format
 */
export function formatDate(dateString: string, formatStr: string = 'MMM dd, yyyy'): string {
  try {
    const date = parseISO(dateString)
    return format(date, formatStr)
  } catch {
    return 'Invalid date'
  }
}

/**
 * Format date relative to now (e.g., "2 hours ago")
 */
export function formatDateRelative(dateString: string): string {
  try {
    const date = parseISO(dateString)
    return formatDistanceToNow(date, { addSuffix: true })
  } catch {
    return 'Invalid date'
  }
}

/**
 * Format phone number
 */
export function formatPhoneNumber(phone: string): string {
  const cleaned = phone.replace(/\D/g, '')
  if (cleaned.length === 10) {
    return `(${cleaned.slice(0, 3)}) ${cleaned.slice(3, 6)}-${cleaned.slice(6)}`
  }
  if (cleaned.length === 11) {
    return `+${cleaned.slice(0, 1)} (${cleaned.slice(1, 4)}) ${cleaned.slice(4, 7)}-${cleaned.slice(7)}`
  }
  return phone
}

/**
 * Format rating to one decimal place
 */
export function formatRating(rating: number): string {
  return rating.toFixed(1)
}

/**
 * Get rating color based on value
 */
export function getRatingColor(rating: number): string {
  if (rating >= 4.8) return 'text-accent-600'
  if (rating >= 4.5) return 'text-accent-500'
  if (rating >= 4.0) return 'text-primary-600'
  if (rating >= 3.5) return 'text-warning-500'
  return 'text-error-600'
}

/**
 * Format percentage
 */
export function formatPercentage(value: number, decimals: number = 0): string {
  return `${(value * 100).toFixed(decimals)}%`
}

/**
 * Format large numbers with suffixes (K, M, B)
 */
export function formatCompactNumber(num: number): string {
  if (num >= 1_000_000_000) {
    return `${(num / 1_000_000_000).toFixed(1)}B`
  }
  if (num >= 1_000_000) {
    return `${(num / 1_000_000).toFixed(1)}M`
  }
  if (num >= 1_000) {
    return `${(num / 1_000).toFixed(1)}K`
  }
  return num.toString()
}
