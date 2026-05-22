'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Customer, Contact, ContactRole, TaxStatus } from '@/lib/types/customer';
import { Plus, Trash2, ArrowLeft } from 'lucide-react';

const ROLE_OPTIONS: ContactRole[] = ['IT', 'PROCUREMENT', 'FINANCE', 'OTHER'];

export default function CreateCustomerPage() {
  const router = useRouter();

  const [formData, setFormData] = useState<Omit<Customer, 'id' | 'created_at'>>({
    company_name: '',
    address: '',
    npwp: '',
    billing_address: '',
    tax_status: 'non_pkp',
    contacts: [],
  });

  const [newContact, setNewContact] = useState<Omit<Contact, 'id'>>({
    name: '',
    role: 'IT',
    email: '',
    phone: '',
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleCompanyInfoChange = (key: string, value: string) => {
    setFormData((prev) => ({
      ...prev,
      [key]: value,
    }));
    if (errors[key]) {
      setErrors((prev) => ({
        ...prev,
        [key]: '',
      }));
    }
  };

  const handleAddContact = () => {
    if (!newContact.name.trim()) {
      setErrors((prev) => ({
        ...prev,
        newContactName: 'Contact name is required',
      }));
      return;
    }

    const contact: Contact = {
      id: `contact_${Date.now()}`,
      name: newContact.name.trim(),
      role: newContact.role,
      email: newContact.email?.trim() || undefined,
      phone: newContact.phone?.trim() || undefined,
    };

    setFormData((prev) => ({
      ...prev,
      contacts: [...prev.contacts, contact],
    }));

    setNewContact({
      name: '',
      role: 'IT',
      email: '',
      phone: '',
    });

    setErrors((prev) => {
      const newErrors = { ...prev };
      delete newErrors.newContactName;
      return newErrors;
    });
  };

  const handleRemoveContact = (contactId: string) => {
    setFormData((prev) => ({
      ...prev,
      contacts: prev.contacts.filter((c) => c.id !== contactId),
    }));
  };

  const handleAddNewContactField = (key: keyof Omit<Contact, 'id'>, value: string) => {
    setNewContact((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.company_name.trim()) {
      newErrors.company_name = 'Company name is required';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return false;
    }

    return true;
  };

  const handleSave = () => {
    if (!validateForm()) return;

    const newCustomer: Customer = {
      id: `cust_${Date.now()}`,
      ...formData,
      created_at: new Date().toISOString().split('T')[0],
    };

    // In a real app, this would be sent to a backend
    console.log('New Customer:', newCustomer);

    alert('Customer created successfully! (stored in component state only)');
    router.push('/system/customers');
  };

  return (
    <div className="p-6">
      <button
        onClick={() => router.back()}
        className="inline-flex items-center gap-2 text-omni-orange hover:text-omni-orange-dark mb-6"
      >
        <ArrowLeft className="h-5 w-5" />
        Back
      </button>

      <h1 className="text-3xl font-bold text-omni-navy mb-6">Create New Customer</h1>

      {/* SECTION 1: COMPANY INFO */}
      <div className="bg-white rounded-lg border border-gray-200 p-6 mb-6">
        <h2 className="text-xl font-bold text-omni-navy mb-4 pb-3 border-b border-gray-200">
          🟦 Company Information
        </h2>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Company Name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={formData.company_name}
              onChange={(e) => handleCompanyInfoChange('company_name', e.target.value)}
              placeholder="Enter company name"
              className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 ${
                errors.company_name ? 'border-red-500 focus:ring-red-300' : 'border-gray-300 focus:ring-omni-orange'
              }`}
            />
            {errors.company_name && <p className="text-red-600 text-sm mt-1">{errors.company_name}</p>}
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Address</label>
            <input
              type="text"
              value={formData.address || ''}
              onChange={(e) => handleCompanyInfoChange('address', e.target.value)}
              placeholder="Enter company address"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-omni-orange"
            />
          </div>
        </div>
      </div>

      {/* SECTION 2: CONTACT PERSONS (PIC) */}
      <div className="bg-white rounded-lg border border-gray-200 p-6 mb-6">
        <h2 className="text-xl font-bold text-omni-navy mb-4 pb-3 border-b border-gray-200">
          🟩 Contact Persons (PIC)
        </h2>

        {/* Add New Contact Form */}
        <div className="mb-6 pb-6 border-b border-gray-200">
          <h3 className="text-sm font-bold text-gray-700 mb-3">Add Contact</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-2">Name</label>
              <input
                type="text"
                value={newContact.name}
                onChange={(e) => handleAddNewContactField('name', e.target.value)}
                placeholder="Contact name"
                className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 ${
                  errors.newContactName ? 'border-red-500 focus:ring-red-300' : 'border-gray-300 focus:ring-omni-orange'
                }`}
              />
              {errors.newContactName && <p className="text-red-600 text-xs mt-1">{errors.newContactName}</p>}
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-2">Role</label>
              <select
                value={newContact.role}
                onChange={(e) => handleAddNewContactField('role', e.target.value as ContactRole)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-omni-orange"
              >
                {ROLE_OPTIONS.map((role) => (
                  <option key={role} value={role}>
                    {role}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-2">Email</label>
              <input
                type="email"
                value={newContact.email || ''}
                onChange={(e) => handleAddNewContactField('email', e.target.value)}
                placeholder="Email address"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-omni-orange"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-2">Phone</label>
              <input
                type="text"
                value={newContact.phone || ''}
                onChange={(e) => handleAddNewContactField('phone', e.target.value)}
                placeholder="Phone number"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-omni-orange"
              />
            </div>
          </div>

          <button
            onClick={handleAddContact}
            className="inline-flex items-center gap-2 px-3 py-2 bg-blue-100 text-blue-700 rounded-md hover:bg-blue-200 text-sm font-medium"
          >
            <Plus className="h-4 w-4" />
            Add Contact
          </button>
        </div>

        {/* Contacts List */}
        {formData.contacts.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left font-semibold text-gray-600">Name</th>
                  <th className="px-4 py-3 text-left font-semibold text-gray-600">Role</th>
                  <th className="px-4 py-3 text-left font-semibold text-gray-600">Email</th>
                  <th className="px-4 py-3 text-left font-semibold text-gray-600">Phone</th>
                  <th className="px-4 py-3 text-left font-semibold text-gray-600">Actions</th>
                </tr>
              </thead>
              <tbody>
                {formData.contacts.map((contact) => (
                  <tr key={contact.id} className="border-t border-gray-100">
                    <td className="px-4 py-3 font-medium text-gray-800">{contact.name}</td>
                    <td className="px-4 py-3">
                      <span className="inline-flex items-center px-2 py-1 rounded-md text-xs font-medium bg-blue-100 text-blue-700">
                        {contact.role}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-gray-600">{contact.email || '-'}</td>
                    <td className="px-4 py-3 text-gray-600">{contact.phone || '-'}</td>
                    <td className="px-4 py-3">
                      <button
                        onClick={() => handleRemoveContact(contact.id)}
                        className="inline-flex items-center gap-1 px-2 py-1 bg-red-100 text-red-700 text-xs rounded-md hover:bg-red-200"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Remove
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-gray-600 text-center py-4">No contacts added yet.</p>
        )}
      </div>

      {/* SECTION 3: FINANCE INFO */}
      <div className="bg-white rounded-lg border border-gray-200 p-6 mb-6">
        <h2 className="text-xl font-bold text-omni-navy mb-4 pb-3 border-b border-gray-200">
          🟨 Finance Information
        </h2>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">NPWP</label>
            <input
              type="text"
              value={formData.npwp || ''}
              onChange={(e) => handleCompanyInfoChange('npwp', e.target.value)}
              placeholder="e.g., 01.234.567.8-999.000"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-omni-orange"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Billing Address</label>
            <input
              type="text"
              value={formData.billing_address || ''}
              onChange={(e) => handleCompanyInfoChange('billing_address', e.target.value)}
              placeholder="Enter billing address"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-omni-orange"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Tax Status</label>
            <select
              value={formData.tax_status || 'non_pkp'}
              onChange={(e) => handleCompanyInfoChange('tax_status', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-omni-orange"
            >
              <option value="pkp">PKP (Pengusaha Kena Pajak)</option>
              <option value="non_pkp">Non-PKP</option>
            </select>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex justify-end gap-3">
        <button
          onClick={() => router.back()}
          className="px-6 py-2 border border-gray-300 rounded-md font-medium text-gray-700 hover:bg-gray-50"
        >
          Cancel
        </button>
        <button
          onClick={handleSave}
          className="px-6 py-2 bg-omni-orange text-white rounded-md font-medium hover:bg-omni-orange-dark"
        >
          Save Customer
        </button>
      </div>
    </div>
  );
}
