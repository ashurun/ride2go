import clsx, { type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

/**
 * Merge classnames using clsx and tailwind-merge
 * This ensures Tailwind classes are properly merged and conflicts are resolved
 */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs))
}
