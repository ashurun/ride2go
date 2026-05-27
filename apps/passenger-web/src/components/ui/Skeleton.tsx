import { motion } from 'framer-motion'
import { cn } from '@/utils/cn'

interface SkeletonProps {
  width?: string | number
  height?: string | number
  rounded?: 'sm' | 'md' | 'lg' | 'xl' | 'full'
  className?: string
  count?: number
  marginBottom?: string
}

const roundedClasses = {
  sm: 'rounded-sm',
  md: 'rounded-md',
  lg: 'rounded-lg',
  xl: 'rounded-xl',
  full: 'rounded-full',
}

/**
 * Skeleton loading component with shimmer animation
 */
export function Skeleton({
  width = '100%',
  height = '1rem',
  rounded = 'md',
  className,
  count = 1,
  marginBottom = '1rem',
}: SkeletonProps): JSX.Element {
  const skeletons = Array.from({ length: count }, (_, i) => i)

  return (
    <>
      {skeletons.map((index) => (
        <motion.div
          key={index}
          className={cn(
            'bg-neutral-200 animate-shimmer',
            roundedClasses[rounded],
            className
          )}
          style={{
            width: typeof width === 'number' ? `${width}px` : width,
            height: typeof height === 'number' ? `${height}px` : height,
            marginBottom: index < skeletons.length - 1 ? marginBottom : 0,
            backgroundSize: '200% 100%',
            backgroundImage:
              'linear-gradient(90deg, rgba(0, 0, 0, 0) 0%, rgba(255, 255, 255, 0.1) 20%, rgba(255, 255, 255, 0.1) 60%, rgba(0, 0, 0, 0) 100%)',
          }}
          animate={{
            backgroundPosition: ['200% 0', '-200% 0'],
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
            ease: 'linear',
          }}
        />
      ))}
    </>
  )
}

/**
 * Skeleton loader for circular/avatar shapes
 */
export function SkeletonAvatar({ className }: { className?: string }): JSX.Element {
  return <Skeleton width="3rem" height="3rem" rounded="full" className={className} />
}

/**
 * Skeleton loader for text lines
 */
export function SkeletonText({ lines = 3, className }: { lines?: number; className?: string }): JSX.Element {
  return (
    <div className={className}>
      {Array.from({ length: lines }).map((_, i) => (
        <Skeleton
          key={i}
          width={i === lines - 1 ? '70%' : '100%'}
          height="1rem"
          marginBottom="0.5rem"
        />
      ))}
    </div>
  )
}

/**
 * Skeleton loader for cards
 */
export function SkeletonCard({ className }: { className?: string }): JSX.Element {
  return (
    <div className={cn('bg-white rounded-lg p-4 space-y-4', className)}>
      <Skeleton width="100%" height="12rem" rounded="lg" />
      <Skeleton width="80%" height="1.5rem" rounded="md" />
      <Skeleton width="100%" height="1rem" rounded="md" />
      <Skeleton width="100%" height="1rem" rounded="md" />
    </div>
  )
}
