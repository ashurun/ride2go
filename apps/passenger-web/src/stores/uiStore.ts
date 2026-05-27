import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export type ToastType = 'success' | 'error' | 'warning' | 'info'

export interface Toast {
  id: string
  message: string
  type: ToastType
  duration?: number
}

interface UIState {
  /* Theme */
  theme: 'light' | 'dark'

  /* Bottom Sheet */
  isBottomSheetOpen: boolean
  bottomSheetContent: React.ReactNode

  /* Toast */
  toasts: Toast[]

  /* Loading States */
  isPageLoading: boolean
  isSubmitting: boolean

  /* Actions */
  setTheme: (theme: 'light' | 'dark') => void
  toggleTheme: () => void
  openBottomSheet: (content: React.ReactNode) => void
  closeBottomSheet: () => void
  addToast: (toast: Omit<Toast, 'id'>) => void
  removeToast: (id: string) => void
  clearToasts: () => void
  setPageLoading: (isLoading: boolean) => void
  setSubmitting: (isSubmitting: boolean) => void
}

/**
 * UI store for managing UI state (theme, modals, toasts, etc.)
 */
export const uiStore = create<UIState>()(
  persist(
    (set) => ({
      theme: 'light',
      isBottomSheetOpen: false,
      bottomSheetContent: null,
      toasts: [],
      isPageLoading: false,
      isSubmitting: false,

      setTheme: (theme: 'light' | 'dark') => {
        set({ theme })
      },

      toggleTheme: () => {
        set((state) => ({
          theme: state.theme === 'light' ? 'dark' : 'light',
        }))
      },

      openBottomSheet: (content: React.ReactNode) => {
        set({
          isBottomSheetOpen: true,
          bottomSheetContent: content,
        })
      },

      closeBottomSheet: () => {
        set({
          isBottomSheetOpen: false,
          bottomSheetContent: null,
        })
      },

      addToast: (toast: Omit<Toast, 'id'>) => {
        const id = `toast-${Date.now()}`
        set((state) => ({
          toasts: [...state.toasts, { ...toast, id }],
        }))

        // Auto-remove toast after duration
        if (toast.duration !== 0) {
          const duration = toast.duration || 3000
          setTimeout(() => {
            set((state) => ({
              toasts: state.toasts.filter((t) => t.id !== id),
            }))
          }, duration)
        }
      },

      removeToast: (id: string) => {
        set((state) => ({
          toasts: state.toasts.filter((toast) => toast.id !== id),
        }))
      },

      clearToasts: () => {
        set({ toasts: [] })
      },

      setPageLoading: (isLoading: boolean) => {
        set({ isPageLoading: isLoading })
      },

      setSubmitting: (isSubmitting: boolean) => {
        set({ isSubmitting })
      },
    }),
    {
      name: 'ui-storage',
      partialize: (state) => ({
        theme: state.theme,
      }),
    }
  )
)
