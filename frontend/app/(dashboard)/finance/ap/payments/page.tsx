'use client';

import { DataTable } from '@/components/ui/DataTable';
import { formatRupiah } from '@/lib/utils/currency';
import { useAPPaymentStore } from '@/lib/store/ap.payment.store';
import { useBillStore } from '@/lib/store/bill.store';
import { useVendorStore } from '@/lib/store/vendor.store';

const columns = [
  {
    key: 'payment_date',
    label: 'Date',
    render: (value: string) => new Date(value).toLocaleDateString(),
  },
  {
    key: 'vendor',
    label: 'Vendor',
  },
  {
    key: 'billNumber',
    label: 'Bill',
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

export default function APPaymentsPage() {
  const payments = useAPPaymentStore((state) => state.getAllPayments());
  const vendors = useVendorStore((state) => state.vendors);
  const getBillById = useBillStore((state) => state.getBillById);

  const data = payments.map((payment) => {
    const bill = getBillById(payment.bill_id);
    const vendor = vendors.find((item) => item.id === payment.vendor_id);
    return {
      ...payment,
      vendor: vendor?.company_name ?? '—',
      billNumber: bill ? bill.id.toUpperCase() : payment.bill_id,
    };
  });

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-3xl font-semibold text-omni-navy">AP Payments</h1>
        <p className="text-sm text-gray-600">Monitor disbursements across your vendor bills</p>
      </div>

      <DataTable data={data} columns={columns} searchPlaceholder="Search payments..." />
    </div>
  );
}
