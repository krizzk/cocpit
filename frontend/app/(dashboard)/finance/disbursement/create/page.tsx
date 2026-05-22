'use client'

import { useEffect } from 'react'
import { BackButton } from '@/components/ui/BackButton'
import { SectionCard } from '@/components/ui/SectionCard'
import { DisbursementForm } from '@/components/disbursement/DisbursementForm'
import { useDisbursementStore } from '@/lib/store/disbursement.store'
import { useRouter } from 'next/navigation'
import { CURRENT_USER, canViewMyRequests } from '@/lib/config/user'

export default function CreateDisbursementRequestPage() {
  const router = useRouter()
  const { createRequest } = useDisbursementStore()

  useEffect(() => {
    if (!canViewMyRequests(CURRENT_USER.role)) {
      router.replace('/finance/disbursement/all-requests')
    }
  }, [router])

  const handleSubmit = (payload: Parameters<typeof createRequest>[0]) => {
    createRequest(payload)
    router.push('/finance/disbursement/my-requests')
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-widest text-omni-orange">Disbursement</p>
          <h1 className="text-3xl font-semibold text-omni-navy">New Request</h1>
          <p className="text-sm text-gray-600">Start a reimburse or cashbound request.</p>
        </div>
        <BackButton fallbackHref="/finance/disbursement/my-requests" />
      </div>

      <SectionCard title="Create Request">
        <DisbursementForm onSubmit={handleSubmit} />
      </SectionCard>
    </div>
  )
}
