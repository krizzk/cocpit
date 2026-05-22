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
import { CURRENT_USER, canViewMyRequests } from '@/lib/config/user'

export default function MyDisbursementRequestsPage() {
  const router = useRouter()
  const { requests, submitRequest } = useDisbursementStore()
  const myRequests = useMemo(
    () => requests.filter((request) => request.createdBy === CURRENT_USER.id),
    [requests]
  )
  const [selectedId, setSelectedId] = useState<string | null>(null)
  useEffect(() => {
    if (!canViewMyRequests(CURRENT_USER.role)) {
      router.replace('/finance/disbursement/all-requests')
    }
  }, [router])

  useEffect(() => {
    if (!selectedId && myRequests.length) {
      setSelectedId(myRequests[0].id)
    }
  }, [myRequests, selectedId])

  const selectedRequest = myRequests.find((request) => request.id === selectedId) ?? myRequests[0]

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm font-semibold uppercase tracking-widest text-omni-orange">Disbursement</p>
          <h1 className="text-3xl font-semibold text-omni-navy">My Requests</h1>
          <p className="text-sm text-gray-600">Manage outgoing fund requests and reimbursements</p>
        </div>
        <div className="flex items-center gap-2">
          <BackButton fallbackHref="/finance/disbursement" />
          <button
            type="button"
            onClick={() => router.push('/finance/disbursement/create')}
            className="rounded-md bg-omni-orange px-4 py-2 text-sm font-semibold text-white hover:bg-omni-orange-dark"
          >
            + New Request
          </button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.3fr_1fr]">
        <SectionCard title="Request List">
          {myRequests.length === 0 ? (
            <p className="text-sm text-gray-500">No disbursement requests yet.</p>
          ) : (
            <div className="space-y-3">
              {myRequests.map((request) => {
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
                      <span>{new Date(request.created_at).toLocaleDateString('id-ID')}</span>
                      <span className="font-semibold text-omni-navy">{formatRupiah(request.amount)}</span>
                    </div>
                  </button>
                )
              })}
            </div>
          )}
        </SectionCard>

        <div className="space-y-6">
          <SectionCard title="Request Detail">
            {!selectedRequest ? (
              <p className="text-sm text-gray-500">Select a request to see the latest status.</p>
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
                    <p className="text-xs uppercase tracking-wider text-gray-500">Amount</p>
                    <p className="font-semibold text-omni-navy">{formatRupiah(selectedRequest.amount)}</p>
                  </div>
                  <div>
                    <p className="text-xs uppercase tracking-wider text-gray-500">Assigned to</p>
                    <p>{selectedRequest.assigned_to}</p>
                  </div>
                  {selectedRequest.customer_id && (
                    <div>
                      <p className="text-xs uppercase tracking-wider text-gray-500">Customer</p>
                      <p>{selectedRequest.customer_id}</p>
                    </div>
                  )}
                  {selectedRequest.activity && (
                    <div>
                      <p className="text-xs uppercase tracking-wider text-gray-500">Activity</p>
                      <p>{selectedRequest.activity}</p>
                    </div>
                  )}
                </div>
                <StatusTracker currentStatus={selectedRequest.status} />
                {selectedRequest.items && selectedRequest.items.length > 0 && (
                  <div className="space-y-2 rounded-lg border border-dashed border-gray-200 p-4 bg-gray-50 text-sm">
                    <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">Items</p>
                    <div className="space-y-2">
                      {selectedRequest.items.map((item) => (
                        <div key={item.id} className="flex items-center justify-between">
                          <span className="text-gray-700">{item.description}</span>
                          <span className="font-semibold text-omni-navy">{formatRupiah(item.amount)}</span>
                        </div>
                      ))}
                    </div>
                    <div className="flex items-center justify-between border-t border-dashed border-gray-200 pt-2 text-xs uppercase tracking-wider text-gray-500">
                      <span>Total</span>
                      <span>{formatRupiah(selectedRequest.items.reduce((sum, item) => sum + item.amount, 0))}</span>
                    </div>
                  </div>
                )}
                  {selectedRequest.status === 'draft' && (
                    <button
                      onClick={() => submitRequest(selectedRequest.id, CURRENT_USER)}
                      className="w-full rounded-md bg-omni-orange px-4 py-2 text-sm font-semibold text-white hover:bg-omni-orange-dark"
                    >
                      Submit for Approval
                    </button>
                  )}
              </div>
            )}
          </SectionCard>

          <SectionCard title="Activity Timeline">
            {selectedRequest ? (
              <RequestTimeline logs={selectedRequest.logs} />
            ) : (
              <p className="text-sm text-gray-500">Timeline will appear here once you have an open request.</p>
            )}
          </SectionCard>
        </div>
      </div>
    </div>
  )
}
