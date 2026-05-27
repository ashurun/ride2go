/**
 * Badge — Status indicator chips
 * Used for ride status, driver status, verification status, etc.
 */
import type { ReactNode } from 'react'
import { cn } from '../../utils/cn'

export type BadgeVariant =
  | 'default'
  | 'primary'
  | 'secondary'
  | 'success'
  | 'warning'
  | 'danger'
  | 'info'
  | 'outline'

export type BadgeSize = 'sm' | 'md' | 'lg'

export interface BadgeProps {
  variant?: BadgeVariant
  size?: BadgeSize
  icon?: ReactNode
  dot?: boolean
  children: ReactNode
  className?: string
}

const variantStyles: Record<BadgeVariant, string> = {
  default: 'bg-neutral-100 text-neutral-700 border-transparent',
  primary: 'bg-primary-100 text-primary-700 border-transparent',
  secondary: 'bg-secondary-100 text-secondary-700 border-transparent',
  success: 'bg-green-100 text-green-700 border-transparent',
  warning: 'bg-amber-100 text-amber-700 border-transparent',
  danger: 'bg-red-100 text-red-700 border-transparent',
  info: 'bg-blue-100 text-blue-700 border-transparent',
  outline: 'bg-transparent text-neutral-700 border-neutral-300',
}

const dotColors: Record<BadgeVariant, string> = {
  default: 'bg-neutral-400',
  primary: 'bg-primary-500',
  secondary: 'bg-secondary-500',
  success: 'bg-green-500',
  warning: 'bg-amber-500',
  danger: 'bg-red-500',
  info: 'bg-blue-500',
  outline: 'bg-neutral-400',
}

const sizeStyles: Record<BadgeSize, string> = {
  sm: 'text-xs px-2 py-0.5 gap-1',
  md: 'text-xs px-2.5 py-1 gap-1.5',
  lg: 'text-sm px-3 py-1.5 gap-1.5',
}

export function Badge({
  variant = 'default',
  size = 'md',
  icon,
  dot = false,
  children,
  className,
}: BadgeProps): JSX.Element {
  return (
    <span
      className={cn(
        'inline-flex items-center font-medium rounded-full border',
        variantStyles[variant],
        sizeStyles[size],
        className
      )}
    >
      {dot && (
        <span
          className={cn('shrink-0 rounded-full', dotColors[variant], size === 'sm' ? 'w-1.5 h-1.5' : 'w-2 h-2')}
          aria-hidden="true"
        />
      )}
      {icon && !dot && (
        <span className="shrink-0" aria-hidden="true">
          {icon}
        </span>
      )}
      {children}
    </span>
  )
}
