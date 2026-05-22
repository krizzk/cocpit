'use client';

import { useState } from 'react';
import { notFound, useRouter } from 'next/navigation';
import { FormLayout } from '@/components/ui/FormLayout';
import { SectionCard } from '@/components/ui/SectionCard';
import { Contact, ContactRole } from '@/lib/types/customer';
import { TaxStatus } from '@/lib/types/vendor';
import { useVendorStore } from '@/lib/store/vendor.store';

const contactRoles: { label: string; value: ContactRole }[] = [
  { label: 'Sales', value: 'SALES' },
  { label: 'Procurement', value: 'PROCUREMENT' },
  { label: 'Finance', value: 'FINANCE' },
  { label: 'Other', value: 'OTHER' },
];

const taxOptions: { label: string; value: TaxStatus }[] = [
  { label: 'PKP', value: 'pkp' },
  { label: 'Non PKP', value: 'non_pkp' },
];

export default function VendorEditPage({ params }: { params: { id: string } }) {
  const router = useRouter();
  const vendor = useVendorStore((state) => state.getVendorById(params.id));
  const updateVendor = useVendorStore((state) => state.updateVendor);

  if (!vendor) {
    notFound();
  }

  const [companyName, setCompanyName] = useState(vendor.company_name);
  const [address, setAddress] = useState(vendor.address ?? '');
  const [npwp, setNpwp] = useState(vendor.npwp ?? '');
  const [billingAddress, setBillingAddress] = useState(vendor.billing_address ?? '');
  const [taxStatus, setTaxStatus] = useState<TaxStatus>(vendor.tax_status ?? 'pkp');
  const [contacts, setContacts] = useState<Contact[]>(vendor.contacts);
  const [error, setError] = useState('');

  const updateContact = (index: number, field: keyof Contact, value: string) => {
    setContacts((prev) =>
      prev.map((contact, idx) => (idx === index ? { ...contact, [field]: value } : contact))
    );
  };

  const addContact = () => {
    setContacts((prev) => [
      ...prev,
      {
        id: `contact_${Date.now()}`,
        name: '',
        role: 'SALES',
      },
    ]);
  };

  const removeContact = (index: number) => {
    setContacts((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!companyName.trim()) {
      setError('Company name is required.');
      return;
    }

    updateVendor(vendor.id, {
      company_name: companyName.trim(),
      address: address.trim() || undefined,
      npwp: npwp.trim() || undefined,
      billing_address: billingAddress.trim() || undefined,
      tax_status: taxStatus,
      contacts: contacts.map((contact) => ({
        ...contact,
        name: contact.name.trim(),
        email: contact.email?.trim() || undefined,
        phone: contact.phone?.trim() || undefined,
      })),
    });
    router.push(`/finance/ap/vendors/${vendor.id}`);
  };

  return (
    <div className="p-6">
      <FormLayout
        title="Edit Vendor"
        onSubmit={handleSubmit}
        submitLabel="Save Changes"
        onCancel={() => router.back()}
        cancelLabel="Cancel"
      >
        {error && <p className="text-sm text-red-600">{error}</p>}

        <SectionCard title="Company Info">
          <div className="space-y-4 text-sm">
            <div>
              <label className="block text-sm font-medium text-gray-700">Company Name *</label>
              <input
                type="text"
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-omni-orange"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Address</label>
              <textarea
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-omni-orange"
                rows={3}
              />
            </div>
          </div>
        </SectionCard>

        <SectionCard title="Contact Persons (PIC)">
          <div className="space-y-4">
            {contacts.map((contact, index) => (
              <div key={contact.id} className="grid gap-3 md:grid-cols-[2fr_1fr_1fr_1fr] items-end">
                <div>
                  <label className="text-sm font-medium text-gray-700">Name</label>
                  <input
                    type="text"
                    value={contact.name}
                    onChange={(e) => updateContact(index, 'name', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-omni-orange"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700">Role</label>
                  <select
                    value={contact.role}
                    onChange={(e) => updateContact(index, 'role', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-omni-orange"
                  >
                    {contactRoles.map((role) => (
                      <option key={role.value} value={role.value}>
                        {role.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700">Email</label>
                  <input
                    type="email"
                    value={contact.email || ''}
                    onChange={(e) => updateContact(index, 'email', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-omni-orange"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700">Phone</label>
                  <input
                    type="tel"
                    value={contact.phone || ''}
                    onChange={(e) => updateContact(index, 'phone', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-omni-orange"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => removeContact(index)}
                  className="text-red-600 text-sm font-medium"
                >
                  Remove
                </button>
              </div>
            ))}
            <button type="button" onClick={addContact} className="text-sm font-semibold text-omni-orange hover:underline">
              + Add Contact
            </button>
          </div>
        </SectionCard>

        <SectionCard title="Finance Info">
          <div className="grid gap-4 md:grid-cols-3 text-sm">
            <div>
              <label className="block text-sm font-medium text-gray-700">NPWP</label>
              <input
                type="text"
                value={npwp}
                onChange={(e) => setNpwp(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-omni-orange"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Billing Address</label>
              <input
                type="text"
                value={billingAddress}
                onChange={(e) => setBillingAddress(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-omni-orange"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Tax Status</label>
              <select
                value={taxStatus}
                onChange={(e) => setTaxStatus(e.target.value as TaxStatus)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-omni-orange"
              >
                {taxOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </SectionCard>
      </FormLayout>
    </div>
  );
}
