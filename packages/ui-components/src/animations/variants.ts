/**
 * Framer Motion animation variants — Ride2Go Design System
 *
 * Follows blueprint Section 7.2 animation specifications:
 * - Page transitions: 300ms ease-in-out with slide + fade
 * - Cards: spring(1, 80, 10) with height auto
 * - Stagger children: 50ms per item
 * - Button: 150ms scale on press
 */
import type { Variants, Transition } from 'framer-motion'

// ── Transitions ──────────────────────────────────────────────────────────────

export const transitions = {
  page: { duration: 0.3, ease: [0.4, 0, 0.2, 1] } satisfies Transition,
  card: { type: 'spring', stiffness: 80, damping: 10, mass: 1 } satisfies Transition,
  cardFast: { type: 'spring', stiffness: 200, damping: 20 } satisfies Transition,
  modal: { type: 'spring', stiffness: 70, damping: 12 } satisfies Transition,
  button: { duration: 0.15, ease: 'easeOut' } satisfies Transition,
  smooth: { duration: 0.4, ease: [0.4, 0, 0.2, 1] } satisfies Transition,
  bounce: { type: 'spring', stiffness: 100, damping: 8 } satisfies Transition,
} as const

// ── Page Transitions ─────────────────────────────────────────────────────────

export const pageVariants: Variants = {
  initial: { opacity: 0, y: 10 },
  animate: {
    opacity: 1,
    y: 0,
    transition: { ...transitions.page, staggerChildren: 0.08 },
  },
  exit: { opacity: 0, y: -10, transition: { duration: 0.2 } },
}

export const pageSlideVariants: Variants = {
  initial: { opacity: 0, x: 40 },
  animate: { opacity: 1, x: 0, transition: transitions.page },
  exit: { opacity: 0, x: -40, transition: { duration: 0.2 } },
}

// ── Stagger Container ─────────────────────────────────────────────────────────

export const staggerContainer: Variants = {
  initial: {},
  animate: {
    transition: { staggerChildren: 0.05, delayChildren: 0.1 },
  },
}

export const staggerItem: Variants = {
  initial: { opacity: 0, y: 16 },
  animate: {
    opacity: 1,
    y: 0,
    transition: transitions.card,
  },
}

export const staggerItemFast: Variants = {
  initial: { opacity: 0, y: 8 },
  animate: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.2, ease: 'easeOut' },
  },
}

// ── Fade ─────────────────────────────────────────────────────────────────────

export const fadeIn: Variants = {
  initial: { opacity: 0 },
  animate: { opacity: 1, transition: { duration: 0.3 } },
  exit: { opacity: 0, transition: { duration: 0.2 } },
}

export const fadeInScale: Variants = {
  initial: { opacity: 0, scale: 0.95 },
  animate: { opacity: 1, scale: 1, transition: transitions.card },
  exit: { opacity: 0, scale: 0.95, transition: { duration: 0.2 } },
}

// ── Slide ─────────────────────────────────────────────────────────────────────

export const slideUp: Variants = {
  initial: { opacity: 0, y: 40 },
  animate: { opacity: 1, y: 0, transition: transitions.modal },
  exit: { opacity: 0, y: 40, transition: { duration: 0.25 } },
}

export const slideDown: Variants = {
  initial: { opacity: 0, y: -20 },
  animate: { opacity: 1, y: 0, transition: transitions.card },
  exit: { opacity: 0, y: -20, transition: { duration: 0.2 } },
}

export const slideInRight: Variants = {
  initial: { opacity: 0, x: 100 },
  animate: { opacity: 1, x: 0, transition: transitions.modal },
  exit: { opacity: 0, x: 100, transition: { duration: 0.25 } },
}

// ── Bottom Sheet ──────────────────────────────────────────────────────────────

export const bottomSheetVariants: Variants = {
  hidden: { y: '100%', opacity: 0 },
  visible: {
    y: 0,
    opacity: 1,
    transition: { type: 'spring', stiffness: 70, damping: 12, mass: 1 },
  },
  exit: {
    y: '100%',
    opacity: 0,
    transition: { duration: 0.25, ease: [0.4, 0, 1, 1] },
  },
}

// ── Modal Overlay ─────────────────────────────────────────────────────────────

export const overlayVariants: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 0.2 } },
  exit: { opacity: 0, transition: { duration: 0.2 } },
}

// ── Driver Search Pulse ───────────────────────────────────────────────────────
// Animated expanding circles for "searching for driver" state

export const pulseRingVariants: Variants = {
  initial: { scale: 0, opacity: 0.8 },
  animate: {
    scale: [0, 1, 1.5, 2],
    opacity: [0.8, 0.5, 0.2, 0],
    transition: {
      duration: 2,
      repeat: Infinity,
      ease: 'easeOut',
    },
  },
}

// ── Ride Status ───────────────────────────────────────────────────────────────

export const statusCardVariants: Variants = {
  initial: { opacity: 0, scale: 0.9, y: 20 },
  animate: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: transitions.bounce,
  },
  exit: { opacity: 0, scale: 0.9, transition: { duration: 0.2 } },
}

// ── Skeleton Loading ──────────────────────────────────────────────────────────

export const shimmerVariants: Variants = {
  animate: {
    backgroundPosition: ['200% 0', '-200% 0'],
    transition: {
      duration: 1.5,
      repeat: Infinity,
      ease: 'linear',
    },
  },
}

// ── Success Checkmark ─────────────────────────────────────────────────────────

export const checkmarkVariants: Variants = {
  initial: { pathLength: 0, opacity: 0 },
  animate: {
    pathLength: 1,
    opacity: 1,
    transition: {
      pathLength: { duration: 0.4, ease: 'easeOut' },
      opacity: { duration: 0.1 },
    },
  },
}

export const successCircleVariants: Variants = {
  initial: { scale: 0, opacity: 0 },
  animate: {
    scale: 1,
    opacity: 1,
    transition: { type: 'spring', stiffness: 80, damping: 8, delay: 0.1 },
  },
}

// ── Card Expansion (fare breakdown) ──────────────────────────────────────────

export const expandVariants: Variants = {
  collapsed: { height: 0, opacity: 0, overflow: 'hidden' },
  expanded: {
    height: 'auto',
    opacity: 1,
    overflow: 'visible',
    transition: { type: 'spring', stiffness: 80, damping: 10, mass: 1 },
  },
}
