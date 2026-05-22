import Link from 'next/link'

export default function DisbursementHomePage() {
  return (
    <div className="p-6 space-y-6">
      <div className="space-y-2">
        <p className="text-sm font-semibold uppercase tracking-widest text-omni-orange">Finance</p>
        <h1 className="text-3xl font-semibold text-omni-navy">Disbursement</h1>
        <p className="text-sm text-gray-600">Manage outgoing fund requests and reimbursements</p>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <Link
          href="/finance/disbursement/my-requests"
          className="flex h-36 flex-col justify-between rounded-2xl border border-gray-200 bg-white p-6 shadow-sm transition hover:border-omni-orange hover:shadow"
        >
          <p className="text-sm uppercase tracking-widest text-gray-400">Personal</p>
          <p className="text-2xl font-semibold text-omni-navy">My Requests</p>
          <p className="text-sm text-gray-500">Track the reimbursements and cashbound requests you submitted.</p>
        </Link>
        <Link
          href="/finance/disbursement/all-requests"
          className="flex h-36 flex-col justify-between rounded-2xl border border-gray-200 bg-white p-6 shadow-sm transition hover:border-omni-orange hover:shadow"
        >
          <p className="text-sm uppercase tracking-widest text-gray-400">Team</p>
          <p className="text-2xl font-semibold text-omni-navy">All Requests</p>
          <p className="text-sm text-gray-500">Approve, pay, and monitor every outgoing disbursement.</p>
        </Link>
      </div>
    </div>
  )
}
