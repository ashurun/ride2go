import { useState, useRef, useEffect, useCallback } from 'react'
import { MapPin, X, Loader2, Navigation } from 'lucide-react'
import { api } from '@/services/api'
import { useGeolocation } from '@/hooks/useGeolocation'
import type { LocationSuggestion, Location } from '@/types'
import { cn } from '@/utils/cn'

interface LocationSearchInputProps {
  placeholder?: string
  value: Location | null
  onChange: (location: Location | null) => void
  showCurrentLocation?: boolean
  className?: string
}

export function LocationSearchInput({
  placeholder = 'Search location...',
  value,
  onChange,
  showCurrentLocation = false,
  className,
}: LocationSearchInputProps) {
  const [query, setQuery] = useState(value?.address ?? '')
  const [suggestions, setSuggestions] = useState<LocationSuggestion[]>([])
  const [open, setOpen] = useState(false)
  const [searching, setSearching] = useState(false)
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const { getCurrentPosition, loading: geoLoading } = useGeolocation()

  useEffect(() => {
    setQuery(value?.address ?? '')
  }, [value])

  const search = useCallback(async (q: string) => {
    if (q.length < 2) { setSuggestions([]); return }
    setSearching(true)
    const res = await api.locations.search(q)
    if (res.success && res.data) setSuggestions(res.data)
    setSearching(false)
  }, [])

  const handleInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const q = e.target.value
    setQuery(q)
    setOpen(true)
    if (debounceRef.current) clearTimeout(debounceRef.current)
    debounceRef.current = setTimeout(() => search(q), 300)
  }

  const handleSelect = (s: LocationSuggestion) => {
    onChange(s.location)
    setQuery(s.description)
    setOpen(false)
    setSuggestions([])
  }

  const handleClear = () => {
    onChange(null)
    setQuery('')
    setSuggestions([])
    setOpen(false)
    inputRef.current?.focus()
  }

  const handleCurrentLocation = async () => {
    const pos = await getCurrentPosition()
    if (!pos) return
    const res = await api.locations.reverseGeocode(pos.latitude, pos.longitude)
    if (res.success && res.data) {
      onChange(res.data)
      setQuery(res.data.address)
      setOpen(false)
    }
  }

  return (
    <div className={cn('relative', className)}>
      <div className="relative flex items-center">
        <MapPin className="absolute left-3 w-4 h-4 text-neutral-400 pointer-events-none" />
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={handleInput}
          onFocus={() => { setOpen(true); if (query.length >= 2) search(query) }}
          onBlur={() => setTimeout(() => setOpen(false), 150)}
          placeholder={placeholder}
          className="w-full pl-9 pr-8 py-3 bg-white border border-neutral-200 rounded-xl text-sm text-neutral-900 placeholder-neutral-400 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
        />
        {searching ? (
          <Loader2 className="absolute right-3 w-4 h-4 text-neutral-400 animate-spin" />
        ) : query ? (
          <button onClick={handleClear} className="absolute right-3 text-neutral-400 hover:text-neutral-600">
            <X className="w-4 h-4" />
          </button>
        ) : null}
      </div>

      {open && (suggestions.length > 0 || showCurrentLocation) && (
        <div className="absolute z-50 mt-1 w-full bg-white border border-neutral-200 rounded-xl shadow-lg overflow-hidden">
          {showCurrentLocation && (
            <button
              onMouseDown={(e) => { e.preventDefault(); handleCurrentLocation() }}
              className="w-full flex items-center gap-3 px-4 py-3 text-left hover:bg-neutral-50 border-b border-neutral-100"
            >
              {geoLoading ? (
                <Loader2 className="w-4 h-4 text-primary-500 animate-spin flex-shrink-0" />
              ) : (
                <Navigation className="w-4 h-4 text-primary-500 flex-shrink-0" />
              )}
              <span className="text-sm font-medium text-primary-600">Use current location</span>
            </button>
          )}
          {suggestions.map((s) => (
            <button
              key={s.placeId}
              onMouseDown={(e) => { e.preventDefault(); handleSelect(s) }}
              className="w-full flex items-start gap-3 px-4 py-3 text-left hover:bg-neutral-50 border-b border-neutral-100 last:border-0"
            >
              <MapPin className="w-4 h-4 text-neutral-400 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-medium text-neutral-900">{s.mainText}</p>
                {s.secondaryText && <p className="text-xs text-neutral-500">{s.secondaryText}</p>}
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
