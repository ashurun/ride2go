/**
 * Button — Core interactive element
 * Supports: primary, secondary, outline, ghost, danger variants
 * Features: loading state, icon support, full-width, size variants
 * Accessibility: ARIA labels, keyboard nav, focus visible
 */
import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from 'react'
import { motion, type HTMLMotionProps } from 'framer-motion'
import { Loader2 } from 'lucide-react'

import { cn } from '../../utils/cn'
import { transitions } from '../../animations/variants'

// ── Types ─────────────────────────────────────────────────────────────────────

export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'success'
export type ButtonSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl'

export interface ButtonProps
  extends Omit<HTMLMotionProps<'button'>, 'children'>,
    Omit<ButtonHTMLAttributes<HTMLButtonElement>, keyof HTMLMotionProps<'button'>> {
  variant?: ButtonVariant
  size?: ButtonSize
  isLoading?: boolean
  loadingText?: string
  icon?: ReactNode
  iconPosition?: 'left' | 'right'
  fullWidth?: boolean
  children?: ReactNode
}

// ── Style Maps ────────────────────────────────────────────────────────────────

const variantStyles: Record<ButtonVariant, string> = {
  primary: [
    'bg-primary-600 text-white shadow-sm',
    'hover:bg-primary-700 active:bg-primary-800',
    'focus-visible:ring-primary-500',
    'disabled:bg-primary-300',
  ].join(' '),

  secondary: [
    'bg-secondary-600 text-white shadow-sm',
    'hover:bg-secondary-700 active:bg-secondary-800',
    'focus-visible:ring-secondary-500',
    'disabled:bg-secondary-300',
  ].join(' '),

  outline: [
    'border-2 border-primary-600 text-primary-600 bg-transparent',
    'hover:bg-primary-50 active:bg-primary-100',
    'focus-visible:ring-primary-500',
    'disabled:border-primary-300 disabled:text-primary-300',
  ].join(' '),

  ghost: [
    'text-neutral-700 bg-transparent',
    'hover:bg-neutral-100 active:bg-neutral-200',
    'focus-visible:ring-neutral-400',
    'disabled:text-neutral-400',
  ].join(' '),

  danger: [
    'bg-red-600 text-white shadow-sm',
    'hover:bg-red-700 active:bg-red-800',
    'focus-visible:ring-red-500',
    'disabled:bg-red-300',
  ].join(' '),

  success: [
    'bg-green-600 text-white shadow-sm',
    'hover:bg-green-700 active:bg-green-800',
    'focus-visible:ring-green-500',
    'disabled:bg-green-300',
  ].join(' '),
}

const sizeStyles: Record<ButtonSize, string> = {
  xs: 'h-7 px-2.5 text-xs gap-1.5 rounded-md',
  sm: 'h-9 px-3.5 text-sm gap-2 rounded-lg',
  md: 'h-10 px-4 text-sm gap-2 rounded-lg',
  lg: 'h-12 px-5 text-base gap-2.5 rounded-xl',
  xl: 'h-14 px-6 text-lg gap-3 rounded-2xl',
}

// ── Component ─────────────────────────────────────────────────────────────────

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      variant = 'primary',
      size = 'md',
      isLoading = false,
      loadingText,
      icon,
      iconPosition = 'left',
      fullWidth = false,
      disabled,
      className,
      children,
      onClick,
      ...rest
    },
    ref
  ) => {
    const isDisabled = disabled || isLoading

    return (
      <motion.button
        ref={ref}
        disabled={isDisabled}
        onClick={onClick}
        className={cn(
          // Base
          'relative inline-flex items-center justify-center font-semibold',
          'transition-colors duration-150',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2',
          'disabled:cursor-not-allowed disabled:opacity-60',
          'select-none whitespace-nowrap',
          // Variant
          variantStyles[variant],
          // Size
          sizeStyles[size],
          // Full width
          fullWidth && 'w-full',
          className
        )}
        // Micro-interaction: scale down on press (per blueprint Section 7.2)
        whileTap={!isDisabled ? { scale: 0.97 } : undefined}
        whileHover={!isDisabled ? { scale: 1.01 } : undefined}
        transition={transitions.button}
        aria-busy={isLoading}
        {...rest}
      >
        {/* Loading spinner */}
        {isLoading && (
          <Loader2
            className="animate-spin shrink-0"
            size={size === 'xs' || size === 'sm' ? 14 : size === 'xl' ? 20 : 16}
            aria-hidden="true"
          />
        )}

        {/* Left icon */}
        {!isLoading && icon && iconPosition === 'left' && (
          <span className="shrink-0" aria-hidden="true">
            {icon}
          </span>
        )}

        {/* Text */}
        {(children || loadingText) && (
          <span>{isLoading && loadingText ? loadingText : children}</span>
        )}

        {/* Right icon */}
        {!isLoading && icon && iconPosition === 'right' && (
          <span className="shrink-0" aria-hidden="true">
            {icon}
          </span>
        )}
      </motion.button>
    )
  }
)

Button.displayName = 'Button'
