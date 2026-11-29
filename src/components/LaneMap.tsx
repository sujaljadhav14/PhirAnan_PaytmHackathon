'use client'
import React, { useEffect, useRef, useState } from 'react'
import 'maplibre-gl/dist/maplibre-gl.css'
import type { LanePin } from '@/src/lib/types'

const MAP_LOAD_TIMEOUT_MS = 8000

interface LaneMapProps {
  pins: LanePin[]
  center: { lat: number; lon: number }
  onPinClick?: (code: string) => void
}

// Illustrated fallback map — matches the Stitch screen 3 illustrated map style
function IllustratedFallback({ pins, onPinClick }: { pins: LanePin[]; onPinClick?: (code: string) => void }) {
  return (
    <div className="relative w-full h-full bg-paper overflow-hidden">
      {/* Perspective stage */}
      <div style={{ perspective: '750px', width: '100%', height: '100%', position: 'absolute', inset: 0 }}>
        <div style={{
          width: '520px', height: '580px',
          position: 'absolute', top: '-45px', left: '-65px',
          transform: 'rotateX(46deg) rotateZ(-12deg)',
          transformOrigin: 'center center',
        }}>
          {/* Map blocks */}
          <div className="absolute top-2 left-6 w-32 h-24 rounded-2xl bg-mapBlock" style={{ boxShadow: '6px 8px 0px #D2C7AE' }} />
          <div className="absolute top-2 left-44 w-40 h-24 rounded-2xl bg-mapBlock" style={{ boxShadow: '6px 8px 0px #D2C7AE' }} />
          <div className="absolute top-2 left-[360px] w-28 h-24 rounded-2xl bg-mapBlock" style={{ boxShadow: '6px 8px 0px #D2C7AE' }} />
          <div className="absolute top-[136px] left-4 w-[136px] h-36 rounded-2xl bg-mapBlock" style={{ boxShadow: '6px 8px 0px #D2C7AE' }} />
          <div className="absolute top-[136px] left-44 w-44 h-40 rounded-2xl bg-mapBlock" style={{ boxShadow: '6px 8px 0px #D2C7AE' }} />
          <div className="absolute top-[136px] left-[376px] w-32 h-36 rounded-2xl bg-mapPark" style={{ boxShadow: '6px 8px 0px #D2C7AE' }} />
          <div className="absolute top-[320px] left-2 w-36 h-48 rounded-2xl bg-mapBlock" style={{ boxShadow: '6px 8px 0px #D2C7AE' }} />
          <div className="absolute top-[328px] left-44 w-44 h-44 rounded-2xl bg-mapBlock" style={{ boxShadow: '6px 8px 0px #D2C7AE' }} />
          <div className="absolute top-[312px] left-[376px] w-32 h-48 rounded-2xl bg-mapBlock" style={{ boxShadow: '6px 8px 0px #D2C7AE' }} />

          {/* Pins */}
          {/* The drawing has room for 3 named pins: show the customer's collected shops */}
          {pins.filter((p) => p.collected).slice(0, 3).map((pin, i) => {
            const positions = [
              { top: '144px', left: '104px' },
              { top: '120px', left: '248px' },
              { top: '312px', left: '176px' },
            ]
            const pos = positions[i] || { top: '100px', left: '100px' }
            if (pin.collected && pin.code) {
              const initial = pin.name?.[0]?.toUpperCase() ?? '?'
              return (
                <div key={pin.code} style={{ position: 'absolute', ...pos, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                  <div
                    onClick={() => pin.code && onPinClick?.(pin.code)}
                    style={{
                      width: '44px', height: '44px', borderRadius: '9999px',
                      background: '#F2A33A', border: '3px solid #FCFAF5',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      cursor: 'pointer', boxShadow: '0 4px 10px rgba(16, 26, 43, 0.18)',
                    }}
                  >
                    <span style={{ color: '#101A2B', fontWeight: 700, fontSize: '18px' }}>{initial}</span>
                  </div>
                  <div style={{
                    marginTop: '4px', padding: '2px 10px', background: '#FCFAF5',
                    borderRadius: '9999px', boxShadow: '0 1px 2px rgba(0,0,0,0.1)',
                  }}>
                    <span style={{ fontSize: '11px', fontWeight: 700, color: '#101A2B', whiteSpace: 'nowrap' }}>
                      {pin.name}
                    </span>
                  </div>
                </div>
              )
            }
            return null
          })}

          {/* Uncollected pins */}
          {pins.filter(p => !p.collected).slice(0, 2).map((pin, i) => {
            const positions = [
              { top: '64px', left: '312px' },
              { top: '288px', left: '32px' },
            ]
            const pos = positions[i] || { top: '200px', left: '200px' }
            return (
              <div key={i} style={{ position: 'absolute', ...pos, width: '36px', height: '36px', borderRadius: '9999px', background: '#FCFAF5', border: '2px dashed #8793A6', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <span style={{ fontSize: '14px', fontWeight: 700, color: '#8793A6' }}>?</span>
              </div>
            )
          })}

          {/* You are here */}
          <div style={{ position: 'absolute', top: '272px', left: '168px', width: '48px', height: '48px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <div style={{ position: 'absolute', width: '48px', height: '48px', borderRadius: '9999px', background: '#136B5E', opacity: 0.2 }} />
            <div style={{ position: 'relative', width: '16px', height: '16px', borderRadius: '9999px', background: '#136B5E', border: '2px solid #FCFAF5' }} />
          </div>
        </div>
      </div>

      {/* Top fade */}
      <div className="absolute top-0 inset-x-0 h-16 pointer-events-none z-10"
        style={{ background: 'linear-gradient(to bottom, #F7F4EC, rgba(247,244,236,0.7), transparent)' }} />
    </div>
  )
}

export function LaneMap({ pins, center, onPinClick }: LaneMapProps) {
  const mapRef = useRef<HTMLDivElement>(null)
  const loadedRef = useRef(false)
  const [mapError, setMapError] = useState(false)
  const mapInstanceRef = useRef<unknown>(null)

  useEffect(() => {
    let map: unknown = null

    const initMap = async () => {
      try {
        const maplibre = await import('maplibre-gl')

        if (!mapRef.current) return

        map = new maplibre.Map({
          container: mapRef.current,
          style: 'https://basemaps.cartocdn.com/gl/positron-gl-style/style.json',
          center: [center.lon, center.lat],
          zoom: 15,
          pitch: 50,
          bearing: -15,
          attributionControl: { compact: false }, // CARTO/OSM attribution stays visible (CLAUDE.md rule 9)
        })

        const m = map as InstanceType<typeof maplibre.Map>

        m.on('load', () => {
          loadedRef.current = true

          // Add pins as HTML markers
          pins.forEach((pin) => {
            const el = document.createElement('div')

            if (pin.collected && pin.code) {
              const initial = pin.name?.[0]?.toUpperCase() ?? '?'
              el.innerHTML = `
                <div style="display:flex;flex-direction:column;align-items:center;cursor:pointer">
                  <div style="width:44px;height:44px;border-radius:9999px;background:#F2A33A;border:3px solid #FCFAF5;display:flex;align-items:center;justify-content:center;box-shadow:0 4px 10px rgba(16,26,43,0.18)">
                    <span style="color:#101A2B;font-weight:700;font-size:18px;font-family:DM Sans,sans-serif">${initial}</span>
                  </div>
                  <div style="margin-top:4px;padding:2px 10px;background:#FCFAF5;border-radius:9999px;box-shadow:0 1px 2px rgba(0,0,0,0.1)">
                    <span style="font-size:11px;font-weight:700;color:#101A2B;white-space:nowrap;font-family:DM Sans,sans-serif">${pin.name}</span>
                  </div>
                </div>
              `
              if (pin.code) {
                el.addEventListener('click', () => onPinClick?.(pin.code!))
              }
            } else {
              el.innerHTML = `
                <div style="width:36px;height:36px;border-radius:9999px;background:#FCFAF5;border:2px dashed #8793A6;display:flex;align-items:center;justify-content:center">
                  <span style="font-size:14px;font-weight:700;color:#8793A6;font-family:DM Sans,sans-serif">?</span>
                </div>
              `
            }

            new maplibre.Marker({ element: el })
              .setLngLat([pin.lon, pin.lat])
              .addTo(m)
          })

          // "You are here" marker
          const youEl = document.createElement('div')
          youEl.innerHTML = `
            <div style="width:48px;height:48px;display:flex;align-items:center;justify-content:center;position:relative">
              <div style="position:absolute;width:48px;height:48px;border-radius:9999px;background:#136B5E;opacity:0.2"></div>
              <div style="position:relative;width:16px;height:16px;border-radius:9999px;background:#136B5E;border:2px solid #FCFAF5"></div>
            </div>
          `
          new maplibre.Marker({ element: youEl })
            .setLngLat([center.lon, center.lat])
            .addTo(m)
        })

        m.on('error', () => {
          setMapError(true)
        })

        mapInstanceRef.current = m
      } catch {
        setMapError(true)
      }
    }

    initMap()

    // If the tiles have not loaded after a few seconds (slow network, no WebGL),
    // show the illustrated map instead of a blank box.
    const fallbackTimer = setTimeout(() => {
      if (!loadedRef.current) setMapError(true)
    }, MAP_LOAD_TIMEOUT_MS)

    return () => {
      clearTimeout(fallbackTimer)
      if (mapInstanceRef.current) {
        try {
          (mapInstanceRef.current as { remove: () => void }).remove()
        } catch {
          // ignore
        }
      }
    }
  }, [center.lat, center.lon]) // eslint-disable-line

  if (mapError) {
    return <IllustratedFallback pins={pins} onPinClick={onPinClick} />
  }

  return (
    <div className="relative w-full h-full">
      <div ref={mapRef} className="w-full h-full" />
      {/* Top fade gradient */}
      <div
        className="absolute top-0 inset-x-0 h-16 pointer-events-none z-10"
        style={{ background: 'linear-gradient(to bottom, #F7F4EC, rgba(247,244,236,0.7), transparent)' }}
      />
    </div>
  )
}
