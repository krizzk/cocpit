'use client'

import { ReactNode } from 'react'
import { ClientOnly } from '@/components/client-only'

interface ProvidersProps {
  children: ReactNode
}

export function Providers({ children }: ProvidersProps) {
  return (
    <ClientOnly>
      {children}
    </ClientOnly>
  )
}
