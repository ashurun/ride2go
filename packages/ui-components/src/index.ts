/**
 * @ride2go/ui — Ride2Go Design System
 * All components, animations, hooks, and utilities
 */

// ── Atoms ─────────────────────────────────────────────────────────────────────
export { Button } from './components/atoms/Button'
export type { ButtonProps, ButtonVariant, ButtonSize } from './components/atoms/Button'

export { Input } from './components/atoms/Input'
export type { InputProps } from './components/atoms/Input'

export { Badge } from './components/atoms/Badge'
export type { BadgeProps, BadgeVariant, BadgeSize } from './components/atoms/Badge'

export { Spinner } from './components/atoms/Spinner'
export type { SpinnerSize, SpinnerVariant } from './components/atoms/Spinner'

// ── Molecules ─────────────────────────────────────────────────────────────────
export { Card, CardHeader, CardTitle, CardBody, CardFooter } from './components/molecules/Card'
export type { CardProps } from './components/molecules/Card'

export { BottomSheet } from './components/molecules/BottomSheet'
export type { BottomSheetProps } from './components/molecules/BottomSheet'

export { OtpInput } from './components/molecules/OtpInput'
export type { OtpInputProps } from './components/molecules/OtpInput'

export { Skeleton, RideCardSkeleton, DriverCardSkeleton, MapSkeleton } from './components/molecules/Skeleton'

// ── Organisms ─────────────────────────────────────────────────────────────────
export { ToastProvider, useToast } from './components/organisms/Toast'
export type { Toast, ToastVariant } from './components/organisms/Toast'

// ── Animations ────────────────────────────────────────────────────────────────
export {
  transitions,
  pageVariants,
  pageSlideVariants,
  staggerContainer,
  staggerItem,
  staggerItemFast,
  fadeIn,
  fadeInScale,
  slideUp,
  slideDown,
  slideInRight,
  bottomSheetVariants,
  overlayVariants,
  pulseRingVariants,
  statusCardVariants,
  shimmerVariants,
  checkmarkVariants,
  successCircleVariants,
  expandVariants,
} from './animations/variants'

// ── Utils ─────────────────────────────────────────────────────────────────────
export { cn } from './utils/cn'
