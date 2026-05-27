/**
 * Skeleton — Loading placeholder with shimmer animation
 * Blueprint Section 7.2: 1500ms gradient shimmer
 */
import { cn } from '../../utils/cn'

interface SkeletonProps {
  className?: string
  rounded?: 'sm' | 'md' | 'lg' | 'xl' | 'full'
}

export function Skeleton({ className, rounded = 'md' }: SkeletonProps): JSX.Element {
  const roundedMap = {
    sm: 'rounded',
    md: 'rounded-lg',
    lg: 'rounded-xl',
    xl: 'rounded-2xl',
    full: 'rounded-full',
  }

  return (
    <div
      className={cn(
        'animate-pulse bg-gradient-to-r from-neutral-200 via-neutral-100 to-neutral-200',
        'bg-[length:200%_100%]',
        roundedMap[rounded],
        className
      )}
      aria-hidden="true"
    />
  )
}

// ── Preset skeleton layouts ───────────────────────────────────────────────────

export function RideCardSkeleton(): JSX.Element {
  return (
    <div className="bg-white rounded-2xl p-4 space-y-3 border border-neutral-100">
      <div className="flex items-center gap-3">
        <Skeleton className="w-12 h-12" rounded="full" />
        <div className="flex-1 space-y-2">
          <Skeleton className="h-4 w-1/2" />
          <Skeleton className="h-3 w-1/3" />
        </div>
        <Skeleton className="h-8 w-16" rounded="lg" />
      </div>
      <div className="space-y-2">
        <Skeleton className="h-3 w-full" />
        <Skeleton className="h-3 w-4/5" />
      </div>
      <div className="flex justify-between">
        <Skeleton className="h-5 w-16" />
        <Skeleton className="h-5 w-20" />
      </div>
    </div>
  )
}

export function DriverCardSkeleton(): JSX.Element {
  return (
    <div className="bg-white rounded-2xl p-5 space-y-4 shadow-sm">
      <div className="flex items-center gap-4">
        <Skeleton className="w-16 h-16" rounded="full" />
        <div className="flex-1 space-y-2">
          <Skeleton className="h-5 w-2/5" />
          <Skeleton className="h-4 w-1/3" />
          <Skeleton className="h-4 w-1/2" />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-2">
        <Skeleton className="h-10" rounded="xl" />
        <Skeleton className="h-10" rounded="xl" />
      </div>
    </div>
  )
}

export function MapSkeleton(): JSX.Element {
  return (
    <div className="relative w-full h-full bg-neutral-100 overflow-hidden">
      <Skeleton className="w-full h-full" rounded="sm" />
      {/* Simulated map grid lines */}
      <div className="absolute inset-0 opacity-20">
        {[...Array(6)].map((_, i) => (
          <div
            key={i}
            className="absolute w-full h-px bg-neutral-400"
            style={{ top: `${(i + 1) * 16}%` }}
          />
        ))}
        {[...Array(4)].map((_, i) => (
          <div
            key={i}
            className="absolute h-full w-px bg-neutral-400"
            style={{ left: `${(i + 1) * 20}%` }}
          />
        ))}
      </div>
    </div>
  )
}
