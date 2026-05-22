'use client';

import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { FormLayout } from '@/components/ui/FormLayout';
import { useInvoiceStore } from '@/lib/store/invoice.store';
import { InvoiceItem } from '@/lib/types/invoice';
import { Customer } from '@/lib/types/customer';
import { mockCustomers } from '@/lib/mock/customers';
import { CustomerSelect } from '@/components/customer/CustomerSelect';
import { Plus, Trash2 } from 'lucide-react';
import { formatRupiah } from '@/lib/utils/currency';

type InvoiceStatus = 'draft' | 'pending_approval';
type SourceType = 'manual' | 'sales_order';

interface FormData {
  invoiceDate: string;
  dueDate: string;
  notes: string;
  items: InvoiceItem[];
  taxRate: number;
}

const initialItem: InvoiceItem = {
  id: String(Date.now()),
  description: '',
  quantity: 1,
  unitPrice: 0,
  total: 0,
};

export default function CreateInvoicePage() {
  const router = useRouter();
  const { addInvoice } = useInvoiceStore();

  const [status, setStatus] = useState<InvoiceStatus>('draft');
  const [source, setSource] = useState<SourceType>('manual');
  const [customers, setCustomers] = useState<Customer[]>(mockCustomers);
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState<FormData>({
    invoiceDate: new Date().toISOString().split('T')[0],
    dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 7 days later
    notes: '',
    items: [{ ...initialItem }],
    taxRate: 5,
  });

  const validations = useMemo(() => {
    const errors: Record<string, string> = {};

    if (!selectedCustomer) {
      errors.customer = 'Customer is required';
    }

    if (!formData.invoiceDate) {
      errors.invoiceDate = 'Invoice date is required';
    }

    if (!formData.dueDate) {
      errors.dueDate = 'Due date is required';
    }

    if (!formData.items.length) {
      errors.items = 'At least one item is required';
    }

    formData.items.forEach((item, idx) => {
      if (!item.description.trim()) {
        errors[`item_description_${idx}`] = 'Description is required';
      }
      if (item.quantity <= 0) {
        errors[`item_quantity_${idx}`] = 'Quantity must be greater than 0';
      }
      if (item.unitPrice <= 0) {
        errors[`item_unitPrice_${idx}`] = 'Unit price must be greater than 0';
      }
    });

    return errors;
  }, [formData, selectedCustomer]);

  const isValid = Object.keys(validations).length === 0;

  const summary = useMemo(() => {
    const subtotal = formData.items.reduce((sum, item) => sum + item.total, 0);
    const tax = subtotal * (formData.taxRate / 100);
    const total = subtotal + tax;
    return { subtotal, tax, total };
  }, [formData.items, formData.taxRate]);

  const updateItem = (index: number, field: keyof InvoiceItem, value: string | number) => {
    const newItems = [...formData.items];
    const item = { ...newItems[index], [field]: value } as InvoiceItem;

    if (field === 'quantity' || field === 'unitPrice') {
      item.quantity = Number(item.quantity);
      item.unitPrice = Number(item.unitPrice);
    }

    item.total = Number((item.quantity * item.unitPrice).toFixed(2));
    newItems[index] = item;
    setFormData({ ...formData, items: newItems });
  };

  const addItem = () => {
    setFormData({ ...formData, items: [...formData.items, { ...initialItem, id: String(Date.now()) }] });
  };

  const removeItem = (index: number) => {
    const newItems = formData.items.filter((_, idx) => idx !== index);
    setFormData({ ...formData, items: newItems });
  };

  const saveInvoice = (targetStatus: InvoiceStatus) => {
    setStatus(targetStatus);

    if (!selectedCustomer) {
      return;
    }

    const invoicePayload = {
      number: '',
      client: selectedCustomer.company_name,
      amount: summary.total,
      total_amount: summary.total,
      paid_amount: 0,
      status: targetStatus,
      date: formData.invoiceDate,
      dueDate: formData.dueDate,
      items: formData.items,
      tax: summary.tax,
      total: summary.total,
      notes: formData.notes,
      customer_id: selectedCustomer.id,
      customer_name: selectedCustomer.company_name,
    };

    addInvoice(invoicePayload);
    alert(targetStatus === 'draft' ? 'Invoice saved as draft.' : 'Invoice submitted for approval.');
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValid) return;
    setIsSubmitting(true);
    saveInvoice('pending_approval');
    setIsSubmitting(false);
    router.push('/finance/ar/invoices');
  };

  const onSaveDraft = () => {
    if (!selectedCustomer || !formData.items.length) {
      alert('Please select a customer and add at least one valid item before saving draft.');
      return;
    }
    saveInvoice('draft');
    router.push('/finance/ar/invoices');
  };

  return (
    <FormLayout
      title="Create Invoice"
      onSubmit={onSubmit}
      submitLabel="Submit"
      cancelLabel="Cancel"
      onCancel={() => router.push('/finance/ar/invoices')}
      isSubmitting={isSubmitting}
    >
      <div className="space-y-6">
        {/* Source Section */}
        <div className="bg-white p-4 rounded-md border border-gray-200">
          <h2 className="text-lg font-semibold mb-3">Source</h2>
          <div className="flex gap-4">
            <label className="inline-flex items-center gap-2">
              <input
                type="radio"
                name="source"
                value="manual"
                checked={source === 'manual'}
                onChange={() => setSource('manual')}
                className="h-4 w-4"
              />
              Manual Entry
            </label>
            <label className="inline-flex items-center gap-2 opacity-50 cursor-not-allowed">
              <input type="radio" disabled className="h-4 w-4" />
              From Sales Order (Coming Soon)
            </label>
          </div>
        </div>

        {/* Basic Info */}
        <div className="bg-white p-4 rounded-md border border-gray-200">
          <h2 className="text-lg font-semibold mb-3">Basic Info</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Customer *</label>
              <CustomerSelect
                value={selectedCustomer?.id}
                customers={customers}
                onChange={(customer) => setSelectedCustomer(customer)}
                onCreate={(customer) => {
                  setCustomers((prev) => [...prev, customer]);
                  setSelectedCustomer(customer);
                }}
              />
              {validations.customer && <p className="text-red-600 text-xs mt-1">{validations.customer}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Invoice Date *</label>
              <input
                type="date"
                value={formData.invoiceDate}
                onChange={(e) => setFormData({ ...formData, invoiceDate: e.target.value })}
                className={`w-full px-3 py-2 border rounded-md focus:ring-2 focus:ring-omni-orange ${
                  validations.invoiceDate ? 'border-red-500' : 'border-gray-300'
                }`}
              />
              {validations.invoiceDate && <p className="text-red-600 text-xs mt-1">{validations.invoiceDate}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Due Date *</label>
              <input
                type="date"
                value={formData.dueDate}
                onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
                className={`w-full px-3 py-2 border rounded-md focus:ring-2 focus:ring-omni-orange ${
                  validations.dueDate ? 'border-red-500' : 'border-gray-300'
                }`}
              />
              {validations.dueDate && <p className="text-red-600 text-xs mt-1">{validations.dueDate}</p>}
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
              <textarea
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-omni-orange"
                placeholder="Optional internal notes"
              />
            </div>
          </div>
        </div>

        {/* Items Section */}
        <div className="bg-white p-4 rounded-md border border-gray-200">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-lg font-semibold">Items</h2>
            <button
              type="button"
              onClick={addItem}
              className="inline-flex items-center gap-2 px-3 py-1.5 bg-omni-orange text-white rounded-md hover:bg-omni-orange-dark"
            >
              <Plus className="h-4 w-4" />
              Add Item
            </button>
          </div>

          {validations.items && <p className="text-red-600 text-sm mb-2">{validations.items}</p>}

          <div className="space-y-3">
            {formData.items.map((item, index) => (
              <div key={item.id} className="grid grid-cols-1 lg:grid-cols-5 gap-3 items-end p-3 border border-gray-200 rounded-md">
                <div className="lg:col-span-2">
                  <label className="text-sm font-medium text-gray-700">Description *</label>
                  <input
                    type="text"
                    value={item.description}
                    onChange={(e) => updateItem(index, 'description', e.target.value)}
                    className={`w-full px-2 py-2 border rounded-md focus:ring-2 focus:ring-omni-orange ${
                      validations[`item_description_${index}`] ? 'border-red-500' : 'border-gray-300'
                    }`}
                  />
                  {validations[`item_description_${index}`] && (
                    <p className="text-red-600 text-xs mt-1">{validations[`item_description_${index}`]}</p>
                  )}
                </div>

                <div>
                  <label className="text-sm font-medium text-gray-700">Qty *</label>
                  <input
                    type="number"
                    min="1"
                    value={item.quantity}
                    onChange={(e) => updateItem(index, 'quantity', Number(e.target.value))}
                    className={`w-full px-2 py-2 border rounded-md focus:ring-2 focus:ring-omni-orange ${
                      validations[`item_quantity_${index}`] ? 'border-red-500' : 'border-gray-300'
                    }`}
                  />
                  {validations[`item_quantity_${index}`] && (
                    <p className="text-red-600 text-xs mt-1">{validations[`item_quantity_${index}`]}</p>
                  )}
                </div>

                <div>
                  <label className="text-sm font-medium text-gray-700">Unit Price *</label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={item.unitPrice}
                    onChange={(e) => updateItem(index, 'unitPrice', Number(e.target.value))}
                    className={`w-full px-2 py-2 border rounded-md focus:ring-2 focus:ring-omni-orange ${
                      validations[`item_unitPrice_${index}`] ? 'border-red-500' : 'border-gray-300'
                    }`}
                  />
                  {validations[`item_unitPrice_${index}`] && (
                    <p className="text-red-600 text-xs mt-1">{validations[`item_unitPrice_${index}`]}</p>
                  )}
                </div>

                <div>
                  <label className="text-sm font-medium text-gray-700">Total</label>
                  <input
                    type="number"
                    value={item.total.toFixed(2)}
                    readOnly
                    className="w-full px-2 py-2 border border-gray-300 rounded-md bg-gray-100"
                  />
                </div>

                <button
                  type="button"
                  onClick={() => removeItem(index)}
                  className="text-red-600 hover:text-red-800"
                >
                  <Trash2 className="h-5 w-5" />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Tax & Summary */}
        <div className="grid gap-4 lg:grid-cols-2">
          <div className="bg-white p-4 rounded-md border border-gray-200">
            <h2 className="text-lg font-semibold mb-3">Tax</h2>
            <label className="block text-sm font-medium text-gray-700 mb-1">Tax Rate (%)</label>
            <input
              type="number"
              min="0"
              max="100"
              value={formData.taxRate}
              onChange={(e) => setFormData({ ...formData, taxRate: Number(e.target.value) })}
              className="w-28 px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-omni-orange"
            />
          </div>

          <div className="bg-white p-4 rounded-md border border-gray-200">
            <h2 className="text-lg font-semibold mb-3">Summary</h2>
            <div className="text-sm space-y-2">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span>{formatRupiah(summary.subtotal)}</span>
              </div>
              <div className="flex justify-between">
                <span>Tax</span>
                <span>{formatRupiah(summary.tax)}</span>
              </div>
              <hr />
              <div className="flex justify-between font-semibold">
                <span>Total</span>
                <span>{formatRupiah(summary.total)}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Status */}
        <div className="bg-white p-4 rounded-md border border-gray-200">
          <p className="text-sm text-gray-600">Current state: <strong>{status}</strong></p>
        </div>

        {/* Action buttons */}
        <div className="flex gap-3 justify-end">
          <button
            type="button"
            onClick={onSaveDraft}
            className="px-5 py-2 bg-gray-100 text-gray-800 rounded-md hover:bg-gray-200"  
          >
            Save as Draft
          </button>
          <button
            type="submit"
            disabled={!isValid || status === 'pending_approval'}
            className={`px-5 py-2 rounded-md text-white ${
              isValid ? 'bg-omni-orange hover:bg-omni-orange-dark' : 'bg-gray-300 cursor-not-allowed'
            }`}
          >
            Submit
          </button>
        </div>
      </div>
    </FormLayout>
  );
}
