'use client'
import React from 'react'

interface PrimaryButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode
  className?: string
}

export function PrimaryButton({ children, className = '', ...props }: PrimaryButtonProps) {
  return (
    <button
      {...props}
      className={`
        w-full h-14 bg-ink text-card font-bold text-base rounded-btn
        flex items-center justify-center gap-2
        active:translate-x-0.5 active:translate-y-0.5
        transition-transform cursor-pointer
        disabled:opacity-50 disabled:cursor-not-allowed
        ${className}
      `}
      style={{ boxShadow: '3px 3px 0px rgba(16, 26, 43, 0.15)', ...props.style }}
    >
      {children}
    </button>
  )
}

interface SecondaryButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode
  className?: string
}

export function SecondaryButton({ children, className = '', ...props }: SecondaryButtonProps) {
  return (
    <button
      {...props}
      className={`
        w-full h-14 bg-card text-ink font-bold text-base rounded-btn border-2 border-ink
        flex items-center justify-center gap-2
        active:translate-x-0.5 active:translate-y-0.5
        transition-transform cursor-pointer
        disabled:opacity-50 disabled:cursor-not-allowed
        ${className}
      `}
    >
      {children}
    </button>
  )
}
