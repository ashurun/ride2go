import { ReactNode, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { cn } from '@/utils/cn'
import { X } from 'lucide-react'

interface BottomSheetProps {
  isOpen: boolean
  onClose: () => void
  title?: string
  description?: string
  children: ReactNode
  showHandle?: boolean
  snapPoints?: number[]
  initialSnap?: number
  fullHeight?: boolean
}

/**
 * Bottom sheet component with draggable gesture support
 */
export function BottomSheet({
  isOpen,
  onClose,
  title,
  description,
  children,
  showHandle = true,
  fullHeight = false,
}: BottomSheetProps): JSX.Element {
  const sheetRef = useRef<HTMLDivElement>(null)

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/30 backdrop-blur-sm z-40"
          />

          {/* Sheet */}
          <motion.div
            ref={sheetRef}
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{
              type: 'spring',
              damping: 25,
              stiffness: 500,
              mass: 1,
            }}
            drag="y"
            dragElastic={0.2}
            dragConstraints={{ top: 0 }}
            onDragEnd={(_, info) => {
              if (info.velocity.y > 500 || info.offset.y > 100) {
                onClose()
              }
            }}
            className={cn(
              'fixed left-0 right-0 bottom-0 z-50 bg-white rounded-t-3xl',
              fullHeight ? 'h-screen' : 'max-h-[90vh]'
            )}
          >
            {/* Handle and Header */}
            <div className="sticky top-0 bg-white rounded-t-3xl px-6 pt-4 pb-4 border-b border-neutral-200">
              {showHandle && (
                <div className="flex justify-center mb-4">
                  <div className="w-12 h-1 bg-neutral-300 rounded-full" />
                </div>
              )}

              <div className="flex items-center justify-between">
                <div>
                  {title && <h2 className="text-xl font-bold text-neutral-900">{title}</h2>}
                  {description && <p className="text-sm text-neutral-500 mt-0.5">{description}</p>}
                </div>

                <button
                  onClick={onClose}
                  className="p-2 hover:bg-neutral-100 rounded-lg transition-colors"
                  aria-label="Close bottom sheet"
                >
                  <X className="w-5 h-5 text-neutral-600" />
                </button>
              </div>
            </div>

            {/* Content */}
            <div className="overflow-y-auto px-6 py-4 pb-8">{children}</div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}
