'use client';

import Link from 'next/link';
import { notFound } from 'next/navigation';
import { SectionCard } from '@/components/ui/SectionCard';
import { useBillStore } from '@/lib/store/bill.store';
import { useVendorStore } from '@/lib/store/vendor.store';
import { formatRupiah } from '@/lib/utils/currency';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { BackButton } from '@/components/ui/BackButton';

interface VendorDetailPageProps {
  params: {
    id: string;
  };
}

export default function VendorDetailPage({ params }: VendorDetailPageProps) {
  const vendor = useVendorStore((state) => state.getVendorById(params.id));
  const bills = useBillStore((state) => state.bills);

  if (!vendor) {
    notFound();
  }

  const vendorBills = bills.filter((bill) => bill.vendor_id === vendor.id);
  const outstanding = vendorBills.reduce(
    (sum, bill) => sum + Math.max(bill.total_amount - bill.paid_amount, 0),
    0
  );
  const recentBills = [...vendorBills]
    .sort((a, b) => new Date(b.dueDate).getTime() - new Date(a.dueDate).getTime())
    .slice(0, 3);

  return (
    <div className="p-6 space-y-6 max-w-6xl mx-auto">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-center gap-3">
          <BackButton fallbackHref="/finance/ap/vendors" />
          <div>
            <h1 className="text-3xl font-semibold text-omni-navy">{vendor.company_name}</h1>
            <p className="text-sm text-gray-600">{vendor.address}</p>
          </div>
        </div>
        <div className="flex gap-3">
          <Link
            href={`/finance/ap/vendors/${vendor.id}/edit`}
            className="px-4 py-2 rounded-md border border-omni-orange text-omni-orange font-medium text-sm hover:bg-omni-orange hover:text-white transition"
          >
            Edit Vendor
          </Link>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        <div className="space-y-6">
          <SectionCard title="Company Info">
            <div className="space-y-3 text-sm text-gray-700">
              <div>
                <p className="text-xs uppercase tracking-wide text-gray-500">Company Name</p>
                <p>{vendor.company_name}</p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-wide text-gray-500">Address</p>
                <p>{vendor.address || '-'}</p>
              </div>
            </div>
          </SectionCard>

          <SectionCard title="Contact Persons (PIC)">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
                  <tr>
                    <th className="px-4 py-2 text-left">Name</th>
                    <th className="px-4 py-2 text-left">Role</th>
                    <th className="px-4 py-2 text-left">Email</th>
                    <th className="px-4 py-2 text-left">Phone</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-100">
                  {vendor.contacts.map((contact) => (
                    <tr key={contact.id}>
                      <td className="px-4 py-3 text-sm text-gray-900">{contact.name}</td>
                      <td className="px-4 py-3 text-sm text-gray-900">{contact.role}</td>
                      <td className="px-4 py-3 text-sm text-gray-900">{contact.email || '-'}</td>
                      <td className="px-4 py-3 text-sm text-gray-900">{contact.phone || '-'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </SectionCard>
        </div>

        <div className="space-y-6">
          <SectionCard title="Finance Info">
            <div className="space-y-3 text-sm text-gray-700">
              <div>
                <p className="text-xs uppercase tracking-wide text-gray-500">NPWP</p>
                <p>{vendor.npwp || '-'}</p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-wide text-gray-500">Billing Address</p>
                <p>{vendor.billing_address || '-'}</p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-wide text-gray-500">Tax Status</p>
                <p className="capitalize">{vendor.tax_status || '—'}</p>
              </div>
            </div>
          </SectionCard>

          <SectionCard title="AP Snapshot">
            <div className="space-y-4 text-sm text-gray-700">
              <div className="flex items-center justify-between">
                <span>Total Bills</span>
                <span className="font-semibold">{vendorBills.length}</span>
              </div>
              <div className="flex items-center justify-between">
                <span>Outstanding</span>
                <span className="font-semibold text-gray-900">{formatRupiah(outstanding)}</span>
              </div>
              <div>
                <p className="text-xs uppercase tracking-wide text-gray-500">Recent Bills</p>
                <div className="mt-2 space-y-2 text-gray-800">
                  {recentBills.map((bill) => (
                    <div
                      key={bill.id}
                      className="flex items-center justify-between rounded-lg border border-gray-200 px-3 py-2 text-sm bg-gray-50"
                    >
                      <div>
                        <p className="font-medium">{bill.id.toUpperCase()}</p>
                        <p className="text-xs text-gray-500">Due {new Date(bill.dueDate).toLocaleDateString()}</p>
                      </div>
                      <div className="text-right">
                        <p>{formatRupiah(bill.total_amount)}</p>
                        <StatusBadge status={bill.status} />
                      </div>
                    </div>
                  ))}
                  {recentBills.length === 0 && <p className="text-xs text-gray-500">No bills yet</p>}
                </div>
              </div>
            </div>
          </SectionCard>
        </div>
      </div>
    </div>
  );
}
