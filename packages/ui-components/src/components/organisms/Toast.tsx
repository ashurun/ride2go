/**
 * Toast — Global notification system
 * Features: success, error, warning, info variants, auto-dismiss, action button
 * Built with Framer Motion for smooth entrance/exit animations
 */
import {
  createContext,
  useContext,
  useState,
  useCallback,
  useRef,
  type ReactNode,
} from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, CheckCircle2, AlertCircle, AlertTriangle, Info } from 'lucide-react'
import { cn } from '../../utils/cn'

// ── Types ─────────────────────────────────────────────────────────────────────

export type ToastVariant = 'success' | 'error' | 'warning' | 'info'

export interface Toast {
  readonly id: string
  variant: ToastVariant
  title: string
  description?: string
  duration?: number // ms, 0 = persistent
  action?: {
    label: string
    onClick: () => void
  }
}

type ToastInput = Omit<Toast, 'id'>

interface ToastContextValue {
  toasts: Toast[]
  toast: (input: ToastInput) => string
  success: (title: string, description?: string) => void
  error: (title: string, description?: string) => void
  warning: (title: string, description?: string) => void
  info: (title: string, description?: string) => void
  dismiss: (id: string) => void
  dismissAll: () => void
}

// ── Context ───────────────────────────────────────────────────────────────────

const ToastContext = createContext<ToastContextValue | null>(null)

export function ToastProvider({ children }: { children: ReactNode }): JSX.Element {
  const [toasts, setToasts] = useState<Toast[]>([])
  const timersRef = useRef<Map<string, ReturnType<typeof setTimeout>>>(new Map())

  const dismiss = useCallback((id: string): void => {
    setToasts((prev) => prev.filter((t) => t.id !== id))
    const timer = timersRef.current.get(id)
    if (timer) {
      clearTimeout(timer)
      timersRef.current.delete(id)
    }
  }, [])

  const toast = useCallback(
    (input: ToastInput): string => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
      const duration = input.duration ?? 4000

      setToasts((prev) => {
        // Keep max 5 toasts
        const limited = prev.length >= 5 ? prev.slice(1) : prev
        return [...limited, { ...input, id, duration }]
      })

      if (duration > 0) {
        const timer = setTimeout(() => dismiss(id), duration)
        timersRef.current.set(id, timer)
      }

      return id
    },
    [dismiss]
  )

  const success = useCallback(
    (title: string, description?: string) => { toast({ variant: 'success', title, description }) },
    [toast]
  )
  const error = useCallback(
    (title: string, description?: string) => { toast({ variant: 'error', title, description, duration: 6000 }) },
    [toast]
  )
  const warning = useCallback(
    (title: string, description?: string) => { toast({ variant: 'warning', title, description }) },
    [toast]
  )
  const info = useCallback(
    (title: string, description?: string) => { toast({ variant: 'info', title, description }) },
    [toast]
  )
  const dismissAll = useCallback((): void => {
    timersRef.current.forEach((timer) => clearTimeout(timer))
    timersRef.current.clear()
    setToasts([])
  }, [])

  return (
    <ToastContext.Provider
      value={{ toasts, toast, success, error, warning, info, dismiss, dismissAll }}
    >
      {children}
      <ToastContainer />
    </ToastContext.Provider>
  )
}

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext)
  if (!ctx) throw new Error('useToast must be used within <ToastProvider>')
  return ctx
}

// ── Toast UI ──────────────────────────────────────────────────────────────────

const variantConfig: Record<
  ToastVariant,
  { icon: ReactNode; bg: string; border: string; iconColor: string }
> = {
  success: {
    icon: <CheckCircle2 size={18} />,
    bg: 'bg-green-50',
    border: 'border-green-200',
    iconColor: 'text-green-600',
  },
  error: {
    icon: <AlertCircle size={18} />,
    bg: 'bg-red-50',
    border: 'border-red-200',
    iconColor: 'text-red-600',
  },
  warning: {
    icon: <AlertTriangle size={18} />,
    bg: 'bg-amber-50',
    border: 'border-amber-200',
    iconColor: 'text-amber-600',
  },
  info: {
    icon: <Info size={18} />,
    bg: 'bg-blue-50',
    border: 'border-blue-200',
    iconColor: 'text-blue-600',
  },
}

function ToastItem({ toast: t, onDismiss }: { toast: Toast; onDismiss: () => void }): JSX.Element {
  const config = variantConfig[t.variant]

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: -20, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.2 } }}
      transition={{ type: 'spring', stiffness: 120, damping: 14 }}
      className={cn(
        'flex items-start gap-3 p-4 rounded-2xl border shadow-lg max-w-sm w-full',
        config.bg,
        config.border
      )}
      role="alert"
      aria-live="polite"
    >
      <span className={cn('shrink-0 mt-0.5', config.iconColor)}>{config.icon}</span>

      <div className="flex-1 min-w-0">
        <p className="font-semibold text-sm text-neutral-900">{t.title}</p>
        {t.description && (
          <p className="text-xs text-neutral-600 mt-0.5 leading-relaxed">{t.description}</p>
        )}
        {t.action && (
          <button
            type="button"
            onClick={t.action.onClick}
            className="mt-2 text-xs font-semibold text-primary-600 hover:text-primary-700"
          >
            {t.action.label}
          </button>
        )}
      </div>

      <button
        type="button"
        onClick={onDismiss}
        className="shrink-0 p-1 rounded-lg text-neutral-400 hover:text-neutral-600 hover:bg-white/50 transition-colors"
        aria-label="Dismiss"
      >
        <X size={14} />
      </button>
    </motion.div>
  )
}

function ToastContainer(): JSX.Element {
  const { toasts, dismiss } = useToast()

  return (
    <div
      className="fixed top-4 right-4 z-[9999] flex flex-col gap-2 pointer-events-none"
      aria-label="Notifications"
    >
      <AnimatePresence mode="popLayout">
        {toasts.map((t) => (
          <div key={t.id} className="pointer-events-auto">
            <ToastItem toast={t} onDismiss={() => dismiss(t.id)} />
          </div>
        ))}
      </AnimatePresence>
    </div>
  )
}
