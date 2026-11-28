'use client'
import React, { useEffect, useState } from 'react'

/** Draws a QR code for a URL with the `qrcode` library (ink on card colours). */
export function JoinQr({ url, size = 172, label = 'Shop join QR code' }: { url: string; size?: number; label?: string }) {
  const [dataUrl, setDataUrl] = useState<string | null>(null)
  useEffect(() => {
    let alive = true
    import('qrcode').then((QRCode) =>
      QRCode.toDataURL(url, { width: size * 2, margin: 1, color: { dark: '#101A2B', light: '#FCFAF5' } }).then((d) => {
        if (alive) setDataUrl(d)
      })
    )
    return () => {
      alive = false
    }
  }, [url, size])

  if (!dataUrl) return <div style={{ width: size, height: size }} className="bg-paper animate-pulse rounded" />
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={dataUrl} alt={label} width={size} height={size} />
}
