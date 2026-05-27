/**
 * Card — Content container with optional hover effects and animations
 * Blueprint: uses spring animation transitions for card interactions
 */
import { forwardRef, type ReactNode, type HTMLAttributes } from 'react'
import { motion, type HTMLMotionProps } from 'framer-motion'
import { cn } from '../../utils/cn'

export interface CardProps
  extends Omit<HTMLMotionProps<'div'>, 'children'>,
    Pick<HTMLAttributes<HTMLDivElement>, 'onClick' | 'onKeyDown'> {
  variant?: 'default' | 'outlined' | 'elevated' | 'flat' | 'glass'
  padding?: 'none' | 'sm' | 'md' | 'lg'
  isClickable?: boolean
  isSelected?: boolean
  children?: ReactNode
  className?: string
}

const variantStyles = {
  default: 'bg-white border border-neutral-200 shadow-sm',
  outlined: 'bg-white border-2 border-neutral-200',
  elevated: 'bg-white shadow-lg border-0',
  flat: 'bg-neutral-50 border-0',
  glass: 'bg-white/80 backdrop-blur-md border border-white/40 shadow-lg',
}

const paddingStyles = {
  none: 'p-0',
  sm: 'p-3',
  md: 'p-4',
  lg: 'p-6',
}

export const Card = forwardRef<HTMLDivElement, CardProps>(
  (
    {
      variant = 'default',
      padding = 'md',
      isClickable = false,
      isSelected = false,
      className,
      children,
      onClick,
      ...rest
    },
    ref
  ) => {
    return (
      <motion.div
        ref={ref}
        className={cn(
          'rounded-2xl overflow-hidden',
          variantStyles[variant],
          paddingStyles[padding],
          isClickable && 'cursor-pointer transition-shadow',
          isSelected && 'border-primary-500 ring-2 ring-primary-500/20',
          className
        )}
        onClick={onClick}
        whileHover={isClickable ? { y: -2, shadow: '0 8px 30px rgba(0,0,0,0.12)' } : undefined}
        whileTap={isClickable ? { scale: 0.99 } : undefined}
        transition={{ type: 'spring', stiffness: 200, damping: 20 }}
        {...rest}
      >
        {children}
      </motion.div>
    )
  }
)

Card.displayName = 'Card'

// ── Card sub-components ───────────────────────────────────────────────────────

export function CardHeader({
  className,
  children,
}: {
  className?: string
  children: ReactNode
}): JSX.Element {
  return (
    <div className={cn('flex items-start justify-between gap-3 mb-3', className)}>
      {children}
    </div>
  )
}

export function CardTitle({
  className,
  children,
}: {
  className?: string
  children: ReactNode
}): JSX.Element {
  return (
    <h3 className={cn('font-semibold text-neutral-900 text-base leading-tight', className)}>
      {children}
    </h3>
  )
}

export function CardBody({
  className,
  children,
}: {
  className?: string
  children: ReactNode
}): JSX.Element {
  return <div className={cn('space-y-2', className)}>{children}</div>
}

export function CardFooter({
  className,
  children,
}: {
  className?: string
  children: ReactNode
}): JSX.Element {
  return (
    <div className={cn('flex items-center justify-between gap-3 mt-4 pt-4 border-t border-neutral-100', className)}>
      {children}
    </div>
  )
}
