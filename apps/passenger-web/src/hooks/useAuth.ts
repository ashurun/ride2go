import { useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { authStore } from '@/stores/authStore'
import { api } from '@/services/api'
import { socketService } from '@/services/socket'
import type { User, AuthTokens } from '@/types'

/**
 * Custom hook for authentication operations
 */
export function useAuth() {
  const navigate = useNavigate()
  const auth = authStore()

  const handleLogin = useCallback(
    async (user: User, tokens: AuthTokens): Promise<void> => {
      auth.login(user, tokens)
      socketService.connect()
      navigate('/booking')
    },
    [auth, navigate]
  )

  const handleLogout = useCallback(async (): Promise<void> => {
    try {
      await api.auth.logout()
    } catch (error) {
      console.error('Logout error:', error)
    }

    socketService.disconnect()
    auth.logout()
    navigate('/login')
  }, [auth, navigate])

  const handleUpdateUser = useCallback(
    (updates: Partial<User>): void => {
      auth.updateUser(updates)
    },
    [auth]
  )

  return {
    user: auth.user,
    isAuthenticated: auth.isAuthenticated,
    token: auth.token,
    login: handleLogin,
    logout: handleLogout,
    updateUser: handleUpdateUser,
    setTokens: auth.setTokens,
  }
}
