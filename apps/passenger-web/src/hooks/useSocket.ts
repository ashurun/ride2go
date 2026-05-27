import { useEffect, useCallback } from 'react'
import { socketService } from '@/services/socket'
import type { SocketEventMap } from '@/types'

/**
 * Custom hook for socket connection and event management
 */
export function useSocket() {
  useEffect(() => {
    // Connect socket on mount
    socketService.connect()

    // Disconnect socket on unmount
    return () => {
      socketService.disconnect()
    }
  }, [])

  const subscribe = useCallback(
    <K extends keyof SocketEventMap>(
      event: K,
      callback: (data: SocketEventMap[K]) => void
    ): (() => void) => {
      return socketService.on(event, callback)
    },
    []
  )

  const unsubscribe = useCallback((event: keyof SocketEventMap): void => {
    socketService.off(event)
  }, [])

  const emit = useCallback(<K extends keyof SocketEventMap>(
    event: K,
    data: SocketEventMap[K]
  ): void => {
    socketService.emit(event, data)
  }, [])

  const isConnected = useCallback((): boolean => {
    return socketService.isConnected()
  }, [])

  return {
    subscribe,
    unsubscribe,
    emit,
    isConnected,
    reconnect: socketService.reconnect.bind(socketService),
  }
}
