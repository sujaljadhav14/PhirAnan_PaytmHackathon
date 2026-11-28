'use client'
import React, { useRef, useEffect, useState, useCallback } from 'react'
import { parseUpiQr, type ParsedUpiQr } from '@/src/lib/qr'

interface CameraScannerProps {
  onScanned: (result: ParsedUpiQr) => void
  onUpload: () => void
  onManual: () => void
}

export function CameraScanner({ onScanned, onUpload, onManual }: CameraScannerProps) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [denied, setDenied] = useState(false)
  const [scanning, setScanning] = useState(false)
  const streamRef = useRef<MediaStream | null>(null)
  const rafRef = useRef<number>(0)
  const [laserY, setLaserY] = useState(60)
  const laserDir = useRef(1)

  const scan = useCallback(() => {
    if (!videoRef.current || !canvasRef.current) return
    const video = videoRef.current
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    if (!ctx || video.readyState !== video.HAVE_ENOUGH_DATA) {
      rafRef.current = requestAnimationFrame(scan)
      return
    }

    canvas.width = video.videoWidth
    canvas.height = video.videoHeight
    ctx.drawImage(video, 0, 0)
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height)

    // Animate laser
    setLaserY(prev => {
      const next = prev + laserDir.current * 1.2
      if (next > 85) laserDir.current = -1
      if (next < 15) laserDir.current = 1
      return next
    })

    import('jsqr').then(({ default: jsQR }) => {
      const code = jsQR(imageData.data, imageData.width, imageData.height)
      if (code) {
        const parsed = parseUpiQr(code.data)
        if (parsed) {
          // Stop scanning
          cancelAnimationFrame(rafRef.current)
          if (streamRef.current) {
            streamRef.current.getTracks().forEach(t => t.stop())
          }
          onScanned(parsed)
          return
        }
      }
      rafRef.current = requestAnimationFrame(scan)
    })
  }, [onScanned])

  useEffect(() => {
    navigator.mediaDevices
      .getUserMedia({ video: { facingMode: 'environment' } })
      .then(stream => {
        streamRef.current = stream
        if (videoRef.current) {
          videoRef.current.srcObject = stream
          videoRef.current.play()
          setScanning(true)
          rafRef.current = requestAnimationFrame(scan)
        }
      })
      .catch(() => {
        setDenied(true)
      })

    return () => {
      cancelAnimationFrame(rafRef.current)
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(t => t.stop())
      }
    }
  }, [scan])

  if (denied) {
    return (
      <div className="flex flex-col items-center text-center p-6">
        <div className="w-16 h-16 rounded-full bg-paper border-2 border-dashed border-warmBorder flex items-center justify-center mb-4">
          <svg className="w-7 h-7 text-muted" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.069A1 1 0 0121 8.82v6.361a1 1 0 01-1.447.894L15 14M3 8a2 2 0 012-2h8a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2V8z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3l18 18" />
          </svg>
        </div>
        <h3 className="font-bold text-ink text-base mb-1">Camera access needed</h3>
        <p className="text-muted text-sm mb-4">To scan your QR code, allow camera access in your browser settings, then reload this page.</p>
        <button
          onClick={onUpload}
          className="w-full h-12 bg-card border-2 border-ink text-ink font-bold text-sm rounded-btn mb-2"
        >
          Upload a photo of the QR
        </button>
        <button
          onClick={onManual}
          className="text-sm text-muted underline"
        >
          Type details instead
        </button>
      </div>
    )
  }

  return (
    <div className="flex flex-col items-center w-full">
      {/* Camera viewfinder */}
      <div className="relative w-full h-[320px] bg-primary-container rounded-[18px] overflow-hidden flex items-center justify-center"
        style={{ boxShadow: '4px 4px 0px rgba(16, 26, 43, 0.12)' }}>
        <video
          ref={videoRef}
          className="absolute inset-0 w-full h-full object-cover"
          playsInline
          muted
          aria-label="Camera viewfinder"
        />
        <canvas ref={canvasRef} className="hidden" />

        {/* Scan laser */}
        {scanning && (
          <div
            className="absolute left-10 right-10 h-0.5 bg-amber opacity-85 pointer-events-none z-10 transition-none"
            style={{ top: `${laserY}%`, boxShadow: '0 0 8px #F2A33A' }}
          />
        )}

        {/* Viewfinder corners */}
        <div className="absolute w-[210px] h-[210px] pointer-events-none flex items-center justify-center">
          {/* TL */}
          <div className="absolute top-0 left-0 w-8 h-8">
            <div className="absolute top-0 left-0 w-8 h-[3px] bg-amber rounded-full" />
            <div className="absolute top-0 left-0 w-[3px] h-8 bg-amber rounded-full" />
          </div>
          {/* TR */}
          <div className="absolute top-0 right-0 w-8 h-8">
            <div className="absolute top-0 right-0 w-8 h-[3px] bg-amber rounded-full" />
            <div className="absolute top-0 right-0 w-[3px] h-8 bg-amber rounded-full" />
          </div>
          {/* BL */}
          <div className="absolute bottom-0 left-0 w-8 h-8">
            <div className="absolute bottom-0 left-0 w-8 h-[3px] bg-amber rounded-full" />
            <div className="absolute bottom-0 left-0 w-[3px] h-8 bg-amber rounded-full" />
          </div>
          {/* BR */}
          <div className="absolute bottom-0 right-0 w-8 h-8">
            <div className="absolute bottom-0 right-0 w-8 h-[3px] bg-amber rounded-full" />
            <div className="absolute bottom-0 right-0 w-[3px] h-8 bg-amber rounded-full" />
          </div>
        </div>

        {!scanning && (
          <div className="text-card text-sm font-medium animate-pulse">Starting camera…</div>
        )}
      </div>
    </div>
  )
}
