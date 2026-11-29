'use client'
import React, { useEffect, useRef, useState } from 'react'
import 'maplibre-gl/dist/maplibre-gl.css'
import { config } from '@/src/config'

interface Props {
  value: { lat: number; lon: number } | null
  onChange: (v: { lat: number; lon: number }) => void
}

const PICKER_ZOOM = 16

/**
 * Shop location (UI_SPEC M2): "Use my location" plus a small map with a draggable
 * pin. Geolocation never blocks: if it is denied, drag the pin or tap the map.
 */
export function LocationPicker({ value, onChange }: Props) {
  const mapEl = useRef<HTMLDivElement>(null)
  const mapRef = useRef<{ setCenter: (c: [number, number]) => void; remove: () => void } | null>(null)
  const markerRef = useRef<{ setLngLat: (c: [number, number]) => void } | null>(null)
  const onChangeRef = useRef(onChange)
  onChangeRef.current = onChange
  const [status, setStatus] = useState<'idle' | 'locating' | 'denied' | 'ok'>('idle')
  const [mapFailed, setMapFailed] = useState(false)

  const start = value ?? { lat: config.dev.seedCenter.lat, lon: config.dev.seedCenter.lon }

  useEffect(() => {
    let cancelled = false
    import('maplibre-gl')
      .then((maplibre) => {
        if (cancelled || !mapEl.current) return
        const map = new maplibre.Map({
          container: mapEl.current,
          style: 'https://basemaps.cartocdn.com/gl/positron-gl-style/style.json',
          center: [start.lon, start.lat],
          zoom: PICKER_ZOOM,
          attributionControl: { compact: false },
        })
        map.on('error', () => setMapFailed(true))
        const el = document.createElement('div')
        el.innerHTML =
          '<div style="width:36px;height:36px;border-radius:9999px;background:#F2A33A;border:3px solid #FCFAF5;box-shadow:0 4px 10px rgba(16,26,43,.25)"></div>'
        const marker = new maplibre.Marker({ element: el, draggable: true }).setLngLat([start.lon, start.lat]).addTo(map)
        marker.on('dragend', () => {
          const p = marker.getLngLat()
          onChangeRef.current({ lat: p.lat, lon: p.lng })
        })
        map.on('click', (e) => {
          marker.setLngLat(e.lngLat)
          onChangeRef.current({ lat: e.lngLat.lat, lon: e.lngLat.lng })
        })
        mapRef.current = map
        markerRef.current = marker
      })
      .catch(() => setMapFailed(true))
    return () => {
      cancelled = true
      mapRef.current?.remove()
    }
    // the map is created once; later moves go through setCenter/setLngLat
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const useMyLocation = () => {
    if (!navigator.geolocation) {
      setStatus('denied')
      return
    }
    setStatus('locating')
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const v = { lat: pos.coords.latitude, lon: pos.coords.longitude }
        onChange(v)
        mapRef.current?.setCenter([v.lon, v.lat])
        markerRef.current?.setLngLat([v.lon, v.lat])
        setStatus('ok')
      },
      () => setStatus('denied'),
      { enableHighAccuracy: true, timeout: 10_000, maximumAge: 60_000 }
    )
  }

  return (
    <div className="flex flex-col gap-2">
      <button
        type="button"
        onClick={useMyLocation}
        className="w-full h-12 bg-card text-ink font-bold text-sm rounded-btn border-2 border-ink"
      >
        {status === 'locating' ? 'Finding you…' : 'Use my location'}
      </button>
      {status === 'denied' && (
        <p className="text-muted text-xs">Location is off. Drag the pin or tap the map where your shop is.</p>
      )}
      {!mapFailed ? (
        <div ref={mapEl} className="w-full h-44 rounded-card border-2 border-warmBorder overflow-hidden" aria-label="Map: drag the pin to your shop" />
      ) : (
        <p className="text-muted text-xs">The map could not load. Use “Use my location”.</p>
      )}
      <p className="text-muted text-xs">
        {value ? `Pin set (${value.lat.toFixed(5)}, ${value.lon.toFixed(5)}).` : 'Set your shop’s location: use your location, or drag the pin.'}
      </p>
    </div>
  )
}
