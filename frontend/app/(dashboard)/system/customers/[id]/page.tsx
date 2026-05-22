'use client';

import { useMemo } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { mockCustomers } from '@/lib/mock/customers';
import { ArrowLeft, Edit2 } from 'lucide-react';

export default function CustomerDetailPage() {
  const router = useRouter();
  const params = useParams();
  const customerId = params.id as string;

  const customer = useMemo(() => {
    return mockCustomers.find((c) => c.id === customerId);
  }, [customerId]);

  if (!customer) {
    return (
      <div className="p-6">
        <button
          onClick={() => router.back()}
          className="inline-flex items-center gap-2 text-omni-orange hover:text-omni-orange-dark mb-6"
        >
          <ArrowLeft className="h-5 w-5" />
          Back
        </button>
        <div className="bg-yellow-50 border border-yellow-200 rounded-md p-6 text-center">
          <p className="text-gray-600">Customer not found.</p>
        </div>
      </div>
    );
  }

  const getTaxStatusLabel = (status?: string) => {
    return status === 'pkp' ? 'PKP (Pengusaha Kena Pajak)' : 'Non-PKP';
  };

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'IT':
        return 'bg-purple-100 text-purple-700';
      case 'PROCUREMENT':
        return 'bg-blue-100 text-blue-700';
      case 'FINANCE':
        return 'bg-green-100 text-green-700';
      default:
        return 'bg-gray-100 text-gray-700';
    }
  };

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <button
          onClick={() => router.back()}
          className="inline-flex items-center gap-2 text-omni-orange hover:text-omni-orange-dark"
        >
          <ArrowLeft className="h-5 w-5" />
          Back
        </button>
        <button
          onClick={() => router.push(`/system/customers/${customerId}/edit`)}
          className="inline-flex items-center gap-2 px-4 py-2 bg-omni-orange text-white rounded-md hover:bg-omni-orange-dark"
        >
          <Edit2 className="h-4 w-4" />
          Edit
        </button>
      </div>

      {/* Header Section */}
      <div className="bg-white rounded-lg border border-gray-200 p-6 mb-6">
        <div>
          <h1 className="text-3xl font-bold text-omni-navy mb-2">{customer.company_name}</h1>
          <p className="text-gray-600 mb-4">{customer.address || 'No address provided'}</p>
          <div className="flex gap-6">
            <div>
              <p className="text-xs font-semibold text-gray-600 uppercase">NPWP</p>
              <p className="text-lg font-medium text-gray-800">{customer.npwp || '-'}</p>
            </div>
            <div>
              <p className="text-xs font-semibold text-gray-600 uppercase">Tax Status</p>
              <p className={`text-lg font-medium ${
                customer.tax_status === 'pkp' ? 'text-green-700' : 'text-gray-700'
              }`}>
                {getTaxStatusLabel(customer.tax_status)}
              </p>
            </div>
            <div>
              <p className="text-xs font-semibold text-gray-600 uppercase">Created</p>
              <p className="text-lg font-medium text-gray-800">{customer.created_at}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Company Info Section */}
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <h2 className="text-xl font-bold text-omni-navy mb-4 pb-3 border-b border-gray-200">
            🟦 Company Information
          </h2>
          <div className="space-y-4">
            <div>
              <label className="text-xs font-semibold text-gray-600 uppercase">Company Name</label>
              <p className="text-gray-800 font-medium">{customer.company_name}</p>
            </div>
            <div>
              <label className="text-xs font-semibold text-gray-600 uppercase">Address</label>
              <p className="text-gray-800 font-medium">{customer.address || '-'}</p>
            </div>
          </div>
        </div>

        {/* Finance Info Section */}
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <h2 className="text-xl font-bold text-omni-navy mb-4 pb-3 border-b border-gray-200">
            🟨 Finance Information
          </h2>
          <div className="space-y-4">
            <div>
              <label className="text-xs font-semibold text-gray-600 uppercase">NPWP</label>
              <p className="text-gray-800 font-medium">{customer.npwp || '-'}</p>
            </div>
            <div>
              <label className="text-xs font-semibold text-gray-600 uppercase">Billing Address</label>
              <p className="text-gray-800 font-medium">{customer.billing_address || '-'}</p>
            </div>
            <div>
              <label className="text-xs font-semibold text-gray-600 uppercase">Tax Status</label>
              <p className={`font-medium ${
                customer.tax_status === 'pkp' ? 'text-green-700' : 'text-gray-700'
              }`}>
                {getTaxStatusLabel(customer.tax_status)}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Contact Person Section */}
      <div className="bg-white rounded-lg border border-gray-200 p-6 mt-6">
        <h2 className="text-xl font-bold text-omni-navy mb-4 pb-3 border-b border-gray-200">
          🟩 Contact Persons (PIC)
        </h2>
        {customer.contacts.length === 0 ? (
          <p className="text-gray-600 text-center py-6">No contact persons defined.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left font-semibold text-gray-600">Name</th>
                  <th className="px-4 py-3 text-left font-semibold text-gray-600">Role</th>
                  <th className="px-4 py-3 text-left font-semibold text-gray-600">Email</th>
                  <th className="px-4 py-3 text-left font-semibold text-gray-600">Phone</th>
                </tr>
              </thead>
              <tbody>
                {customer.contacts.map((contact) => (
                  <tr key={contact.id} className="border-t border-gray-100">
                    <td className="px-4 py-3 font-medium text-gray-800">{contact.name}</td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex items-center px-2 py-1 rounded-md text-xs font-medium ${getRoleColor(contact.role)}`}>
                        {contact.role}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-gray-600">{contact.email || '-'}</td>
                    <td className="px-4 py-3 text-gray-600">{contact.phone || '-'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Related Data Section */}
      <div className="bg-white rounded-lg border border-gray-200 p-6 mt-6">
        <h2 className="text-xl font-bold text-omni-navy mb-4 pb-3 border-b border-gray-200">
          📊 Related Data
        </h2>
        <div className="grid grid-cols-3 gap-4">
          <div className="bg-blue-50 rounded-md p-4">
            <p className="text-xs font-semibold text-gray-600 uppercase">Recent Invoices</p>
            <p className="text-2xl font-bold text-blue-700">5</p>
            <p className="text-xs text-gray-600 mt-2">In last 90 days</p>
          </div>
          <div className="bg-orange-50 rounded-md p-4">
            <p className="text-xs font-semibold text-gray-600 uppercase">Outstanding Amount</p>
            <p className="text-2xl font-bold text-orange-700">Rp 45.2M</p>
            <p className="text-xs text-gray-600 mt-2">Awaiting payment</p>
          </div>
          <div className="bg-green-50 rounded-md p-4">
            <p className="text-xs font-semibold text-gray-600 uppercase">Payment Summary</p>
            <p className="text-2xl font-bold text-green-700">98%</p>
            <p className="text-xs text-gray-600 mt-2">On-time payment rate</p>
          </div>
        </div>
      </div>
    </div>
  );
}
