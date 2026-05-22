'use client';

import { useState } from 'react';
import { notFound } from 'next/navigation';
import { SectionCard } from '@/components/ui/SectionCard';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { PaymentModal } from '@/components/finance/ar/PaymentModal';
import { PaymentTable } from '@/components/finance/ar/PaymentTable';
import { PaymentBadge } from '@/components/finance/ar/PaymentBadge';
import { useAPPaymentState } from '@/lib/hooks/useAPPaymentState';
import { useVendorStore } from '@/lib/store/vendor.store';
import { useBillStore } from '@/lib/store/bill.store';
import { formatRupiah } from '@/lib/utils/currency';
import { BackButton } from '@/components/ui/BackButton';

type Role = 'STAFF' | 'MANAGER' | 'DIRECTOR';
const currentUserRole: Role = 'MANAGER'; // toggle to STAFF to see limited view
const currentUserName = 'Rina Manager';

interface BillDetailPageProps {
  params: {
    id: string;
  };
}

export default function APBillDetailPage({ params }: BillDetailPageProps) {
  const { bill, payments, remaining, submitPayment } = useAPPaymentState(params.id);
  const vendor = useVendorStore((state) => state.getVendorById(bill?.vendor_id ?? ''));
  const [modalOpen, setModalOpen] = useState(false);

  if (!bill) {
    notFound();
  }

  const paymentLabel =
    bill.status === 'paid' ? 'paid' : bill.status === 'partial' ? 'partial' : 'unpaid';

  const submitForApproval = useBillStore((state) => state.submitForApproval);
  const approveBill = useBillStore((state) => state.approveBill);
  const rejectBill = useBillStore((state) => state.rejectBill);

  const canRecordPayment =
    remaining > 0 && ['approved', 'unpaid', 'partial'].includes(bill.status);
  const paymentTermLabel = bill.payment_term?.label ?? 'No term';
  const paymentTermText =
    bill.payment_term?.due_type === 'net'
      ? `Net ${bill.payment_term.due_days ?? 0} days`
      : 'Immediate';
  const canManageApproval =
    bill.status === 'pending_approval' && (currentUserRole === 'MANAGER' || currentUserRole === 'DIRECTOR');
  const isStaffWaitingForApproval = bill.status === 'pending_approval' && currentUserRole === 'STAFF';

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6">
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <BackButton fallbackHref="/finance/ap/bills" />
            <div>
              <h1 className="text-3xl font-semibold text-omni-navy">Bill {bill.id.toUpperCase()}</h1>
              <p className="text-sm text-gray-600">{vendor?.company_name}</p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <StatusBadge status={bill.status} />
            <PaymentBadge status={paymentLabel as any} />
            {bill.status === 'draft' && (
              <button
                onClick={() => submitForApproval(bill.id)}
                className="rounded-md bg-omni-orange px-4 py-2 text-sm font-semibold text-white hover:bg-omni-orange-dark"
              >
                Submit for Approval
              </button>
            )}
            {canManageApproval && (
              <>
                <button
                  onClick={() =>
                    approveBill(bill.id, {
                      approvedBy: currentUserName,
                      approvedAt: new Date().toISOString(),
                    })
                  }
                  className="rounded-md bg-omni-navy px-4 py-2 text-sm font-semibold text-white hover:bg-omni-navy-dark"
                >
                  Approve
                </button>
                <button
                  onClick={() => rejectBill(bill.id)}
                  className="rounded-md bg-gray-100 px-4 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-200"
                >
                  Reject
                </button>
              </>
            )}
            {isStaffWaitingForApproval && (
              <p className="px-3 py-2 text-sm text-gray-500">Waiting for approval</p>
            )}
            {canRecordPayment && (
              <button
                onClick={() => setModalOpen(true)}
                className="rounded-md border border-omni-orange px-4 py-2 text-sm font-semibold text-omni-orange hover:bg-omni-orange hover:text-white"
              >
                Record Payment
              </button>
            )}
          </div>
        </div>
        <div className="flex flex-wrap gap-4 text-xs text-gray-500">
          <span>
            Last status:{' '}
            <strong className="text-gray-900 capitalize">{bill.status.replace('_', ' ')}</strong>
          </span>
          {bill.status_updated_at && (
            <span>Updated: {new Date(bill.status_updated_at).toLocaleString()}</span>
          )}
          <span>Created by: {bill.created_by ?? '—'}</span>
          <span>Approved by: {bill.approved_by ?? '—'}</span>
          <span>
            Approved at:{' '}
            {bill.approved_at ? new Date(bill.approved_at).toLocaleString() : '—'}
          </span>
        </div>

        <div className="flex flex-wrap gap-6 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
          <div>
            <p className="text-xs uppercase tracking-wide text-gray-500">Total Amount</p>
            <p className="text-2xl font-semibold text-omni-navy">{formatRupiah(bill.total_amount)}</p>
          </div>
          <div>
            <p className="text-xs uppercase tracking-wide text-gray-500">Paid</p>
            <p className="text-2xl font-semibold text-green-600">{formatRupiah(bill.paid_amount)}</p>
          </div>
          <div>
            <p className="text-xs uppercase tracking-wide text-gray-500">Remaining</p>
            <p className="text-2xl font-semibold text-omni-orange">{formatRupiah(remaining)}</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[2fr_1fr]">
        <div className="space-y-6">
          <SectionCard title="Bill Items">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
                      Description
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
                      Qty
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
                      Unit Price
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
                      Total
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 bg-white">
                  {bill.items.map((item) => (
                    <tr key={item.id} className="hover:bg-gray-50">
                      <td className="px-4 py-3 text-sm text-gray-900">{item.description}</td>
                      <td className="px-4 py-3 text-sm text-gray-900">{item.quantity}</td>
                      <td className="px-4 py-3 text-sm text-gray-900">{formatRupiah(item.unitPrice)}</td>
                      <td className="px-4 py-3 text-sm text-gray-900">{formatRupiah(item.total)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </SectionCard>

          <SectionCard title="Payment History">
            <PaymentTable payments={payments} />
          </SectionCard>
        </div>

        <div className="space-y-6">
          <SectionCard title="Bill Details">
            <div className="space-y-4 text-sm text-gray-700">
              <div>
                <p className="text-xs uppercase tracking-wide text-gray-500">Vendor</p>
                <p>{vendor?.company_name ?? 'Unknown vendor'}</p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-wide text-gray-500">Due Date</p>
                <p>{new Date(bill.dueDate).toLocaleDateString()}</p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-wide text-gray-500">Payment Term</p>
                <p>
                  {paymentTermLabel} · {paymentTermText}
                </p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-wide text-gray-500">Status</p>
                <StatusBadge status={bill.status} />
              </div>
              {bill.notes && (
                <div>
                  <p className="text-xs uppercase tracking-wide text-gray-500">Notes</p>
                  <p>{bill.notes}</p>
                </div>
              )}
            </div>
          </SectionCard>

          <SectionCard title="Tax Summary">
            <div className="space-y-2 text-sm text-gray-700">
              <div className="flex items-center justify-between">
                <span>Tax</span>
                <span>{formatRupiah(bill.tax)}</span>
              </div>
              <hr className="border-dashed border-gray-200" />
              <div className="flex items-center justify-between font-semibold">
                <span>Total</span>
                <span>{formatRupiah(bill.total)}</span>
              </div>
            </div>
          </SectionCard>
        </div>
      </div>

      <PaymentModal
        isOpen={modalOpen}
        remaining={remaining}
        onClose={() => setModalOpen(false)}
        onConfirm={(values) => submitPayment(values)}
      />
    </div>
  );
}
