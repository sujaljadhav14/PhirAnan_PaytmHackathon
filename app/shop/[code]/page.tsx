'use client'
import React from 'react'
import { useParams } from 'next/navigation'
import { getShopCard } from '@/src/lib/data'
import { ShopDetailView } from '@/src/components/shop/ShopDetailView'

export default function ShopCardPage() {
  const params = useParams()
  const code = (params.code as string) || 'SHARMA'
  const card = getShopCard(code)

  return <ShopDetailView initialCard={card} />
}
