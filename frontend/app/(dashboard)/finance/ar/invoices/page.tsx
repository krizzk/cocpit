'use client';

import Link from 'next/link';
import { DataTable } from '@/components/ui/DataTable';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { useInvoiceStore } from '@/lib/store/invoice.store';
import { Invoice } from '@/lib/types/invoice';
import { formatRupiah } from '@/lib/utils/currency';

const statusFilterOptions = [
  { label: 'Draft', value: 'draft' },
  { label: 'Pending Approval', value: 'pending_approval' },
  { label: 'Approved', value: 'approved' },
  { label: 'Rejected', value: 'rejected' },
  { label: 'Paid', value: 'paid' },
  { label: 'Unpaid', value: 'unpaid' },
  { label: 'Sent', value: 'sent' },
  { label: 'Reimbursed', value: 'reimbursed' },
];

const columns = [
  {
    key: 'number' as keyof Invoice,
    label: 'Invoice Number',
  },
  {
    key: 'client' as keyof Invoice,
    label: 'Client',
  },
  {
    key: 'amount' as keyof Invoice,
    label: 'Amount',
    render: (value: number) => formatRupiah(value),
  },
  {
    key: 'status' as keyof Invoice,
    label: 'Status',
    render: (value: string) => <StatusBadge status={value as any} />,
  },
  {
    key: 'date' as keyof Invoice,
    label: 'Date',
  },
  {
    key: 'id' as keyof Invoice,
    label: 'Actions',
    render: (value: string) => (
      <Link
        href={`/finance/ar/invoices/${value}`}
        className="text-omni-orange hover:text-omni-orange-dark font-medium"
      >
        View
      </Link>
    ),
  },
];

export default function ARInvoicesPage() {
  const { invoices } = useInvoiceStore();

  const handleCreate = () => {
    // Navigate to create page
    window.location.href = '/finance/ar/invoices/create';
  };

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-omni-navy">Invoices</h1>
        <p className="text-omni-gray-700 mt-2">Manage customer invoices</p>
      </div>

      <DataTable
        data={invoices}
        columns={columns}
        searchPlaceholder="Search invoices..."
        filterOptions={statusFilterOptions}
        onCreate={handleCreate}
        createLabel="Create Invoice"
      />
    </div>
  );
}
