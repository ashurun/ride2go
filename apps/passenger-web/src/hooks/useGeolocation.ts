import { useState, useCallback } from 'react'

interface GeolocationState {
  latitude: number | null
  longitude: number | null
  error: string | null
  loading: boolean
}

interface UseGeolocationReturn extends GeolocationState {
  getCurrentPosition: () => Promise<{ latitude: number; longitude: number } | null>
}

export function useGeolocation(): UseGeolocationReturn {
  const [state, setState] = useState<GeolocationState>({
    latitude: null,
    longitude: null,
    error: null,
    loading: false,
  })

  const getCurrentPosition = useCallback((): Promise<{ latitude: number; longitude: number } | null> => {
    if (!navigator.geolocation) {
      setState((s) => ({ ...s, error: 'Geolocation is not supported by your browser' }))
      return Promise.resolve(null)
    }

    setState((s) => ({ ...s, loading: true, error: null }))

    return new Promise((resolve) => {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords
          setState({ latitude, longitude, error: null, loading: false })
          resolve({ latitude, longitude })
        },
        (error) => {
          const message =
            error.code === error.PERMISSION_DENIED
              ? 'Location permission denied'
              : error.code === error.POSITION_UNAVAILABLE
              ? 'Location unavailable'
              : 'Could not get your location'
          setState((s) => ({ ...s, error: message, loading: false }))
          resolve(null)
        },
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 30000 }
      )
    })
  }, [])

  return { ...state, getCurrentPosition }
}
