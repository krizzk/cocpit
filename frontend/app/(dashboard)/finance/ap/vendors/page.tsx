'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { useBillStore } from '@/lib/store/bill.store';
import { useVendorStore } from '@/lib/store/vendor.store';
import { formatRupiah } from '@/lib/utils/currency';
import { useRouter } from 'next/navigation';

export default function APVendorsPage() {
  const router = useRouter();
  const vendors = useVendorStore((state) => state.vendors);
  const bills = useBillStore((state) => state.bills);
  const [searchTerm, setSearchTerm] = useState('');

  const enriched = useMemo(() => {
    return vendors.map((vendor) => {
      const vendorBills = bills.filter((bill) => bill.vendor_id === vendor.id);
      const totalOutstanding = vendorBills.reduce(
        (sum, bill) => sum + Math.max(bill.total_amount - bill.paid_amount, 0),
        0
      );
      return {
        ...vendor,
        totalBills: vendorBills.length,
        outstanding: totalOutstanding,
      };
    });
  }, [vendors, bills]);

  const filtered = useMemo(() => {
    if (!searchTerm) return enriched;
    const lower = searchTerm.toLowerCase();
    return enriched.filter((vendor) =>
      vendor.company_name.toLowerCase().includes(lower) ||
      vendor.address?.toLowerCase().includes(lower)
    );
  }, [enriched, searchTerm]);

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="text-3xl font-semibold text-omni-navy">Vendors</h1>
          <p className="text-sm text-gray-600">Shared master data across AP, procurement, and expenses</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link
            href="/finance/ap/vendors/create"
            className="px-4 py-2 rounded-md bg-omni-orange text-white text-sm font-semibold hover:bg-omni-orange-dark"
          >
            + Add Vendor
          </Link>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 h-4 w-4" />
            <input
              type="text"
              placeholder="Search vendors..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-omni-orange"
            />
          </div>
        </div>
      </div>

      <div className="overflow-x-auto bg-white rounded-xl border border-gray-200 shadow-sm">
        <table className="w-full text-left">
          <thead className="bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
            <tr>
              <th className="px-6 py-4">Company Name</th>
              <th className="px-6 py-4">Address</th>
              <th className="px-6 py-4">Contacts</th>
              <th className="px-6 py-4">Total Bills</th>
              <th className="px-6 py-4">Outstanding</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-6 py-4 text-sm text-gray-500 text-center">
                  No vendors match your search
                </td>
              </tr>
            ) : (
              filtered.map((vendor, index) => (
                <tr
                  key={vendor.id}
                  className={`border-t border-gray-100 cursor-pointer ${index % 2 === 0 ? 'bg-white' : 'bg-gray-50'} hover:bg-gray-100`}
                  onClick={() => router.push(`/finance/ap/vendors/${vendor.id}`)}
                >
                  <td className="px-6 py-4 font-medium text-gray-800">{vendor.company_name}</td>
                  <td className="px-6 py-4 text-sm text-gray-600">{vendor.address || '-'}</td>
                  <td className="px-6 py-4 text-xs text-gray-500">
                    {vendor.contacts.slice(0, 2).map((contact) => contact.name).join(', ') || 'No contacts'}
                  </td>
                  <td className="px-6 py-4">
                    <span className="px-3 py-1 rounded-full bg-blue-50 text-blue-600 text-xs font-semibold">
                      {vendor.totalBills}
                    </span>
                  </td>
                  <td className="px-6 py-4 font-semibold text-gray-900">{formatRupiah(vendor.outstanding)}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
