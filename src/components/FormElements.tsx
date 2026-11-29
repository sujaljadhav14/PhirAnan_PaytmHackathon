'use client'
import React, { useState } from 'react'

interface PhoneInputProps {
  value: string
  onChange: (v: string) => void
  error?: string
}

export function PhoneInput({ value, onChange, error }: PhoneInputProps) {
  return (
    <div>
      <div
        className={`bg-card border-2 ${error ? 'border-danger' : 'border-warmBorder'} rounded-card px-4 py-2.5 flex flex-col justify-center`}
        style={{ boxShadow: error ? 'none' : undefined }}
      >
        <label className="text-muted text-xs font-medium leading-none mb-1" htmlFor="phone-input">
          Mobile number
        </label>
        <div className="flex items-center gap-2">
          <span className="text-ink font-bold text-base leading-none select-none">+91</span>
          <input
            id="phone-input"
            type="tel"
            inputMode="numeric"
            maxLength={10}
            value={value}
            onChange={e => onChange(e.target.value.replace(/\D/g, '').slice(0, 10))}
            placeholder="98XXX XXX10"
            className="w-full bg-transparent p-0 border-0 text-ink font-medium text-base leading-none focus:ring-0 placeholder:text-muted/50 focus:outline-none"
            aria-describedby={error ? 'phone-error' : undefined}
          />
        </div>
      </div>
      {error && (
        <p id="phone-error" className="text-danger text-xs mt-1 ml-1">{error}</p>
      )}
    </div>
  )
}

interface ConsentCheckboxProps {
  shopName: string
  checked: boolean
  onChange: (v: boolean) => void
}

export function ConsentCheckbox({ shopName, checked, onChange }: ConsentCheckboxProps) {
  return (
    <div
      className="bg-card border-2 border-warmBorder rounded-card p-3.5 flex items-start gap-3 cursor-pointer"
      onClick={() => onChange(!checked)}
      role="checkbox"
      aria-checked={checked}
      aria-label={`Send me offers and updates on WhatsApp from ${shopName} only. I can stop any time.`}
      tabIndex={0}
      onKeyDown={e => { if (e.key === ' ' || e.key === 'Enter') onChange(!checked) }}
    >
      {/* Custom checkbox */}
      <div
        className={`w-[22px] h-[22px] rounded-[4px] border-2 flex items-center justify-center shrink-0 mt-0.5 transition-colors ${
          checked ? 'bg-teal border-teal' : 'bg-card border-warmBorder'
        }`}
      >
        {checked && (
          <svg className="w-3.5 h-3.5 text-card" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
          </svg>
        )}
      </div>
      <div className="flex flex-col gap-1">
        <p className="text-ink font-bold text-[13px] leading-snug">
          Send me offers and updates on WhatsApp from {shopName} only. I can stop any time.
        </p>
        <p className="text-muted text-xs leading-normal">
          We never share your number with other shops.
        </p>
      </div>
    </div>
  )
}

interface LanguageChipsProps {
  value: string
  onChange: (lang: string) => void
}

const LANGS = [
  { code: 'en', label: 'English' },
  { code: 'hi', label: 'हिन्दी' },
  { code: 'mr', label: 'मराठी' },
]

export function LanguageChips({ value, onChange }: LanguageChipsProps) {
  return (
    <div className="flex items-center gap-2">
      {LANGS.map(l => (
        <button
          key={l.code}
          type="button"
          onClick={() => onChange(l.code)}
          className={`h-9 px-4 rounded-chip text-sm font-bold border-2 transition-colors ${
            value === l.code
              ? 'bg-amber text-ink border-warmBorder'
              : 'bg-card text-ink border-warmBorder hover:bg-paper'
          }`}
        >
          {l.label}
        </button>
      ))}
    </div>
  )
}
