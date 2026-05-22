'use client'

import { useEffect } from 'react'
import { AppLayout } from '@/components/layout/AppLayout'
import { useDomainStore } from '@/lib/store/domain.store'

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const initializeFromStorage = useDomainStore(
    (state) => state.initializeFromStorage
  )

  useEffect(() => {
    initializeFromStorage()
  }, [initializeFromStorage])

  return <AppLayout>{children}</AppLayout>
}
