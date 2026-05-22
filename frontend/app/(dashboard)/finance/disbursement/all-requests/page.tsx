'use client'

import { useEffect, useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import { BackButton } from '@/components/ui/BackButton'
import { SectionCard } from '@/components/ui/SectionCard'
import { formatRupiah } from '@/lib/utils/currency'
import { useDisbursementStore } from '@/lib/store/disbursement.store'
import { DisbursementStatusBadge } from '@/components/disbursement/DisbursementStatusBadge'
import { RequestTimeline } from '@/components/disbursement/RequestTimeline'
import { StatusTracker } from '@/components/disbursement/StatusTracker'
import { CURRENT_USER, canViewAllRequests } from '@/lib/config/user'

export default function AllDisbursementRequestsPage() {
  const router = useRouter()
  const { requests, approveRequest, startPayment, completeRequest } = useDisbursementStore()
  const canViewAll = useMemo(() => canViewAllRequests(CURRENT_USER.role), [])
  const visibleRequests = useMemo(
    () => (canViewAll ? requests : requests.filter((request) => request.createdBy === CURRENT_USER.id)),
    [requests, canViewAll]
  )
  const [selectedId, setSelectedId] = useState<string | null>(visibleRequests[0]?.id ?? null)

  useEffect(() => {
    if (!canViewAll) {
      router.replace('/finance/disbursement/my-requests')
    }
  }, [router, canViewAll])

  useEffect(() => {
    if (!selectedId && visibleRequests.length) {
      setSelectedId(visibleRequests[0].id)
    }
  }, [visibleRequests, selectedId])

  const selectedRequest = visibleRequests.find((request) => request.id === selectedId) ?? visibleRequests[0]

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm font-semibold uppercase tracking-widest text-omni-orange">Disbursement</p>
          <h1 className="text-3xl font-semibold text-omni-navy">All Requests</h1>
          <p className="text-sm text-gray-600">Manage outgoing fund requests and reimbursements</p>
        </div>
        <BackButton fallbackHref="/finance/disbursement" />
      </div>

      {!canViewAll && (
        <SectionCard>
          <p className="text-sm text-gray-500">
            Access to this view is reserved for managers, finance, and directors.
          </p>
        </SectionCard>
      )}

      <div className="grid gap-6 lg:grid-cols-[1.3fr_1fr]">
        <SectionCard title="Request List">
          <div className="space-y-3">
            {visibleRequests.map((request) => {
              const isActive = selectedRequest?.id === request.id
              return (
                <button
                  key={request.id}
                  type="button"
                  onClick={() => setSelectedId(request.id)}
                  className={`w-full rounded-2xl border p-4 text-left transition ${
                    isActive ? 'border-omni-orange bg-omni-orange/5' : 'border-gray-200 bg-white hover:border-omni-orange/70'
                  }`}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="text-sm font-semibold text-omni-navy">{request.title}</p>
                      <p className="text-xs uppercase tracking-wider text-gray-500">{request.type}</p>
                    </div>
                    <DisbursementStatusBadge status={request.status} />
                  </div>
                  <div className="mt-3 flex items-center justify-between text-sm text-gray-500">
                    <span>{request.createdByName}</span>
                    <span className="font-semibold text-omni-navy">{formatRupiah(request.amount)}</span>
                  </div>
                </button>
              )
            })}
          </div>
        </SectionCard>

        <div className="space-y-6">
          <SectionCard title="Request Detail">
            {!selectedRequest ? (
              <p className="text-sm text-gray-500">Select a request to review next actions.</p>
            ) : (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-xs uppercase tracking-wider text-gray-500">Request ID</p>
                    <p className="text-sm font-semibold text-omni-navy">{selectedRequest.id}</p>
                  </div>
                  <DisbursementStatusBadge status={selectedRequest.status} />
                </div>
                <div className="grid gap-4 text-sm text-gray-600">
                  <div>
                    <p className="text-xs uppercase tracking-wider text-gray-500">Type</p>
                    <p>{selectedRequest.type}</p>
                  </div>
                  <div>
                    <p className="text-xs uppercase tracking-wider text-gray-500">Requested by</p>
                    <p>{selectedRequest.createdByName}</p>
                  </div>
                </div>
                <StatusTracker currentStatus={selectedRequest.status} />
                <div className="space-y-2">
                  {selectedRequest.status === 'pending' && canViewAll && (
                    <button
                      onClick={() => approveRequest(selectedRequest.id, CURRENT_USER)}
                      className="w-full rounded-md bg-omni-navy px-4 py-2 text-sm font-semibold text-white hover:bg-omni-navy-dark"
                    >
                      Approve Request
                    </button>
                  )}
                  {selectedRequest.status === 'approved' && canViewAll && (
                    <button
                      onClick={() => startPayment(selectedRequest.id, CURRENT_USER)}
                      className="w-full rounded-md border border-omni-orange px-4 py-2 text-sm font-semibold text-omni-orange hover:bg-omni-orange hover:text-white"
                    >
                      Start Payment
                    </button>
                  )}
                  {selectedRequest.status === 'processing' && canViewAll && (
                    <button
                      onClick={() => completeRequest(selectedRequest.id, CURRENT_USER)}
                      className="w-full rounded-md bg-omni-orange px-4 py-2 text-sm font-semibold text-white hover:bg-omni-orange-dark"
                    >
                      Complete Payment
                    </button>
                  )}
                </div>
              </div>
            )}
          </SectionCard>

          <SectionCard title="Activity Timeline">
            {selectedRequest ? (
              <RequestTimeline logs={selectedRequest.logs} />
            ) : (
              <p className="text-sm text-gray-500">Timeline will appear once a request is selected.</p>
            )}
          </SectionCard>
        </div>
      </div>
    </div>
  )
}
