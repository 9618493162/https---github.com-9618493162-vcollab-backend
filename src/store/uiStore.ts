import { create } from 'zustand'
import { Toast, Modal } from '../types'

interface UIStore {
  toasts: Toast[]
  modal: Modal
  isLoading: boolean
  theme: 'light' | 'dark'

  showToast: (toast: Omit<Toast, 'id'>) => void
  hideToast: (id: string) => void
  showModal: (modal: Omit<Modal, 'isOpen'>) => void
  hideModal: () => void
  setLoading: (loading: boolean) => void
  toggleTheme: () => void
}

export const useUIStore = create<UIStore>((set) => ({
  toasts: [],
  modal: { isOpen: false },
  isLoading: false,
  theme: 'light',

  showToast: (toast) => {
    const id = Math.random().toString(36).substr(2, 9)
    const newToast: Toast = { ...toast, id }

    set((state) => ({
      toasts: [...state.toasts, newToast],
    }))

    // Auto-hide after duration
    setTimeout(() => {
      set((state) => ({
        toasts: state.toasts.filter((t) => t.id !== id),
      }))
    }, toast.duration || 3000)
  },

  hideToast: (id) =>
    set((state) => ({
      toasts: state.toasts.filter((t) => t.id !== id),
    })),

  showModal: (modal) =>
    set({
      modal: { ...modal, isOpen: true },
    }),

  hideModal: () =>
    set({
      modal: { isOpen: false },
    }),

  setLoading: (loading) => set({ isLoading: loading }),

  toggleTheme: () =>
    set((state) => ({
      theme: state.theme === 'light' ? 'dark' : 'light',
    })),
}))
