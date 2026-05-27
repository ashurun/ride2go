/**
 * BottomSheet — Mobile-native gesture-driven modal from bottom
 * Blueprint: 350ms spring(1, 70, 12) with drag gesture and snap points
 * Features: drag to dismiss, snap points, overlay backdrop
 */
import { type ReactNode, useEffect } from 'react'
import { motion, AnimatePresence, useMotionValue, useTransform } from 'framer-motion'
import { X } from 'lucide-react'

import { cn } from '../../utils/cn'
import { bottomSheetVariants, overlayVariants } from '../../animations/variants'

export interface BottomSheetProps {
  isOpen: boolean
  onClose: () => void
  title?: string
  description?: string
  children: ReactNode
  /** Max height as CSS value, e.g. "90vh" */
  maxHeight?: string
  /** If true, clicking the overlay doesn't close the sheet */
  disableOverlayClose?: boolean
  /** If false, hides the drag handle */
  showHandle?: boolean
  className?: string
}

export function BottomSheet({
  isOpen,
  onClose,
  title,
  description,
  children,
  maxHeight = '90vh',
  disableOverlayClose = false,
  showHandle = true,
  className,
}: BottomSheetProps): JSX.Element {
  // Lock body scroll when sheet is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
    return () => {
      document.body.style.overflow = ''
    }
  }, [isOpen])

  // Close on Escape key
  useEffect(() => {
    const handleKey = (e: KeyboardEvent): void => {
      if (e.key === 'Escape' && isOpen) {
        onClose()
      }
    }
    document.addEventListener('keydown', handleKey)
    return () => document.removeEventListener('keydown', handleKey)
  }, [isOpen, onClose])

  return (
    <AnimatePresence mode="wait">
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            key="overlay"
            className="fixed inset-0 bg-black/50 z-40 backdrop-blur-sm"
            variants={overlayVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            onClick={disableOverlayClose ? undefined : onClose}
            aria-hidden="true"
          />

          {/* Sheet */}
          <motion.div
            key="sheet"
            role="dialog"
            aria-modal="true"
            aria-labelledby={title ? 'bottom-sheet-title' : undefined}
            aria-describedby={description ? 'bottom-sheet-desc' : undefined}
            className={cn(
              'fixed bottom-0 left-0 right-0 z-50',
              'bg-white rounded-t-3xl',
              'overflow-hidden',
              className
            )}
            style={{ maxHeight }}
            variants={bottomSheetVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            drag="y"
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0, bottom: 0.3 }}
            onDragEnd={(_, info) => {
              // Dismiss if dragged down more than 100px
              if (info.offset.y > 100 || info.velocity.y > 300) {
                onClose()
              }
            }}
          >
            {/* Drag handle */}
            {showHandle && (
              <div className="flex justify-center pt-3 pb-1 cursor-grab active:cursor-grabbing">
                <div className="w-10 h-1 rounded-full bg-neutral-300" aria-hidden="true" />
              </div>
            )}

            {/* Header */}
            {(title ?? description) ? (
              <div className="flex items-start justify-between px-6 py-4 border-b border-neutral-100">
                <div className="flex-1">
                  {title && (
                    <h2
                      id="bottom-sheet-title"
                      className="text-lg font-semibold text-neutral-900"
                    >
                      {title}
                    </h2>
                  )}
                  {description && (
                    <p id="bottom-sheet-desc" className="text-sm text-neutral-500 mt-0.5">
                      {description}
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  className="ml-3 p-1.5 rounded-full text-neutral-400 hover:text-neutral-600 hover:bg-neutral-100 transition-colors"
                  aria-label="Close"
                >
                  <X size={18} />
                </button>
              </div>
            ) : null}

            {/* Content */}
            <div className="overflow-y-auto overscroll-contain" style={{ maxHeight: '70vh' }}>
              {children}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}
