'use client';

import { BackButton } from '@/components/ui/BackButton';
import { useState } from 'react';
import { notFound } from 'next/navigation';
import { SectionCard } from '@/components/ui/SectionCard';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { PaymentModal } from '@/components/finance/ar/PaymentModal';
import { PaymentTable } from '@/components/finance/ar/PaymentTable';
import { PaymentBadge } from '@/components/finance/ar/PaymentBadge';
import { usePaymentState } from '@/lib/hooks/usePaymentState';
import { formatRupiah } from '@/lib/utils/currency';

interface InvoiceDetailPageProps {
  params: {
    id: string;
  };
}

export default function InvoiceDetailPage({ params }: InvoiceDetailPageProps) {
  const { invoice, payments, remaining, submitPayment } = usePaymentState(params.id);
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);

  if (!invoice) {
    notFound();
  }

  const canRecordPayment = invoice.status === 'sent' || invoice.status === 'approved';
  const paymentStatus = ['sent', 'partial', 'paid'].includes(invoice.status)
    ? (invoice.status as 'sent' | 'partial' | 'paid')
    : undefined;

  const totalAmount = invoice.total_amount ?? invoice.total ?? invoice.amount;
  const paidAmount = invoice.paid_amount ?? 0;
  const taxAmount = invoice.tax ?? 0;
  const subtotal = Math.max((invoice.total ?? totalAmount) - taxAmount, 0);

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6">
      <div className="space-y-3">
        <BackButton fallbackHref="/finance/ar/invoices" />
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-3xl font-semibold text-omni-navy">{invoice.number}</h1>
            <p className="text-sm text-gray-600">{invoice.client}</p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <StatusBadge status={invoice.status} />
            {paymentStatus && <PaymentBadge status={paymentStatus} />}
            {canRecordPayment && (
              <button
                onClick={() => setIsPaymentModalOpen(true)}
                className="rounded-full border border-omni-orange px-4 py-2 text-sm font-semibold text-omni-orange transition hover:bg-omni-orange hover:text-white"
              >
                Record Payment
              </button>
            )}
          </div>
        </div>

        <div className="flex flex-wrap gap-6 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
          <div>
            <p className="text-xs uppercase tracking-wide text-gray-500">Total Amount</p>
            <p className="text-2xl font-semibold text-omni-navy">{formatRupiah(totalAmount)}</p>
          </div>
          <div>
            <p className="text-xs uppercase tracking-wide text-gray-500">Paid</p>
            <p className="text-2xl font-semibold text-green-600">{formatRupiah(paidAmount)}</p>
          </div>
          <div>
            <p className="text-xs uppercase tracking-wide text-gray-500">Remaining</p>
            <p className="text-2xl font-semibold text-omni-orange">{formatRupiah(remaining)}</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[2fr_1fr]">
        <div className="space-y-6">
          <SectionCard title="Invoice Items">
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
                  {invoice.items.map((item) => (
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
          <SectionCard title="Invoice Information">
            <div className="space-y-4 text-sm text-gray-700">
              <div>
                <p className="text-xs uppercase tracking-wide text-gray-500">Invoice Date</p>
                <p>{new Date(invoice.date).toLocaleDateString()}</p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-wide text-gray-500">Due Date</p>
                <p>{new Date(invoice.dueDate).toLocaleDateString()}</p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-wide text-gray-500">Status</p>
                <StatusBadge status={invoice.status} />
              </div>
              {invoice.notes && (
                <div>
                  <p className="text-xs uppercase tracking-wide text-gray-500">Notes</p>
                  <p>{invoice.notes}</p>
                </div>
              )}
            </div>
          </SectionCard>

          <SectionCard title="Tax Breakdown">
            <div className="space-y-2 text-sm text-gray-700">
              <div className="flex items-center justify-between">
                <span>Subtotal</span>
                <span>{formatRupiah(subtotal)}</span>
              </div>
              <div className="flex items-center justify-between">
                <span>Tax</span>
                <span>{formatRupiah(taxAmount)}</span>
              </div>
              <hr className="my-2 border-dashed border-gray-200" />
              <div className="flex items-center justify-between font-semibold">
                <span>Total</span>
                <span>{formatRupiah(invoice.total ?? totalAmount)}</span>
              </div>
            </div>
          </SectionCard>
        </div>
      </div>

      <PaymentModal
        isOpen={isPaymentModalOpen}
        remaining={remaining}
        onClose={() => setIsPaymentModalOpen(false)}
        onConfirm={(values) => submitPayment(values)}
      />
    </div>
  );
}
