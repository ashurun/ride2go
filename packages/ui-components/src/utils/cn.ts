/**
 * Utility: merge Tailwind classes safely
 * Combines clsx + tailwind-merge to handle conflicting classes
 *
 * @example
 * cn('px-4 py-2', isActive && 'bg-primary-500', className)
 */
import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs))
}
