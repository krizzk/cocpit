'use client';

import { useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { mockCustomers } from '@/lib/mock/customers';
import { Eye } from 'lucide-react';

export default function ARClientsPage() {
  const router = useRouter();

  const customers = useMemo(() => {
    return mockCustomers.map((customer) => ({
      ...customer,
      totalInvoices: Math.floor(Math.random() * 10) + 1,
      outstandingAmount: Math.floor(Math.random() * 100000) + 10000,
      paymentStatus: ['On-time', 'Late', 'OverDue'][Math.floor(Math.random() * 3)],
    }));
  }, []);

  const getPaymentStatusColor = (status: string) => {
    switch (status) {
      case 'On-time':
        return 'bg-green-100 text-green-700';
      case 'Late':
        return 'bg-yellow-100 text-yellow-700';
      case 'OverDue':
        return 'bg-red-100 text-red-700';
      default:
        return 'bg-gray-100 text-gray-700';
    }
  };

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-omni-navy">Clients</h1>
        <p className="text-gray-600 mt-2">Manage customer information and AR tracking</p>
      </div>

      <div className="overflow-x-auto bg-white rounded-lg border border-gray-200">
        <table className="w-full text-left">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="px-6 py-4 text-sm font-semibold text-gray-600">Company Name</th>
              <th className="px-6 py-4 text-sm font-semibold text-gray-600">Address</th>
              <th className="px-6 py-4 text-sm font-semibold text-gray-600">NPWP</th>
              <th className="px-6 py-4 text-sm font-semibold text-gray-600">Total Invoices</th>
              <th className="px-6 py-4 text-sm font-semibold text-gray-600">Outstanding</th>
              <th className="px-6 py-4 text-sm font-semibold text-gray-600">Payment Status</th>
              <th className="px-6 py-4 text-sm font-semibold text-gray-600">Actions</th>
            </tr>
          </thead>
          <tbody>
            {customers.map((customer, index) => (
              <tr key={customer.id} className={`border-t border-gray-100 hover:bg-gray-50 ${index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}`}>
                <td className="px-6 py-4 font-medium text-gray-800">{customer.company_name}</td>
                <td className="px-6 py-4 text-gray-600 text-sm">{customer.address || '-'}</td>
                <td className="px-6 py-4 text-gray-600 text-sm">{customer.npwp || '-'}</td>
                <td className="px-6 py-4">
                  <span className="inline-flex items-center justify-center px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-700">
                    {(customers as any)[index].totalInvoices}
                  </span>
                </td>
                <td className="px-6 py-4 font-medium text-gray-800">
                  Rp {((customers as any)[index].outstandingAmount / 1000000).toFixed(1)}M
                </td>
                <td className="px-6 py-4">
                  <span className={`inline-flex items-center px-3 py-1 rounded-md text-xs font-medium ${getPaymentStatusColor((customers as any)[index].paymentStatus)}`}>
                    {(customers as any)[index].paymentStatus}
                  </span>
                </td>
                <td className="px-6 py-4">
                  <button
                    onClick={() => router.push(`/system/customers/${customer.id}`)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 bg-omni-orange text-white text-sm rounded-md hover:bg-omni-orange-dark transition"
                  >
                    <Eye className="h-4 w-4" />
                    View
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-6 bg-blue-50 border border-blue-200 rounded-lg p-4">
        <p className="text-sm text-blue-800">
          <strong>💡 Info:</strong> Manage detailed customer information including contacts and finance details at{' '}
          <button
            onClick={() => router.push('/system/customers')}
            className="underline font-semibold hover:text-blue-600"
          >
            System → Master Data: Customers
          </button>
        </p>
      </div>
    </div>
  );
}
