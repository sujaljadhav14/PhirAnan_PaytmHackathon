'use client'
import React, { useRef, useState, useEffect, useCallback } from 'react'
import {
  Camera,
  Upload,
  Keyboard,
  ShieldCheck,
  QrCode,
  Lock,
  CheckCircle2,
  AlertCircle,
  RotateCcw,
  ArrowLeft,
} from 'lucide-react'
import { PhirAanaLogo } from '@/src/components/PhirAanaLogo'
import { parseUpiQr, isValidUpiId, maskUpiId, type ParsedUpiQr } from '@/src/lib/qr'

type Mode = 'camera' | 'upload' | 'manual'
type CameraStatus = 'idle' | 'starting' | 'active' | 'denied' | 'unavailable'

interface QrConnectStepProps {
  onConfirm: (result: ParsedUpiQr) => void
}

const MAX_FILE_BYTES = 10 * 1024 * 1024 // 10 MB
const ALLOWED_MIME = ['image/jpeg', 'image/jpg', 'image/png']

export function QrConnectStep({ onConfirm }: QrConnectStepProps) {
  const [mode, setMode] = useState<Mode>('camera')
  const [camStatus, setCamStatus] = useState<CameraStatus>('idle')
  const [scanError, setScanError] = useState<string | null>(null)
  const [decoded, setDecoded] = useState<ParsedUpiQr | null>(null)
  const [editedName, setEditedName] = useState('')

  // Upload state
  const [uploadPreview, setUploadPreview] = useState<string | null>(null)
  const [uploadProcessing, setUploadProcessing] = useState(false)
  const [uploadError, setUploadError] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  // Manual entry state
  const [manualName, setManualName] = useState('')
  const [manualPa, setManualPa] = useState('')
  const [manualError, setManualError] = useState<string | null>(null)

  // Camera refs
  const videoRef = useRef<HTMLVideoElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const rafRef = useRef<number>(0)
  const lastInvalidRef = useRef<number>(0)
  const lockedRef = useRef<boolean>(false)

  const stopCamera = useCallback(() => {
    cancelAnimationFrame(rafRef.current)
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop())
      streamRef.current = null
    }
  }, [])

  useEffect(() => {
    return () => {
      stopCamera()
      if (uploadPreview) URL.revokeObjectURL(uploadPreview)
    }
  }, [stopCamera, uploadPreview])

  const scanFrame = useCallback(() => {
    if (lockedRef.current || !videoRef.current || !canvasRef.current) return
    const video = videoRef.current
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')

    if (!ctx || video.readyState !== video.HAVE_ENOUGH_DATA) {
      rafRef.current = requestAnimationFrame(scanFrame)
      return
    }

    canvas.width = video.videoWidth
    canvas.height = video.videoHeight
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height)
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height)

    import('jsqr').then(({ default: jsQR }) => {
      if (lockedRef.current) return
      const code = jsQR(imageData.data, imageData.width, imageData.height)
      if (code && code.data) {
        const parsed = parseUpiQr(code.data)
        if (parsed) {
          lockedRef.current = true
          stopCamera()
          setScanError(null)
          setDecoded(parsed)
          setEditedName(parsed.pn)
          return
        } else {
          // Throttle invalid QR message so it doesn't flicker every frame
          const now = Date.now()
          if (now - lastInvalidRef.current > 2000) {
            lastInvalidRef.current = now
            setScanError(
              'This QR is not a supported UPI payment QR. Position your Paytm shop QR inside the frame.'
            )
          }
        }
      }
      rafRef.current = requestAnimationFrame(scanFrame)
    })
  }, [stopCamera])

  const startCamera = async () => {
    setScanError(null)
    lockedRef.current = false
    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
      setCamStatus('unavailable')
      return
    }

    setCamStatus('starting')
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
      })
      streamRef.current = stream
      if (videoRef.current) {
        videoRef.current.srcObject = stream
        await videoRef.current.play()
        setCamStatus('active')
        rafRef.current = requestAnimationFrame(scanFrame)
      }
    } catch (err) {
      const name = err instanceof DOMException ? err.name : ''
      if (name === 'NotFoundError' || name === 'DevicesNotFoundError') {
        setCamStatus('unavailable')
      } else {
        setCamStatus('denied')
      }
    }
  }

  const switchMode = (nextMode: Mode) => {
    if (nextMode !== 'camera') {
      stopCamera()
      if (camStatus === 'active' || camStatus === 'starting') {
        setCamStatus('idle')
      }
    }
    setScanError(null)
    setUploadError(null)
    setManualError(null)
    setMode(nextMode)
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setUploadError(null)

    if (!ALLOWED_MIME.includes(file.type)) {
      setUploadError('Please upload a JPG, JPEG, or PNG image.')
      return
    }
    if (file.size > MAX_FILE_BYTES) {
      setUploadError('Image is too large. Please choose a photo under 10 MB.')
      return
    }

    if (uploadPreview) URL.revokeObjectURL(uploadPreview)
    const previewUrl = URL.createObjectURL(file)
    setUploadPreview(previewUrl)
    setUploadProcessing(true)

    const img = new Image()
    img.onload = async () => {
      try {
        const canvas = document.createElement('canvas')
        canvas.width = img.width
        canvas.height = img.height
        const ctx = canvas.getContext('2d')
        if (!ctx) {
          setUploadProcessing(false)
          setUploadError('Could not read this image. Try another photo.')
          return
        }
        ctx.drawImage(img, 0, 0)
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height)
        const { default: jsQR } = await import('jsqr')
        const code = jsQR(imageData.data, imageData.width, imageData.height)
        setUploadProcessing(false)

        if (!code || !code.data) {
          setUploadError(
            'No QR code found in this image. Try a clearer, well-lit photo of your Paytm QR.'
          )
          return
        }

        const parsed = parseUpiQr(code.data)
        if (!parsed) {
          setUploadError(
            'Found a QR code, but it is not a supported UPI payment QR. Try your shop payment QR or enter details manually.'
          )
          return
        }

        setDecoded(parsed)
        setEditedName(parsed.pn)
      } catch {
        setUploadProcessing(false)
        setUploadError('Could not process this image. Please try again.')
      }
    }
    img.onerror = () => {
      setUploadProcessing(false)
      setUploadError('Could not load this image file.')
    }
    img.src = previewUrl
  }

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const cleanName = manualName.trim()
    const cleanPa = manualPa.trim()

    if (!cleanName) {
      setManualError('Please enter your shop name.')
      return
    }
    if (!isValidUpiId(cleanPa)) {
      setManualError('Enter a valid UPI ID (for example, yourshop@paytm).')
      return
    }

    setManualError(null)
    onConfirm({
      pa: cleanPa,
      pn: cleanName,
      maskedPa: maskUpiId(cleanPa),
      qrType: 'Manual UPI Entry',
    })
  }

  const handleConfirmDecoded = () => {
    if (!decoded) return
    const finalName = editedName.trim()
    if (!finalName) return
    onConfirm({
      ...decoded,
      pn: finalName,
    })
  }

  const handleScanAgain = () => {
    setDecoded(null)
    setEditedName('')
    setScanError(null)
    setUploadError(null)
    lockedRef.current = false
    if (mode === 'camera') {
      setCamStatus('idle')
    }
  }

  return (
    <div className="min-h-screen bg-[#F7F4EC] text-[#101A2B] font-inter pb-safe">
      {/* Compact Header */}
      <header className="bg-[#FCFAF5]/85 backdrop-blur-[20px]">
        <div className="max-w-[1160px] mx-auto px-5 sm:px-8 h-16 flex items-center justify-between">
          <PhirAanaLogo size="xs" wordmarkCase="upper" />
          <span className="font-publicSans text-[11px] font-semibold tracking-[0.16em] uppercase text-[#6D5E00]">
            STEP 1 OF 3 · SHOP CONNECTION
          </span>
        </div>
      </header>

      <main className="max-w-[1160px] mx-auto px-5 sm:px-8 py-8 md:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* LEFT COLUMN: Heading, Explanation & Trust/Privacy */}
          <div className="lg:col-span-5 flex flex-col gap-8">
            <div>
              <span className="font-publicSans text-[11px] font-semibold tracking-[0.18em] uppercase text-[#094CB2] block mb-3">
                MERCHANT ONBOARDING
              </span>
              <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#101A2B] tracking-tight leading-tight mb-3">
                Connect your Paytm QR
              </h1>
              <p className="font-inter text-base leading-relaxed text-[#4B5566]">
                Bring your existing shop payment QR to Phir Aana and get your business discovered
                by nearby customers.
              </p>
            </div>

            {/* Trust & Privacy Section (Desktop: visible here; Mobile: rendered below scanner) */}
            <div className="hidden lg:block">
              <TrustPrivacyCard />
            </div>
          </div>

          {/* RIGHT COLUMN: Prominent Scanner / Upload / Manual / Confirmation */}
          <div className="lg:col-span-7">
            {decoded ? (
              /* CONFIRMATION STATE */
              <div className="bg-[#FCFAF5] rounded-2xl p-6 sm:p-8">
                <div className="flex items-center gap-3 mb-5">
                  <div className="w-11 h-11 rounded-full bg-[#136B5E]/12 text-[#136B5E] flex items-center justify-center shrink-0">
                    <CheckCircle2 className="w-6 h-6" />
                  </div>
                  <div>
                    <span className="font-publicSans text-[10px] font-semibold tracking-[0.16em] uppercase text-[#136B5E] block">
                      QR DECODED
                    </span>
                    <h2 className="font-serif text-2xl font-semibold text-[#101A2B]">
                      Shop details detected!
                    </h2>
                  </div>
                </div>

                <div className="rounded-xl bg-[#F7F4EC] p-4 sm:p-5 flex flex-col gap-3 mb-5">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-[#4B5566]">QR type</span>
                    <span className="font-semibold text-[#101A2B]">{decoded.qrType}</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-[#4B5566]">UPI ID</span>
                    <span className="font-mono font-semibold text-[#101A2B]">
                      {decoded.maskedPa}
                    </span>
                  </div>
                </div>

                {/* Editable Shop Name */}
                <div className="mb-6">
                  <label
                    htmlFor="detected-shop-name"
                    className="font-publicSans text-[11px] font-semibold tracking-[0.14em] uppercase text-[#4B5566] block mb-2"
                  >
                    Shop name
                  </label>
                  <input
                    id="detected-shop-name"
                    type="text"
                    value={editedName}
                    onChange={(e) => setEditedName(e.target.value)}
                    placeholder="Enter the name customers know you by"
                    className="w-full h-14 rounded-xl bg-[#F7F4EC] px-4 text-base font-medium text-[#101A2B] placeholder:text-[#4B5566]/60 focus:outline-none focus:ring-2 focus:ring-[#094CB2]"
                  />
                  {!decoded.pn && (
                    <p className="text-xs text-[#6D5E00] mt-2">
                      This QR did not include a shop name. Please enter the name customers know you
                      by.
                    </p>
                  )}
                </div>

                <div className="flex flex-col sm:flex-row gap-3">
                  <button
                    type="button"
                    onClick={handleConfirmDecoded}
                    disabled={!editedName.trim()}
                    className="flex-1 h-14 rounded-xl bg-[#101A2B] text-[#FCFAF5] font-inter font-semibold text-sm flex items-center justify-center hover:opacity-95 transition-opacity cursor-pointer disabled:opacity-50"
                  >
                    Confirm shop details
                  </button>
                  <button
                    type="button"
                    onClick={handleScanAgain}
                    className="h-14 px-6 rounded-xl bg-[#EAE6DC] hover:bg-[#DDD8CC] text-[#101A2B] font-inter font-semibold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    <RotateCcw className="w-4 h-4" />
                    <span>Scan again</span>
                  </button>
                </div>
              </div>
            ) : (
              /* SCAN / UPLOAD / MANUAL MODES */
              <div className="flex flex-col gap-5">
                {mode === 'camera' && (
                  <div className="bg-[#FCFAF5] rounded-2xl p-4 sm:p-6">
                    {/* Viewfinder Container */}
                    <div className="relative w-full aspect-square max-h-[400px] mx-auto rounded-2xl bg-[#101A2B] overflow-hidden flex items-center justify-center">
                      {/* Live Video */}
                      <video
                        ref={videoRef}
                        className={`absolute inset-0 w-full h-full object-cover ${
                          camStatus === 'active' ? 'opacity-100' : 'opacity-0 pointer-events-none'
                        }`}
                        playsInline
                        muted
                        aria-label="Paytm QR camera viewfinder"
                      />
                      <canvas ref={canvasRef} className="hidden" />

                      {/* Active Scanning Overlay */}
                      {camStatus === 'active' && (
                        <>
                          {/* Top status pill */}
                          <div className="absolute top-4 left-1/2 -translate-x-1/2 z-10 px-3 py-1 rounded-full bg-[#101A2B]/80 backdrop-blur-md flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full bg-[#136B5E] animate-pulse" />
                            <span className="font-publicSans text-[11px] font-semibold tracking-[0.12em] uppercase text-[#FCFAF5]">
                              Camera ready
                            </span>
                          </div>

                          {/* 4 Amber Corner Indicators */}
                          <div className="relative w-56 h-56 pointer-events-none">
                            <div className="absolute top-0 left-0 w-8 h-8 border-t-[3px] border-l-[3px] border-[#F2A33A] rounded-tl-lg" />
                            <div className="absolute top-0 right-0 w-8 h-8 border-t-[3px] border-r-[3px] border-[#F2A33A] rounded-tr-lg" />
                            <div className="absolute bottom-0 left-0 w-8 h-8 border-b-[3px] border-l-[3px] border-[#F2A33A] rounded-bl-lg" />
                            <div className="absolute bottom-0 right-0 w-8 h-8 border-b-[3px] border-r-[3px] border-[#F2A33A] rounded-br-lg" />

                            {/* Subtle animated scan line */}
                            <div className="absolute left-3 right-3 h-0.5 bg-[#F2A33A] animate-scan-line motion-reduce:animate-none" />
                          </div>

                          {/* Bottom instruction */}
                          <div className="absolute bottom-4 inset-x-4 text-center z-10">
                            <span className="inline-block px-3.5 py-1.5 rounded-lg bg-[#101A2B]/80 backdrop-blur-md text-xs font-inter text-[#FCFAF5]">
                              Position your shop&apos;s Paytm QR inside the frame
                            </span>
                          </div>
                        </>
                      )}

                      {/* Idle (Not yet requested) */}
                      {camStatus === 'idle' && (
                        <div className="p-6 text-center max-w-xs flex flex-col items-center">
                          <div className="w-14 h-14 rounded-2xl bg-[#FCFAF5]/10 text-[#F2A33A] flex items-center justify-center mb-4">
                            <Camera className="w-7 h-7" />
                          </div>
                          <h2 className="font-serif text-xl font-semibold text-[#FCFAF5] mb-2">
                            Ready to scan your QR
                          </h2>
                          <p className="font-inter text-xs sm:text-sm text-[#FCFAF5]/75 leading-relaxed mb-5">
                            Position your shop&apos;s Paytm QR inside the frame. We only read your
                            shop name and UPI ID.
                          </p>
                          <button
                            type="button"
                            onClick={startCamera}
                            className="w-full h-12 px-6 rounded-xl bg-[#F2A33A] text-[#101A2B] font-inter font-semibold text-sm flex items-center justify-center gap-2 hover:opacity-95 transition-opacity cursor-pointer"
                          >
                            <Camera className="w-4 h-4" />
                            <span>Enable camera</span>
                          </button>
                        </div>
                      )}

                      {/* Starting */}
                      {camStatus === 'starting' && (
                        <div className="text-center text-[#FCFAF5] text-sm font-inter animate-pulse">
                          Starting camera…
                        </div>
                      )}

                      {/* Denied or Unavailable */}
                      {(camStatus === 'denied' || camStatus === 'unavailable') && (
                        <div className="p-6 text-center max-w-sm flex flex-col items-center">
                          <div className="w-14 h-14 rounded-2xl bg-[#FCFAF5]/10 text-[#F2A33A] flex items-center justify-center mb-4">
                            <AlertCircle className="w-7 h-7" />
                          </div>
                          <h2 className="font-serif text-xl font-semibold text-[#FCFAF5] mb-2">
                            {camStatus === 'unavailable'
                              ? 'Camera unavailable'
                              : 'Camera access needed'}
                          </h2>
                          <p className="font-inter text-xs sm:text-sm text-[#FCFAF5]/75 leading-relaxed mb-5">
                            {camStatus === 'unavailable'
                              ? 'No camera was detected on this device. You can upload a photo of your QR below or enter details manually.'
                              : 'Allow camera access to scan your shop’s payment QR securely. You can enable it in your browser’s site settings and try again.'}
                          </p>
                          {camStatus === 'denied' && (
                            <button
                              type="button"
                              onClick={startCamera}
                              className="w-full h-12 px-6 rounded-xl bg-[#F2A33A] text-[#101A2B] font-inter font-semibold text-sm flex items-center justify-center gap-2 cursor-pointer"
                            >
                              Enable camera
                            </button>
                          )}
                        </div>
                      )}
                    </div>

                    {/* Scan Error Banner */}
                    {scanError && (
                      <div className="mt-4 rounded-xl bg-[#B3261E]/10 p-3.5 text-xs font-inter text-[#B3261E] flex items-start gap-2">
                        <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                        <span>{scanError}</span>
                      </div>
                    )}
                  </div>
                )}

                {mode === 'upload' && (
                  <div className="bg-[#FCFAF5] rounded-2xl p-6 sm:p-8">
                    <div className="flex items-center justify-between mb-4">
                      <div>
                        <span className="font-publicSans text-[10px] font-semibold tracking-[0.16em] uppercase text-[#094CB2] block mb-1">
                          IMAGE UPLOAD
                        </span>
                        <h2 className="font-serif text-xl font-semibold text-[#101A2B]">
                          Prefer using a saved QR?
                        </h2>
                      </div>
                      <button
                        type="button"
                        onClick={() => switchMode('camera')}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#094CB2] hover:underline min-h-[40px]"
                      >
                        <ArrowLeft className="w-3.5 h-3.5" />
                        <span>Back to camera</span>
                      </button>
                    </div>

                    <p className="font-inter text-sm text-[#4B5566] mb-5">
                      Upload a clear photo or screenshot of your shop&apos;s Paytm payment QR (JPG,
                      JPEG, or PNG).
                    </p>

                    <input
                      ref={fileInputRef}
                      type="file"
                      accept=".jpg,.jpeg,.png,image/jpeg,image/png"
                      onChange={handleFileChange}
                      className="hidden"
                    />

                    {uploadPreview ? (
                      <div className="flex flex-col items-center gap-4">
                        <div className="w-48 h-48 rounded-xl bg-[#F7F4EC] overflow-hidden flex items-center justify-center p-2">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={uploadPreview}
                            alt="Uploaded QR preview"
                            className="max-w-full max-h-full object-contain rounded"
                          />
                        </div>
                        {uploadProcessing && (
                          <p className="text-xs font-inter text-[#094CB2] animate-pulse">
                            Reading QR from image…
                          </p>
                        )}
                        <button
                          type="button"
                          onClick={() => fileInputRef.current?.click()}
                          className="h-12 px-5 rounded-xl bg-[#EAE6DC] hover:bg-[#DDD8CC] text-[#101A2B] font-inter font-semibold text-sm cursor-pointer"
                        >
                          Replace uploaded image
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="w-full h-14 rounded-xl bg-[#101A2B] text-[#FCFAF5] font-inter font-semibold text-sm flex items-center justify-center gap-2 hover:opacity-95 transition-opacity cursor-pointer"
                      >
                        <Upload className="w-4 h-4" />
                        <span>Upload QR image</span>
                      </button>
                    )}

                    {uploadError && (
                      <div className="mt-4 rounded-xl bg-[#B3261E]/10 p-3.5 text-xs font-inter text-[#B3261E] flex items-start gap-2">
                        <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                        <span>{uploadError}</span>
                      </div>
                    )}
                  </div>
                )}

                {mode === 'manual' && (
                  <form
                    onSubmit={handleManualSubmit}
                    className="bg-[#FCFAF5] rounded-2xl p-6 sm:p-8 flex flex-col gap-4"
                  >
                    <div className="flex items-center justify-between mb-1">
                      <div>
                        <span className="font-publicSans text-[10px] font-semibold tracking-[0.16em] uppercase text-[#094CB2] block mb-1">
                          MANUAL ENTRY
                        </span>
                        <h2 className="font-serif text-xl font-semibold text-[#101A2B]">
                          Enter shop details
                        </h2>
                      </div>
                      <button
                        type="button"
                        onClick={() => switchMode('camera')}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#094CB2] hover:underline min-h-[40px]"
                      >
                        <ArrowLeft className="w-3.5 h-3.5" />
                        <span>Return to QR scanning</span>
                      </button>
                    </div>

                    <div>
                      <label
                        htmlFor="manual-shop-name"
                        className="font-publicSans text-[11px] font-semibold tracking-[0.14em] uppercase text-[#4B5566] block mb-1.5"
                      >
                        Shop name
                      </label>
                      <input
                        id="manual-shop-name"
                        type="text"
                        value={manualName}
                        onChange={(e) => setManualName(e.target.value)}
                        placeholder="Enter your shop name"
                        className="w-full h-14 rounded-xl bg-[#F7F4EC] px-4 text-base text-[#101A2B] placeholder:text-[#4B5566]/60 focus:outline-none focus:ring-2 focus:ring-[#094CB2]"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="manual-upi-id"
                        className="font-publicSans text-[11px] font-semibold tracking-[0.14em] uppercase text-[#4B5566] block mb-1.5"
                      >
                        UPI ID
                      </label>
                      <input
                        id="manual-upi-id"
                        type="text"
                        value={manualPa}
                        onChange={(e) => setManualPa(e.target.value)}
                        placeholder="yourshop@paytm"
                        className="w-full h-14 rounded-xl bg-[#F7F4EC] px-4 text-base text-[#101A2B] placeholder:text-[#4B5566]/60 focus:outline-none focus:ring-2 focus:ring-[#094CB2]"
                      />
                    </div>

                    {manualError && (
                      <div className="rounded-xl bg-[#B3261E]/10 p-3 text-xs font-inter text-[#B3261E] flex items-start gap-2">
                        <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                        <span>{manualError}</span>
                      </div>
                    )}

                    <button
                      type="submit"
                      className="w-full h-14 rounded-xl bg-[#101A2B] text-[#FCFAF5] font-inter font-semibold text-sm hover:opacity-95 transition-opacity cursor-pointer mt-1"
                    >
                      Continue
                    </button>
                  </form>
                )}

                {/* Alternative Options Bar (no duplicate upload button when already in upload mode) */}
                {mode === 'camera' && (
                  <div className="bg-[#FCFAF5] rounded-2xl p-5 sm:p-6 flex flex-col gap-4">
                    <div>
                      <h3 className="font-serif text-lg font-semibold text-[#101A2B]">
                        Prefer using a saved QR?
                      </h3>
                      <p className="font-inter text-xs sm:text-sm text-[#4B5566] mt-0.5">
                        Upload a clear photo or screenshot of your shop&apos;s Paytm payment QR.
                      </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <button
                        type="button"
                        onClick={() => switchMode('upload')}
                        className="h-12 px-4 rounded-xl bg-[#EAE6DC] hover:bg-[#DDD8CC] text-[#094CB2] font-inter font-semibold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
                      >
                        <Upload className="w-4 h-4" />
                        <span>Upload QR image</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => switchMode('manual')}
                        className="h-12 px-4 rounded-xl bg-[#F4F1EA] hover:bg-[#EAE6DC] text-[#101A2B] font-inter font-semibold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
                      >
                        <Keyboard className="w-4 h-4" />
                        <span>Enter details manually</span>
                      </button>
                    </div>
                  </div>
                )}

                {mode === 'upload' && (
                  <button
                    type="button"
                    onClick={() => switchMode('manual')}
                    className="h-12 px-4 rounded-xl bg-[#EAE6DC] hover:bg-[#DDD8CC] text-[#101A2B] font-inter font-semibold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    <Keyboard className="w-4 h-4" />
                    <span>Enter details manually</span>
                  </button>
                )}

                {/* Mobile Trust & Privacy Section */}
                <div className="lg:hidden mt-2">
                  <TrustPrivacyCard />
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  )
}

function TrustPrivacyCard() {
  const points = [
    {
      title: 'No change to your existing QR',
      description: 'Continue using the Paytm QR already displayed at your shop.',
      icon: QrCode,
    },
    {
      title: 'No payment credentials required',
      description: 'We only read the relevant information encoded in the QR.',
      icon: Lock,
    },
    {
      title: 'No transaction access through scanning',
      description: 'Scanning identifies QR details. It does not authorize or verify payments.',
      icon: ShieldCheck,
    },
  ]

  return (
    <section
      className="bg-[#F4F1EA] rounded-2xl p-6"
      aria-label="Trust and privacy information"
    >
      <h2 className="font-serif text-lg font-semibold text-[#101A2B] mb-4">
        Your payment QR stays yours.
      </h2>
      <div className="flex flex-col gap-4">
        {points.map((pt) => {
          const Icon = pt.icon
          return (
            <div key={pt.title} className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-lg bg-[#FCFAF5] text-[#136B5E] flex items-center justify-center shrink-0 mt-0.5">
                <Icon className="w-4 h-4" />
              </div>
              <div>
                <p className="font-inter text-sm font-semibold text-[#101A2B]">{pt.title}</p>
                <p className="font-inter text-xs text-[#4B5566] leading-relaxed mt-0.5">
                  {pt.description}
                </p>
              </div>
            </div>
          )
        })}
      </div>
    </section>
  )
}
