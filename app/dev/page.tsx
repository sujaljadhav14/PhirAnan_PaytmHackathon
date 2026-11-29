'use client'
import React, { useEffect, useState } from 'react'
import Link from 'next/link'
import { PhirAanaLogo } from '@/src/components/PhirAanaLogo'

// /dev: tools for the demo. Every action calls /api/dev/* with the x-dev-token header;
// with DEV_TOKEN unset on the server those routes do not exist (404). The token is kept
// in sessionStorage only (gone when the tab closes) and never logged.

const DEV_TOKEN_KEY = 'pa_dev_token'
const AGENT_MODE_KEY = 'pa_agent_mode' // read by /merchant/plan (src/lib/api.ts)
const MODES = [
  { value: '', label: 'Server default (AGENT_MODE)' },
  { value: 'rules', label: 'Rules (no AI)' },
  { value: 'single', label: 'Single AI step' },
  { value: 'loop', label: 'AI with tools (loop)' },
]
const WIPE_CONFIRM = 'DELETE ALL'

interface SeedShop {
  code: string
  name: string
  merchant_token: string
}

export default function DevPage() {
  const [token, setToken] = useState('')
  const [out, setOut] = useState<string>('')
  const [busy, setBusy] = useState(false)
  const [shops, setShops] = useState<SeedShop[]>([])
  const [mode, setMode] = useState('')
  const [wipeText, setWipeText] = useState('')

  useEffect(() => {
    setToken(sessionStorage.getItem(DEV_TOKEN_KEY) ?? '')
    setMode(localStorage.getItem(AGENT_MODE_KEY) ?? '')
  }, [])

  const saveToken = (t: string) => {
    setToken(t)
    sessionStorage.setItem(DEV_TOKEN_KEY, t)
  }

  const call = async (method: 'GET' | 'POST', path: string, body?: unknown) => {
    setBusy(true)
    setOut('Working…')
    try {
      const res = await fetch(path, {
        method,
        headers: { 'x-dev-token': token, ...(body ? { 'content-type': 'application/json' } : {}) },
        body: body ? JSON.stringify(body) : undefined,
        cache: 'no-store',
        signal: AbortSignal.timeout(90_000),
      })
      const data = await res.json().catch(() => null)
      if (path === '/api/dev/seed' && res.ok && data?.shops) {
        setShops(data.shops as SeedShop[])
        const { shops: _s, ...rest } = data
        setOut(`${res.status}\n${JSON.stringify(rest, null, 2)}`)
      } else {
        setOut(`${res.status}\n${JSON.stringify(data, null, 2)}`)
      }
    } catch (e) {
      setOut(e instanceof Error ? e.message : 'Request failed')
    } finally {
      setBusy(false)
    }
  }

  const pickMode = (m: string) => {
    setMode(m)
    if (m) localStorage.setItem(AGENT_MODE_KEY, m)
    else localStorage.removeItem(AGENT_MODE_KEY)
  }

  const btn = 'h-12 px-4 rounded-btn font-bold text-sm border-2 border-ink disabled:opacity-40'

  return (
    <main className="min-h-screen bg-paper max-w-2xl mx-auto px-5 py-6 flex flex-col gap-5">
      <div className="flex items-center justify-between">
        <PhirAanaLogo size="sm" />
        <span className="text-xs font-bold tracking-[2px] uppercase text-teal">Dev tools</span>
      </div>

      <section className="bg-card border-2 border-warmBorder rounded-card p-4 flex flex-col gap-2">
        <label htmlFor="dev-token" className="text-sm font-bold text-ink">
          Dev token (DEV_TOKEN from .env)
        </label>
        <input
          id="dev-token"
          type="password"
          value={token}
          onChange={(e) => saveToken(e.target.value)}
          autoComplete="off"
          className="h-12 bg-paper border-2 border-warmBorder rounded-chip px-3 text-ink focus:border-ink focus:outline-none"
        />
        <p className="text-xs text-muted">Kept for this browser tab only.</p>
      </section>

      <section className="bg-card border-2 border-warmBorder rounded-card p-4 flex flex-wrap gap-2">
        <button className={`${btn} bg-card text-ink`} disabled={busy} onClick={() => call('GET', '/api/health')}>
          Health
        </button>
        <button className={`${btn} bg-card text-ink`} disabled={busy || !token} onClick={() => call('GET', '/api/dev/status')}>
          Row counts
        </button>
        <button className={`${btn} bg-amber text-ink`} disabled={busy || !token} onClick={() => call('POST', '/api/dev/seed')}>
          Seed sample lane
        </button>
        <button className={`${btn} bg-card text-ink`} disabled={busy || !token} onClick={() => call('POST', '/api/dev/reset', { scope: 'sample' })}>
          Remove sample data
        </button>
        <button className={`${btn} bg-card text-ink`} disabled={busy || !token} onClick={() => call('GET', '/api/dev/llm-check')}>
          Test AI
        </button>
      </section>

      {shops.length > 0 && (
        <section className="bg-card border-2 border-warmBorder rounded-card p-4">
          <p className="text-sm font-bold text-ink mb-2">Sample shops (SAMPLE DATA — not real customers)</p>
          <ul className="flex flex-col gap-1.5">
            {shops.map((s) => (
              <li key={s.code} className="flex items-center justify-between gap-3 text-sm">
                <span>
                  <span className="font-mono text-muted mr-2">{s.code}</span>
                  {s.name}
                </span>
                <span className="flex gap-3 shrink-0">
                  <Link href={`/j/${s.code}`} className="text-teal underline">
                    Join page
                  </Link>
                  <a href={`/merchant/enter#${s.merchant_token}`} className="text-teal underline">
                    Open dashboard
                  </a>
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="bg-card border-2 border-warmBorder rounded-card p-4 flex flex-col gap-2">
        <p className="text-sm font-bold text-ink">Agent mode for “Make today’s plan” (this browser)</p>
        <div className="flex flex-wrap gap-2">
          {MODES.map((m) => (
            <button
              key={m.value || 'default'}
              type="button"
              aria-pressed={mode === m.value}
              onClick={() => pickMode(m.value)}
              className={`h-11 px-3 rounded-chip text-sm font-bold border-2 ${mode === m.value ? 'bg-amber text-ink border-ink' : 'bg-card text-ink border-warmBorder'}`}
            >
              {m.label}
            </button>
          ))}
        </div>
        <p className="text-xs text-muted">If the AI fails, the plan still falls back to rules and says so.</p>
      </section>

      <section className="bg-card border-2 border-danger/40 rounded-card p-4 flex flex-col gap-2">
        <p className="text-sm font-bold text-ink">Delete everything (real shops too). Cannot be undone.</p>
        <p className="text-xs text-muted">Type {WIPE_CONFIRM} to enable the button.</p>
        <div className="flex gap-2">
          <input
            value={wipeText}
            onChange={(e) => setWipeText(e.target.value)}
            aria-label={`Type ${WIPE_CONFIRM} to confirm`}
            className="flex-1 h-12 bg-paper border-2 border-warmBorder rounded-chip px-3 text-ink focus:outline-none"
          />
          <button
            className={`${btn} bg-card text-danger border-danger`}
            disabled={busy || !token || wipeText !== WIPE_CONFIRM}
            onClick={() => {
              setWipeText('')
              call('POST', '/api/dev/reset', { scope: 'all' })
            }}
          >
            Delete all
          </button>
        </div>
      </section>

      {out && <pre className="bg-ink text-card text-xs rounded-card p-4 overflow-x-auto whitespace-pre-wrap">{out}</pre>}
    </main>
  )
}
