'use client';

import Link from 'next/link';
import { DataTable } from '@/components/ui/DataTable';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { useBillStore } from '@/lib/store/bill.store';
import { useVendorStore } from '@/lib/store/vendor.store';
import { formatRupiah } from '@/lib/utils/currency';

const columns = [
  { key: 'number', label: 'Bill Number' },
  { key: 'vendor', label: 'Vendor' },
  {
    key: 'total_amount',
    label: 'Amount',
    render: (value: number) => formatRupiah(value),
  },
  {
    key: 'status',
    label: 'Status',
    render: (value: string) => <StatusBadge status={value as any} />,
  },
  { key: 'dueDate', label: 'Due Date' },
  {
    key: 'id',
    label: 'Actions',
    render: (value: string) => (
      <Link
        href={`/finance/ap/bills/${value}`}
        className="text-omni-orange font-medium hover:text-omni-orange-dark"
      >
        View
      </Link>
    ),
  },
];

export default function APBillsPage() {
  const bills = useBillStore((state) => state.bills);
  const vendors = useVendorStore((state) => state.vendors);

  const data = bills.map((bill) => {
    const vendor = vendors.find((item) => item.id === bill.vendor_id);
    return {
      ...bill,
      number: bill.id.toUpperCase(),
      vendor: vendor?.company_name ?? '—',
      total_amount: bill.total_amount,
    };
  });

  return (
    <div className="p-6">
      <div className="mb-6 flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-semibold text-omni-navy">Bills</h1>
          <p className="text-sm text-gray-600">Track vendor liabilities and payment readiness</p>
        </div>
      </div>

      <DataTable
        data={data}
        columns={columns}
        searchPlaceholder="Search bills..."
        onCreate={() => (window.location.href = '/finance/ap/bills/create')}
        createLabel="New Bill"
        filterOptions={[
          { label: 'Draft', value: 'draft' },
          { label: 'Pending Approval', value: 'pending_approval' },
          { label: 'Approved', value: 'approved' },
          { label: 'Unpaid', value: 'unpaid' },
          { label: 'Partial', value: 'partial' },
          { label: 'Paid', value: 'paid' },
        ]}
      />
    </div>
  );
}
