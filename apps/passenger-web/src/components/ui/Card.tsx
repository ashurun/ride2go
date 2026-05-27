import { ReactNode } from 'react'
import { motion } from 'framer-motion'
import { cn } from '@/utils/cn'

type CardVariant = 'default' | 'elevated' | 'outlined'

interface CardProps {
  children: ReactNode
  className?: string
  variant?: CardVariant
  hoverable?: boolean
  onClick?: () => void
}

const variantClasses: Record<CardVariant, string> = {
  default: 'bg-white shadow-sm border border-neutral-200',
  elevated: 'bg-white shadow-lg',
  outlined: 'bg-white border-2 border-neutral-200',
}

/**
 * Card component with variants and hover effects
 */
export function Card({
  children,
  className,
  variant = 'default',
  hoverable = false,
  onClick,
}: CardProps): JSX.Element {
  return (
    <motion.div
      className={cn(
        'rounded-xl p-4 transition-all duration-200',
        variantClasses[variant],
        hoverable && 'cursor-pointer hover:shadow-md',
        onClick && 'cursor-pointer',
        className
      )}
      whileHover={hoverable ? { y: -2 } : undefined}
      onClick={onClick}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      {children}
    </motion.div>
  )
}
