'use client'

import { useEffect, useRef, useState } from 'react'
import type LType from 'leaflet'
import { MapPin, Search, Crosshair } from 'lucide-react'
import { Input } from '@/components/ui/input'
import {
  type LocalGeoResult,
  type LocalPlace,
  reverseGeocodeLocal,
  searchLocalPlaces,
} from '@/lib/localGeo'

interface LocationMapPickerProps {
  lat: number
  lng: number
  address?: string
  ward?: string
  accuracyMeters?: number | null
  interactive?: boolean
  heightClass?: string
  onLocationChange?: (geo: LocalGeoResult) => void
  onDetectGps?: () => void
  geoLoading?: boolean
}

export function LocationMapPicker({
  lat,
  lng,
  address,
  ward,
  accuracyMeters = null,
  interactive = true,
  heightClass = 'h-48',
  onLocationChange,
  onDetectGps,
  geoLoading = false,
}: LocationMapPickerProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const mapRef = useRef<LType.Map | null>(null)
  const markerRef = useRef<LType.Marker | null>(null)
  const circleRef = useRef<LType.Circle | null>(null)
  const leafletRef = useRef<typeof LType | null>(null)
  const onChangeRef = useRef(onLocationChange)
  const [query, setQuery] = useState('')
  const [showSuggestions, setShowSuggestions] = useState(false)

  useEffect(() => {
    onChangeRef.current = onLocationChange
  }, [onLocationChange])

  const suggestions: LocalPlace[] = query.trim() ? searchLocalPlaces(query, 6) : []

  useEffect(() => {
    if (!containerRef.current) return
    let cancelled = false

    import('leaflet').then((L) => {
      if (cancelled || !containerRef.current) return

      if (mapRef.current) {
        mapRef.current.remove()
        mapRef.current = null
        markerRef.current = null
        circleRef.current = null
      }

      leafletRef.current = L

      const map = L.map(containerRef.current, {
        center: [lat, lng],
        zoom: 16,
        zoomControl: true,
        attributionControl: false,
      })

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19,
      }).addTo(map)

      const pinIcon = L.divIcon({
        html: `
          <div style="
            width: 28px;
            height: 28px;
            border-radius: 9999px 9999px 9999px 0;
            transform: rotate(-45deg);
            background: #0F766E;
            border: 3px solid #ffffff;
            box-shadow: 0 3px 10px rgba(0,0,0,0.3);
            display: flex;
            align-items: center;
            justify-content: center;
          ">
            <div style="
              width: 8px;
              height: 8px;
              border-radius: 9999px;
              background: #ffffff;
              transform: rotate(45deg);
            "></div>
          </div>
        `,
        className: 'civic-safe-pin',
        iconSize: [28, 28],
        iconAnchor: [14, 28],
      })

      const marker = L.marker([lat, lng], {
        icon: pinIcon,
        draggable: interactive,
      }).addTo(map)

      if (interactive) {
        marker.on('dragend', () => {
          const pos = marker.getLatLng()
          const resolved = reverseGeocodeLocal(pos.lat, pos.lng, 'map')
          onChangeRef.current?.(resolved)
        })

        map.on('click', (e: LType.LeafletMouseEvent) => {
          marker.setLatLng(e.latlng)
          const resolved = reverseGeocodeLocal(e.latlng.lat, e.latlng.lng, 'map')
          onChangeRef.current?.(resolved)
        })
      }

      mapRef.current = map
      markerRef.current = marker

      if (accuracyMeters && accuracyMeters > 0 && accuracyMeters <= 2000) {
        circleRef.current = L.circle([lat, lng], {
          radius: accuracyMeters,
          color: '#0F766E',
          weight: 1,
          fillColor: '#0F766E',
          fillOpacity: 0.1,
        }).addTo(map)
      }

      setTimeout(() => {
        if (!cancelled) map.invalidateSize()
      }, 150)
    })

    return () => {
      cancelled = true
      if (mapRef.current) {
        mapRef.current.remove()
        mapRef.current = null
        markerRef.current = null
        circleRef.current = null
      }
    }
    // Re-create map only when mount/interactive mode changes
  }, [interactive])

  // Sync external lat/lng and accuracy circle smoothly without tearing down the map
  useEffect(() => {
    if (markerRef.current && mapRef.current) {
      markerRef.current.setLatLng([lat, lng])
      mapRef.current.setView([lat, lng], Math.max(mapRef.current.getZoom(), 16), {
        animate: true,
      })
      if (circleRef.current) {
        circleRef.current.remove()
        circleRef.current = null
      }
      if (leafletRef.current && accuracyMeters && accuracyMeters > 0 && accuracyMeters <= 2000) {
        circleRef.current = leafletRef.current
          .circle([lat, lng], {
            radius: accuracyMeters,
            color: '#0F766E',
            weight: 1,
            fillColor: '#0F766E',
            fillOpacity: 0.1,
          })
          .addTo(mapRef.current)
      }
    }
  }, [lat, lng, accuracyMeters])

  const selectPlace = (place: LocalPlace) => {
    const resolved = reverseGeocodeLocal(place.lat, place.lng, 'search')
    onLocationChange?.({
      ...resolved,
      address: `${place.name}, ${place.city}`,
      ward: place.ward,
    })
    setQuery(place.area)
    setShowSuggestions(false)
  }

  return (
    <div className="space-y-2">
      {interactive && (
        <div className="relative flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-zinc-400" />
            <Input
              value={query}
              onFocus={() => setShowSuggestions(true)}
              onChange={(e) => {
                setQuery(e.target.value)
                setShowSuggestions(true)
              }}
              placeholder="Search area or city (e.g. Velachery, Madurai, Bengaluru)"
              className="h-8 pl-8 text-xs bg-white border-zinc-200 rounded-lg"
            />
            {showSuggestions && suggestions.length > 0 && (
              <div className="absolute left-0 right-0 top-9 z-[500] bg-white border border-zinc-200 rounded-lg shadow-md max-h-44 overflow-y-auto divide-y divide-zinc-100">
                {suggestions.map((p) => (
                  <button
                    key={`${p.name}-${p.lat}`}
                    type="button"
                    onClick={() => selectPlace(p)}
                    className="w-full px-3 py-2 text-left hover:bg-zinc-50 flex items-center justify-between gap-2 text-xs"
                  >
                    <span className="truncate font-medium text-zinc-900">{p.name}</span>
                    <span className="text-[10px] font-mono text-zinc-500 shrink-0">{p.ward}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {onDetectGps && (
            <button
              type="button"
              onClick={onDetectGps}
              disabled={geoLoading}
              className="h-8 px-2.5 rounded-lg border border-zinc-200 bg-white hover:bg-zinc-50 text-xs font-medium text-zinc-700 flex items-center gap-1.5 shrink-0 disabled:opacity-50"
              title="Use my current GPS location"
            >
              <Crosshair className="h-3.5 w-3.5 text-[#0F766E]" />
              <span>{geoLoading ? 'Locating…' : 'Use GPS'}</span>
            </button>
          )}
        </div>
      )}

      <div className="relative rounded-lg overflow-hidden border border-zinc-200 bg-[#EDEBE6]">
        <div ref={containerRef} className={`w-full ${heightClass}`} />
        <div className="px-3 py-2 bg-white border-t border-zinc-200 flex items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-1.5 min-w-0">
            <MapPin className="h-3.5 w-3.5 text-[#0F766E] shrink-0" />
            <span className="font-medium text-zinc-900 truncate">
              {address || `${lat.toFixed(4)}, ${lng.toFixed(4)}`}
            </span>
          </div>
          <div className="flex items-center gap-2 shrink-0 text-[11px] font-mono text-zinc-500">
            {accuracyMeters && accuracyMeters > 0 && (
              <span className="text-[#0F766E]">±{Math.round(accuracyMeters)}m</span>
            )}
            {ward && <span>{ward}</span>}
            <span>{lat.toFixed(5)}, {lng.toFixed(5)}</span>
          </div>
        </div>
      </div>

      {interactive && (
        <p className="text-[11px] text-zinc-500">
          Tap the map or drag the pin to mark the exact street spot.
        </p>
      )}
    </div>
  )
}
