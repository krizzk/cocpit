'use client';

import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { mockCustomers } from '@/lib/mock/customers';
import { Customer } from '@/lib/types/customer';
import { Plus, Trash2 } from 'lucide-react';

export default function SystemCustomersPage() {
  const router = useRouter();
  const [customers, setCustomers] = useState<Customer[]>(mockCustomers);
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    if (!query.trim()) return customers;
    return customers.filter((c) =>
      c.company_name.toLowerCase().includes(query.toLowerCase()) ||
      c.npwp?.toLowerCase().includes(query.toLowerCase())
    );
  }, [query, customers]);

  const removeCustomer = (id: string) => {
    setCustomers((prev) => prev.filter((c) => c.id !== id));
  };

  const handleRowClick = (customerId: string) => {
    router.push(`/system/customers/${customerId}`);
  };

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold text-omni-navy">Master Data: Customers</h1>
          <p className="text-gray-600">Manage customer information and contact persons.</p>
        </div>
        <button
          onClick={() => router.push('/system/customers/create')}
          className="inline-flex items-center gap-2 px-4 py-2 bg-omni-orange text-white rounded-md hover:bg-omni-orange-dark"
        >
          <Plus className="h-4 w-4" />
          Create Customer
        </button>
      </div>

      <div className="mb-4">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search customers by name or NPWP..."
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-omni-orange"
        />
      </div>

      <div className="overflow-x-auto bg-white rounded-md border border-gray-200">
        <table className="min-w-full text-left">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-sm font-semibold text-gray-600">Company Name</th>
              <th className="px-4 py-3 text-sm font-semibold text-gray-600">NPWP</th>
              <th className="px-4 py-3 text-sm font-semibold text-gray-600">Contacts</th>
              <th className="px-4 py-3 text-sm font-semibold text-gray-600">Tax Status</th>
              <th className="px-4 py-3 text-sm font-semibold text-gray-600">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-4 text-center text-gray-500">
                  No customers found.
                </td>
              </tr>
            ) : (
              filtered.map((customer) => (
                <tr
                  key={customer.id}
                  onClick={() => handleRowClick(customer.id)}
                  className="border-t border-gray-100 hover:bg-gray-50 cursor-pointer transition"
                >
                  <td className="px-4 py-3 font-medium text-gray-800">{customer.company_name}</td>
                  <td className="px-4 py-3 text-gray-600">{customer.npwp || '-'}</td>
                  <td className="px-4 py-3">
                    <span className="inline-flex items-center justify-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-700">
                      {customer.contacts.length} contact{customer.contacts.length !== 1 ? 's' : ''}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex items-center px-2 py-1 rounded-md text-xs font-medium ${
                      customer.tax_status === 'pkp'
                        ? 'bg-green-100 text-green-700'
                        : 'bg-gray-100 text-gray-700'
                    }`}>
                      {customer.tax_status === 'pkp' ? 'PKP' : 'Non-PKP'}
                    </span>
                  </td>
                  <td className="px-4 py-3" onClick={(e) => e.stopPropagation()}>
                    <button
                      onClick={() => removeCustomer(customer.id)}
                      className="inline-flex items-center gap-1 px-2 py-1 bg-red-100 text-red-700 text-xs rounded-md hover:bg-red-200"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Delete
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
