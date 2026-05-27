import { create } from 'zustand'

interface AdminUser { email: string; name: string; role: 'superadmin' | 'admin' }

interface AdminState {
  admin: AdminUser | null
  isAuthenticated: boolean
  login: (email: string, password: string) => Promise<boolean>
  logout: () => void
}

const ADMIN_CREDENTIALS = [
  { email: 'admin@ride2go.com', password: 'admin123', name: 'Super Admin', role: 'superadmin' as const },
  { email: 'ops@ride2go.com', password: 'ops123', name: 'Ops Admin', role: 'admin' as const },
]

export const useAdminStore = create<AdminState>((set) => ({
  admin: null,
  isAuthenticated: false,

  login: async (email, password) => {
    await new Promise(r => setTimeout(r, 800))
    const match = ADMIN_CREDENTIALS.find(c => c.email === email && c.password === password)
    if (match) {
      set({ admin: { email: match.email, name: match.name, role: match.role }, isAuthenticated: true })
      return true
    }
    return false
  },

  logout: () => set({ admin: null, isAuthenticated: false }),
}))
