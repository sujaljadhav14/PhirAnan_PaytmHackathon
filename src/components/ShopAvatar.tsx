'use client'

interface ShopAvatarProps {
  name: string
  size?: 'sm' | 'md' | 'lg'
}

const sizes = {
  sm: 'w-9 h-9 text-base',
  md: 'w-11 h-11 text-xl',
  lg: 'w-14 h-14 text-2xl',
}

export function ShopAvatar({ name, size = 'md' }: ShopAvatarProps) {
  const initial = name.trim()[0]?.toUpperCase() ?? '?'
  return (
    <div
      className={`${sizes[size]} rounded-full bg-amber border-2 border-ink flex items-center justify-center shrink-0`}
      aria-label={name}
    >
      <span className="text-ink font-bold leading-none">{initial}</span>
    </div>
  )
}
