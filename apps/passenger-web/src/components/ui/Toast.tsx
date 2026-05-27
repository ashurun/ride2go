import { motion, AnimatePresence } from 'framer-motion'
import { Check, AlertCircle, AlertTriangle, Info, X } from 'lucide-react'
import { cn } from '@/utils/cn'
import { uiStore } from '@/stores/uiStore'
import type { Toast, ToastType } from '@/stores/uiStore'

const toastConfig: Record<ToastType, { bg: string; text: string; icon: JSX.Element }> = {
  success: {
    bg: 'bg-accent-50 border-accent-200',
    text: 'text-accent-900',
    icon: <Check className="w-5 h-5 text-accent-600" />,
  },
  error: {
    bg: 'bg-error-50 border-error-200',
    text: 'text-error-900',
    icon: <AlertCircle className="w-5 h-5 text-error-600" />,
  },
  warning: {
    bg: 'bg-warning-50 border-warning-200',
    text: 'text-warning-900',
    icon: <AlertTriangle className="w-5 h-5 text-warning-600" />,
  },
  info: {
    bg: 'bg-primary-50 border-primary-200',
    text: 'text-primary-900',
    icon: <Info className="w-5 h-5 text-primary-600" />,
  },
}

/**
 * Individual toast item
 */
function ToastItem({ toast }: { toast: Toast }): JSX.Element {
  const { removeToast } = uiStore()
  const config = toastConfig[toast.type]

  return (
    <motion.div
      initial={{ opacity: 0, y: -20, scale: 0.9 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -10, scale: 0.9 }}
      transition={{ duration: 0.3 }}
      className={cn(
        'flex items-center gap-3 px-4 py-3 rounded-lg border-l-4 shadow-lg',
        config.bg,
        config.text
      )}
    >
      {config.icon}

      <div className="flex-1">
        <p className="text-sm font-medium">{toast.message}</p>
      </div>

      <button
        onClick={() => removeToast(toast.id)}
        className="p-1 hover:bg-black/10 rounded-md transition-colors"
        aria-label="Dismiss notification"
      >
        <X className="w-4 h-4" />
      </button>
    </motion.div>
  )
}

/**
 * Toast notification system
 */
export function ToastContainer(): JSX.Element {
  const { toasts } = uiStore()

  return (
    <div className="fixed top-4 right-4 z-50 flex flex-col gap-2 max-w-md pointer-events-none">
      <AnimatePresence>
        {toasts.map((toast) => (
          <div key={toast.id} className="pointer-events-auto">
            <ToastItem toast={toast} />
          </div>
        ))}
      </AnimatePresence>
    </div>
  )
}

/**
 * Hook to show toast notifications
 */
export function useToast() {
  const { addToast } = uiStore()

  return {
    success: (message: string, duration?: number) =>
      addToast({ message, type: 'success', duration }),
    error: (message: string, duration?: number) =>
      addToast({ message, type: 'error', duration }),
    warning: (message: string, duration?: number) =>
      addToast({ message, type: 'warning', duration }),
    info: (message: string, duration?: number) =>
      addToast({ message, type: 'info', duration }),
  }
}
