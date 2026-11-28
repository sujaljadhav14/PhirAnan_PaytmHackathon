'use client'
import React, { useEffect, useRef, useState } from 'react'
import { useParams } from 'next/navigation'
import { PrimaryButton } from '@/src/components/Button'
import { ErrorState, LoadingSkeleton } from '@/src/components/States'
import { api, ApiClientError } from '@/src/lib/api'

type State =
  | { kind: 'loading' }
  | { kind: 'stopped'; shopName: string }
  | { kind: 'undone'; shopName: string }
  | { kind: 'not_found' }
  | { kind: 'error' }

// C5 Stop messages: opened from the stop link at the end of every message.
export default function StopMessagesPage() {
  const params = useParams()
  const token = params.token as string
  const [state, setState] = useState<State>({ kind: 'loading' })
  const [busy, setBusy] = useState(false)
  const started = useRef(false)

  const stop = async () => {
    setState({ kind: 'loading' })
    try {
      const r = await api.stop(token)
      setState({ kind: 'stopped', shopName: r.shop_name })
    } catch (e) {
      setState(e instanceof ApiClientError && e.status === 404 ? { kind: 'not_found' } : { kind: 'error' })
    }
  }

  useEffect(() => {
    if (started.current) return // React dev mode runs effects twice; stop once
    started.current = true
    stop()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token])

  const undo = async () => {
    setBusy(true)
    try {
      const r = await api.undoStop(token)
      setState({ kind: 'undone', shopName: r.shop_name })
    } catch {
      setState({ kind: 'error' })
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="min-h-screen bg-paper flex flex-col max-w-[480px] mx-auto">
      <div className="flex-1 w-full flex flex-col gap-4 text-center justify-center px-6">
        {state.kind === 'loading' && <LoadingSkeleton lines={3} />}

        {state.kind === 'not_found' && (
          <>
            <h1 className="text-ink font-bold text-2xl">Link not valid</h1>
            <p className="text-muted text-sm">This stop link is not valid. You can also stop messages from the shop&apos;s card on your lane map.</p>
          </>
        )}

        {state.kind === 'error' && <ErrorState title="Something went wrong" description="Please try again." onRetry={stop} />}

        {state.kind === 'stopped' && (
          <>
            <div className="w-16 h-16 rounded-full bg-paper border-2 border-dashed border-warmBorder flex items-center justify-center mx-auto">
              <svg className="w-7 h-7 text-muted" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" />
              </svg>
            </div>
            <div>
              <h1 className="text-ink font-bold text-2xl mb-2">Messages stopped</h1>
              <p className="text-muted text-sm leading-relaxed">
                You will not get WhatsApp offers from <strong className="text-ink">{state.shopName}</strong> any more.
              </p>
            </div>
            <PrimaryButton onClick={undo} disabled={busy}>
              {busy ? 'Undoing…' : 'Undo'}
            </PrimaryButton>
          </>
        )}

        {state.kind === 'undone' && (
          <>
            <div className="w-16 h-16 rounded-full bg-teal/10 border-2 border-teal flex items-center justify-center mx-auto">
              <svg className="w-7 h-7 text-teal" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <h1 className="text-ink font-bold text-xl">You&apos;re still opted in.</h1>
            <p className="text-muted text-sm">{state.shopName} can send you offers on WhatsApp again.</p>
          </>
        )}
      </div>
    </main>
  )
}
