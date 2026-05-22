'use client';

import { DataTable } from '@/components/ui/DataTable';
import { useInvoiceStore } from '@/lib/store/invoice.store';
import { usePaymentStore } from '@/lib/store/payment.store';
import { formatRupiah } from '@/lib/utils/currency';

const columns = [
  {
    key: 'payment_date',
    label: 'Date',
    render: (value: string) => new Date(value).toLocaleDateString(),
  },
  {
    key: 'customer',
    label: 'Customer',
  },
  {
    key: 'invoiceNumber',
    label: 'Invoice',
  },
  {
    key: 'amount',
    label: 'Amount',
    render: (value: number) => formatRupiah(value),
  },
  {
    key: 'method',
    label: 'Method',
    render: (value: string) => value.charAt(0).toUpperCase() + value.slice(1),
  },
];

export default function ARPaymentsPage() {
  const payments = usePaymentStore((state) => state.getAllPayments());
  const getInvoiceById = useInvoiceStore((state) => state.getInvoiceById);

  const tableData = payments.map((payment) => {
    const invoice = getInvoiceById(payment.invoice_id);
    return {
      ...payment,
      invoiceNumber: invoice?.number ?? payment.invoice_id,
      customer: invoice?.client ?? payment.customer_id ?? '—',
    };
  });

  return (
    <div className="p-6 space-y-4">
      <div>
        <h1 className="text-3xl font-semibold text-omni-navy">AR Payments</h1>
        <p className="text-sm text-gray-500">Track incoming receipts across your invoices.</p>
      </div>

      <DataTable
        data={tableData}
        columns={columns}
        searchPlaceholder="Search payments..."
        className="pb-6"
      />
    </div>
  );
}
