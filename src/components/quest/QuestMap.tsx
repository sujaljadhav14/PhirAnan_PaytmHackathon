'use client'
import React, { useEffect, useRef, useState, useCallback } from 'react'
import 'maplibre-gl/dist/maplibre-gl.css'
import { Plus, Minus, Crosshair } from 'lucide-react'

export interface QuestShopNode {
  id: string
  code?: string
  name: string
  category: string
  lat: number
  lon: number
  collected: boolean
  distanceM: number
  visits: number
  lastVisitDays?: number
  latestUpdate?: string
  campaign?: string
  hint?: string
}

interface QuestMapProps {
  shops: QuestShopNode[]
  center: { lat: number; lon: number }
  selectedId: string | null
  onSelectShop: (shop: QuestShopNode) => void
}

export function QuestMap({ shops, center, selectedId, onSelectShop }: QuestMapProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const mapRef = useRef<unknown>(null)
  const markersRef = useRef<Array<{ remove: () => void }>>([])
  const [mapError, setMapError] = useState(false)
  const [fallbackZoom, setFallbackZoom] = useState(1)
  const [geoNotice, setGeoNotice] = useState<string | null>(null)

  const renderMarkers = useCallback(
    async (mapInstance: unknown) => {
      const maplibre = await import('maplibre-gl')
      const m = mapInstance as InstanceType<typeof maplibre.Map>

      // Clear previous markers
      markersRef.current.forEach((mk) => mk.remove())
      markersRef.current = []

      shops.forEach((shop) => {
        const isSelected = shop.id === selectedId
        const el = document.createElement('button')
        el.type = 'button'
        el.setAttribute('aria-label', shop.collected ? shop.name : `Undiscovered ${shop.category}`)
        el.style.background = 'transparent'
        el.style.border = 'none'
        el.style.padding = '0'
        el.style.cursor = 'pointer'

        if (shop.collected) {
          const initial = shop.name.trim()[0]?.toUpperCase() ?? '?'
          el.innerHTML = `
            <div style="display:flex;flex-direction:column;align-items:center;transition:transform 0.2s ease;transform:${isSelected ? 'scale(1.12)' : 'scale(1)'}">
              <div style="position:relative;width:44px;height:44px;border-radius:9999px;background:${isSelected ? '#094CB2' : '#F2A33A'};border:3px solid #FFFFFF;display:flex;align-items:center;justify-content:center;box-shadow:0 8px 20px rgba(22,25,34,0.18)">
                <span style="color:${isSelected ? '#FFFFFF' : '#161922'};font-weight:700;font-size:17px;font-family:Inter,sans-serif">${initial}</span>
                <span style="position:absolute;bottom:-2px;right:-2px;width:15px;height:15px;border-radius:9999px;background:#136B5E;border:2px solid #FFFFFF;display:flex;align-items:center;justify-content:center">
                  <svg width="8" height="8" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
                </span>
              </div>
              <div style="margin-top:5px;padding:3px 10px;background:${isSelected ? '#094CB2' : 'rgba(255,255,255,0.95)'};border-radius:8px;box-shadow:0 4px 12px rgba(22,25,34,0.12)">
                <span style="font-size:11px;font-weight:600;color:${isSelected ? '#FFFFFF' : '#161922'};white-space:nowrap;font-family:Inter,sans-serif">${shop.name}</span>
              </div>
            </div>
          `
        } else {
          el.innerHTML = `
            <div style="display:flex;flex-direction:column;align-items:center;transition:transform 0.2s ease;transform:${isSelected ? 'scale(1.12)' : 'scale(1)'}">
              <div style="width:38px;height:38px;border-radius:9999px;background:${isSelected ? '#094CB2' : '#FAF8F4'};border:2px dashed ${isSelected ? '#FFFFFF' : '#6D5E00'};display:flex;align-items:center;justify-content:center;box-shadow:0 6px 16px rgba(22,25,34,0.12)">
                <span style="font-size:14px;font-weight:700;color:${isSelected ? '#FFFFFF' : '#6D5E00'};font-family:Inter,sans-serif">?</span>
              </div>
              ${
                isSelected
                  ? `<div style="margin-top:4px;padding:2px 8px;background:#094CB2;border-radius:6px;box-shadow:0 4px 10px rgba(22,25,34,0.14)">
                      <span style="font-size:10px;font-weight:600;color:#FFFFFF;white-space:nowrap;font-family:Inter,sans-serif">Undiscovered</span>
                    </div>`
                  : ''
              }
            </div>
          `
        }

        el.addEventListener('click', (e) => {
          e.stopPropagation()
          onSelectShop(shop)
        })

        const marker = new maplibre.Marker({ element: el, anchor: 'center' })
          .setLngLat([shop.lon, shop.lat])
          .addTo(m)
        markersRef.current.push(marker)
      })

      // Customer location marker (distinct #094CB2 pulsing ring)
      const youEl = document.createElement('div')
      youEl.setAttribute('aria-label', 'Your location')
      youEl.innerHTML = `
        <div style="width:48px;height:48px;display:flex;align-items:center;justify-content:center;position:relative;pointer-events:none">
          <div style="position:absolute;width:44px;height:44px;border-radius:9999px;background:#094CB2;opacity:0.18"></div>
          <div style="position:relative;width:16px;height:16px;border-radius:9999px;background:#094CB2;border:3px solid #FFFFFF;box-shadow:0 2px 8px rgba(9,76,178,0.45)"></div>
        </div>
      `
      const youMarker = new maplibre.Marker({ element: youEl, anchor: 'center' })
        .setLngLat([center.lon, center.lat])
        .addTo(m)
      markersRef.current.push(youMarker)
    },
    [shops, selectedId, center.lat, center.lon, onSelectShop]
  )

  useEffect(() => {
    let mounted = true

    const init = async () => {
      try {
        const maplibre = await import('maplibre-gl')
        if (!containerRef.current || !mounted) return

        const m = new maplibre.Map({
          container: containerRef.current,
          style: 'https://basemaps.cartocdn.com/gl/positron-gl-style/style.json',
          center: [center.lon, center.lat],
          zoom: 15.6,
          pitch: 42,
          bearing: -12,
          attributionControl: { compact: true },
        })

        mapRef.current = m

        m.on('load', () => {
          if (mounted) renderMarkers(m)
        })

        m.on('error', () => {
          if (mounted) setMapError(true)
        })
      } catch {
        if (mounted) setMapError(true)
      }
    }

    init()

    return () => {
      mounted = false
      markersRef.current.forEach((mk) => mk.remove())
      markersRef.current = []
      if (mapRef.current) {
        try {
          ;(mapRef.current as { remove: () => void }).remove()
        } catch {
          // ignore
        }
        mapRef.current = null
      }
    }
  }, [center.lat, center.lon]) // eslint-disable-line react-hooks/exhaustive-deps

  // Re-render markers when selection or collection state changes
  useEffect(() => {
    if (mapRef.current && !mapError) {
      renderMarkers(mapRef.current)
    }
  }, [shops, selectedId, mapError, renderMarkers])

  const handleZoom = (delta: number) => {
    if (mapError) {
      setFallbackZoom((z) => Math.min(1.4, Math.max(0.85, +(z + delta * 0.12).toFixed(2))))
      return
    }
    const m = mapRef.current as { getZoom?: () => number; zoomTo?: (z: number) => void } | null
    if (m?.getZoom && m?.zoomTo) {
      m.zoomTo(m.getZoom() + delta * 0.7)
    }
  }

  const handleRecenter = () => {
    const flyToCenter = (lon: number, lat: number, msg: string) => {
      setGeoNotice(msg)
      setTimeout(() => setGeoNotice(null), 2800)
      if (!mapError) {
        const m = mapRef.current as { flyTo?: (opts: unknown) => void } | null
        m?.flyTo?.({ center: [lon, lat], zoom: 15.6, duration: 700 })
      } else {
        setFallbackZoom(1)
      }
    }

    if (typeof navigator !== 'undefined' && navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          flyToCenter(pos.coords.longitude, pos.coords.latitude, 'Centered on your location')
        },
        () => {
          flyToCenter(center.lon, center.lat, 'Centered on demo location: Marol Lane')
        },
        { timeout: 3000 }
      )
    } else {
      flyToCenter(center.lon, center.lat, 'Centered on demo location: Marol Lane')
    }
  }

  return (
    <div className="relative w-full h-full bg-alex-surface-low overflow-hidden">
      {mapError ? (
        /* Warm editorial fallback map if tile server is unreachable */
        <div
          className="relative w-full h-full bg-[#F6F2E9] overflow-hidden transition-transform duration-300"
          style={{ transform: `scale(${fallbackZoom})` }}
        >
          <svg
            className="absolute inset-0 w-full h-full"
            viewBox="0 0 800 600"
            fill="none"
            aria-hidden="true"
          >
            <rect x="40" y="36" width="210" height="140" rx="16" fill="#EAE4D6" />
            <rect x="280" y="36" width="230" height="125" rx="16" fill="#FFFFFF" />
            <rect x="540" y="36" width="210" height="160" rx="16" fill="#EAE4D6" />
            <rect x="40" y="210" width="180" height="175" rx="16" fill="#FFFFFF" />
            <rect x="255" y="195" width="255" height="165" rx="16" fill="#EAE4D6" />
            <rect x="540" y="225" width="210" height="150" rx="16" fill="#DDE8DF" />
            <rect x="40" y="420" width="250" height="140" rx="16" fill="#EAE4D6" />
            <rect x="325" y="395" width="425" height="165" rx="16" fill="#FFFFFF" />
          </svg>

          {/* Well-spaced fallback pins */}
          {shops.map((shop, idx) => {
            const coords = [
              { top: '24%', left: '24%' },
              { top: '34%', left: '66%' },
              { top: '62%', left: '42%' },
              { top: '18%', left: '52%' },
              { top: '52%', left: '16%' },
              { top: '74%', left: '72%' },
              { top: '22%', left: '80%' },
              { top: '76%', left: '22%' },
            ]
            const pos = coords[idx % coords.length]
            const isSelected = shop.id === selectedId
            return (
              <button
                key={shop.id}
                type="button"
                onClick={() => onSelectShop(shop)}
                style={{ top: pos.top, left: pos.left }}
                className="absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center cursor-pointer focus-visible:outline-[#094CB2]"
              >
                {shop.collected ? (
                  <>
                    <div
                      className={`w-11 h-11 rounded-full flex items-center justify-center border-2 border-white transition-transform ${
                        isSelected ? 'bg-[#094CB2] text-white scale-110' : 'bg-[#F2A33A] text-alex-ink'
                      }`}
                      style={{ boxShadow: '0 8px 20px rgba(22,25,34,0.16)' }}
                    >
                      <span className="font-inter font-bold text-base">{shop.name[0]}</span>
                    </div>
                    <span
                      className={`mt-1 px-2.5 py-0.5 rounded-md font-inter text-[11px] font-semibold whitespace-nowrap ${
                        isSelected ? 'bg-[#094CB2] text-white' : 'bg-white/95 text-alex-ink'
                      }`}
                      style={{ boxShadow: '0 4px 10px rgba(22,25,34,0.1)' }}
                    >
                      {shop.name}
                    </span>
                  </>
                ) : (
                  <div
                    className={`w-9 h-9 rounded-full border-2 border-dashed flex items-center justify-center transition-transform ${
                      isSelected
                        ? 'bg-[#094CB2] text-white border-white scale-110'
                        : 'bg-alex-surface text-alex-gold border-alex-gold'
                    }`}
                  >
                    <span className="font-inter text-sm font-bold">?</span>
                  </div>
                )}
              </button>
            )
          })}

          {/* Customer location */}
          <div
            style={{ top: '48%', left: '48%' }}
            className="absolute -translate-x-1/2 -translate-y-1/2 w-12 h-12 flex items-center justify-center pointer-events-none"
          >
            <span className="absolute w-10 h-10 rounded-full bg-[#094CB2]/20 animate-ping motion-reduce:animate-none" />
            <span className="relative w-4 h-4 rounded-full bg-[#094CB2] border-[3px] border-white" />
          </div>
        </div>
      ) : (
        /* MapLibre GL canvas with warm ivory editorial tint */
        <div
          ref={containerRef}
          className="w-full h-full"
          style={{ filter: 'sepia(14%) saturate(85%) brightness(101%)' }}
        />
      )}

      {/* Floating Map Controls (Top-Right) */}
      <div className="absolute top-4 right-4 z-20 flex flex-col gap-2">
        <div
          className="rounded-xl bg-alex-surface-lowest/85 backdrop-blur-[20px] p-1 flex flex-col gap-1"
          style={{ boxShadow: '0 8px 24px rgba(22, 25, 34, 0.08)' }}
        >
          <button
            type="button"
            onClick={() => handleZoom(1)}
            className="w-10 h-10 rounded-lg flex items-center justify-center text-alex-ink hover:bg-alex-surface-high transition-colors"
            aria-label="Zoom in"
          >
            <Plus className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => handleZoom(-1)}
            className="w-10 h-10 rounded-lg flex items-center justify-center text-alex-ink hover:bg-alex-surface-high transition-colors"
            aria-label="Zoom out"
          >
            <Minus className="w-4 h-4" />
          </button>
        </div>

        <button
          type="button"
          onClick={handleRecenter}
          className="w-12 h-12 rounded-xl bg-alex-surface-lowest/85 backdrop-blur-[20px] flex items-center justify-center text-[#094CB2] hover:bg-alex-surface-lowest transition-colors"
          style={{ boxShadow: '0 8px 24px rgba(22, 25, 34, 0.08)' }}
          aria-label="Recenter on my location"
          title="Recenter on my location"
        >
          <Crosshair className="w-4 h-4" />
        </button>
      </div>

      {/* Floating Map Legend (Bottom-Left) */}
      <div
        className="absolute bottom-4 left-4 z-20 rounded-xl bg-alex-surface-lowest/85 backdrop-blur-[20px] px-3.5 py-2.5 flex items-center gap-4 text-[11px] font-inter text-alex-ink"
        style={{ boxShadow: '0 8px 24px rgba(22, 25, 34, 0.08)' }}
      >
        <span className="inline-flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-full bg-[#F2A33A] inline-block" />
          Collected
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-full border border-dashed border-alex-gold bg-alex-surface inline-block" />
          Undiscovered
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-full bg-[#094CB2] inline-block" />
          You
        </span>
      </div>

      {/* Geo feedback toast */}
      {geoNotice && (
        <div
          className="absolute top-4 left-4 z-20 rounded-lg bg-alex-surface-lowest/90 backdrop-blur-[20px] px-3 py-2 text-xs font-inter font-medium text-alex-ink"
          style={{ boxShadow: '0 8px 20px rgba(22, 25, 34, 0.1)' }}
        >
          {geoNotice}
        </div>
      )}
    </div>
  )
}
