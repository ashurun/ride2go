import { io, Socket } from 'socket.io-client'
import { authStore } from '@/stores/authStore'
import type { SocketEventMap } from '@/types'

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:8000'

interface SocketListeners {
  [key: string]: (...args: unknown[]) => void
}

/**
 * Socket service singleton
 */
class SocketService {
  private socket: Socket | null = null
  private listeners: SocketListeners = {}
  private reconnectAttempts = 0
  private maxReconnectAttempts = 5

  /**
   * Initialize socket connection
   */
  connect(): void {
    if (this.socket?.connected) {
      return
    }

    const token = authStore.getState().token

    if (!token) {
      console.warn('Cannot connect socket: No auth token')
      return
    }

    this.socket = io(SOCKET_URL, {
      auth: {
        token,
      },
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
      reconnectionAttempts: this.maxReconnectAttempts,
      transports: ['websocket', 'polling'],
    })

    this._setupEventListeners()
  }

  /**
   * Setup socket event listeners
   */
  private _setupEventListeners(): void {
    if (!this.socket) return

    this.socket.on('connect', () => {
      console.log('Socket connected:', this.socket?.id)
      this.reconnectAttempts = 0
    })

    this.socket.on('disconnect', (reason: string) => {
      console.log('Socket disconnected:', reason)
    })

    this.socket.on('connect_error', (error: unknown) => {
      console.error('Socket connection error:', error)
    })

    this.socket.on('error', (error: unknown) => {
      console.error('Socket error:', error)
    })

    this.socket.on('reconnect_attempt', () => {
      this.reconnectAttempts++
      console.log(`Attempting to reconnect... (${this.reconnectAttempts}/${this.maxReconnectAttempts})`)
    })

    this.socket.on('reconnect_failed', () => {
      console.error('Failed to reconnect to socket')
    })
  }

  /**
   * Subscribe to socket events
   */
  on<K extends keyof SocketEventMap>(
    event: K,
    callback: (data: SocketEventMap[K]) => void
  ): () => void {
    if (!this.socket) {
      console.warn(`Socket not connected, cannot subscribe to ${event as string}`)
      return () => {}
    }

    this.socket.on(event as string, callback)
    this.listeners[event as string] = callback as (...args: unknown[]) => void

    // Return unsubscribe function
    return () => {
      this.off(event)
    }
  }

  /**
   * Unsubscribe from socket events
   */
  off<K extends keyof SocketEventMap>(event: K): void {
    if (this.socket) {
      this.socket.off(event as string)
      delete this.listeners[event as string]
    }
  }

  /**
   * Emit socket events
   */
  emit<K extends keyof SocketEventMap>(event: K, data: SocketEventMap[K]): void {
    if (!this.socket?.connected) {
      console.warn(`Socket not connected, cannot emit ${event as string}`)
      return
    }

    this.socket.emit(event as string, data)
  }

  /**
   * Disconnect socket
   */
  disconnect(): void {
    if (this.socket?.connected) {
      this.socket.disconnect()
    }
    this.socket = null
    this.listeners = {}
  }

  /**
   * Check if socket is connected
   */
  isConnected(): boolean {
    return this.socket?.connected ?? false
  }

  /**
   * Get socket instance
   */
  getSocket(): Socket | null {
    return this.socket
  }

  /**
   * Reconnect socket
   */
  reconnect(): void {
    if (this.socket) {
      this.socket.disconnect()
      this.socket.connect()
    } else {
      this.connect()
    }
  }
}

/**
 * Export singleton instance
 */
export const socketService = new SocketService()
