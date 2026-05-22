'use client';

import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { BackButton } from '@/components/ui/BackButton';
import { FormLayout } from '@/components/ui/FormLayout';
import { SectionCard } from '@/components/ui/SectionCard';
import { useBillStore } from '@/lib/store/bill.store';
import { useVendorStore } from '@/lib/store/vendor.store';
import { BillItem, PaymentTermItem, PaymentTermType } from '@/lib/types/bill';
import { VendorSelect } from '@/components/vendor/VendorSelect';
import { formatRupiah } from '@/lib/utils/currency';
import { Plus } from 'lucide-react';

const emptyItem: BillItem = {
  id: String(Date.now()),
  description: '',
  quantity: 1,
  unitPrice: 0,
  total: 0,
};

export default function CreateBillPage() {
  const router = useRouter();
  const { addBill } = useBillStore();
  const vendors = useVendorStore((state) => state.vendors);

  const [selectedVendor, setSelectedVendor] = useState<string | null>(null);
  const [dueDate, setDueDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [taxRate, setTaxRate] = useState(5);
  const [items, setItems] = useState<BillItem[]>([{ ...emptyItem }]);
  const [notes, setNotes] = useState('');
  const [termLabel, setTermLabel] = useState('Full Payment');
  const [termPercentage, setTermPercentage] = useState(100);
  const [termType, setTermType] = useState<PaymentTermType>('immediate');
  const [termDays, setTermDays] = useState('');

  const termLabelValid = termLabel.trim().length > 0;
  const termPercentageValid = termPercentage >= 0 && termPercentage <= 100;
  const termDaysNumber = termDays.trim() === '' ? null : Number(termDays);
  const termDaysValid = termType === 'immediate' ? true : termDaysNumber !== null && termDaysNumber > 0;

  const summary = useMemo(() => {
    const subtotal = items.reduce((sum, item) => sum + item.total, 0);
    const tax = Math.round((subtotal * taxRate) / 100);
    const total = subtotal + tax;
    return { subtotal, tax, total };
  }, [items, taxRate]);

  const updateItem = (index: number, field: keyof BillItem, value: string | number) => {
    setItems((prev) =>
      prev.map((item, idx) => {
        if (idx !== index) return item;
        const updated = { ...item, [field]: value };
        const qty = updated.quantity || 0;
        const price = updated.unitPrice || 0;
        updated.total = qty * price;
        return updated;
      })
    );
  };

  const addItem = () => {
    setItems((prev) => [...prev, { ...emptyItem, id: String(Date.now()) }]);
  };

  const removeItem = (index: number) => {
    setItems((prev) => prev.filter((_, idx) => idx !== index));
  };

  const vendorDetails = vendors.find((vendor) => vendor.id === selectedVendor);
  const isValid =
    !!vendorDetails &&
    items.every((item) => item.description && item.quantity > 0 && item.unitPrice >= 0);

  const handleSave = (status: 'draft' | 'pending_approval') => {
    if (!selectedVendor || !isValid || !termLabelValid || !termPercentageValid || !termDaysValid) return;
    const paymentTerm: PaymentTermItem = {
      id: `term-${Date.now()}`,
      label: termLabel.trim(),
      percentage: termPercentage,
      due_type: termType,
      due_days: termType === 'net' && termDaysNumber ? termDaysNumber : undefined,
    };

    addBill({
      vendor_id: selectedVendor,
      vendor_name: vendorDetails?.company_name,
      total_amount: summary.total,
      paid_amount: 0,
      status,
      dueDate,
      items,
      tax: summary.tax,
      total: summary.total,
      notes,
      payment_term: paymentTerm,
    });
    router.push('/finance/ap/bills');
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center gap-3">
        <BackButton fallbackHref="/finance/ap/bills" />
        <h1 className="text-3xl font-semibold text-omni-navy">Create Bill</h1>
      </div>
      <FormLayout
        title="Bill Information"
        onSubmit={(e) => {
          e.preventDefault();
          handleSave('pending_approval');
        }}
        submitLabel="Submit for Approval"
        onCancel={() => handleSave('draft')}
        cancelLabel="Save as Draft"
      >
        <SectionCard title="Vendor & Dates">
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="text-sm font-medium text-gray-600">Vendor</label>
              <VendorSelect
                vendors={vendors}
                value={selectedVendor ?? undefined}
                onChange={(vendor) => setSelectedVendor(vendor?.id ?? null)}
                onCreate={() => router.push('/finance/ap/vendors/create')}
              />
            </div>
            <div>
              <label className="text-sm font-medium text-gray-600">Due Date</label>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-omni-orange"
              />
            </div>
          </div>
        </SectionCard>

        <SectionCard title="Line Items">
          <div className="space-y-4">
            {items.map((item, index) => (
              <div key={item.id} className="grid gap-3 md:grid-cols-[2fr_1fr_1fr_1fr] items-end">
                <div>
                  <label className="text-sm font-medium text-gray-600">Description</label>
                  <input
                    type="text"
                    value={item.description}
                    onChange={(e) => updateItem(index, 'description', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-omni-orange"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-600">Quantity</label>
                  <input
                    type="number"
                    min="1"
                    value={item.quantity}
                    onChange={(e) => updateItem(index, 'quantity', Number(e.target.value))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-omni-orange"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-600">Unit Price</label>
                  <input
                    type="number"
                    min="0"
                    value={item.unitPrice}
                    onChange={(e) => updateItem(index, 'unitPrice', Number(e.target.value))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-omni-orange"
                  />
                </div>
                <div className="flex items-center gap-2">
                  <div>
                    <p className="text-xs text-gray-500">Total</p>
                    <p className="font-semibold">{formatRupiah(item.total)}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeItem(index)}
                    className="text-red-600 hover:text-red-800 text-sm"
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))}
            <button
              type="button"
              onClick={addItem}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-md border border-dashed border-omni-orange text-sm font-semibold text-omni-orange"
            >
              <Plus className="w-4 h-4" />
              Add Item
            </button>
          </div>
        </SectionCard>

        <SectionCard title="Summary">
          <div className="space-y-3 text-sm text-gray-700">
            <div className="flex justify-between">
              <span>Subtotal</span>
              <span>{formatRupiah(summary.subtotal)}</span>
            </div>
            <div className="flex justify-between">
              <span>Tax ({taxRate}%)</span>
              <span>{formatRupiah(summary.tax)}</span>
            </div>
            <div className="flex justify-between font-semibold">
              <span>Total</span>
              <span>{formatRupiah(summary.total)}</span>
            </div>
          </div>
        </SectionCard>

        <SectionCard title="Payment Terms">
          <div className="grid gap-4 md:grid-cols-2 text-sm">
            <div>
              <label className="block text-sm font-medium text-gray-700">Label</label>
              <input
                type="text"
                value={termLabel}
                onChange={(e) => setTermLabel(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-omni-orange"
                placeholder="Full Payment / 30% Advance"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Percentage (%)</label>
              <input
                type="number"
                min="0"
                max="100"
                value={termPercentage}
                onChange={(e) => setTermPercentage(Number(e.target.value))}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-omni-orange"
              />
              {!termPercentageValid && (
                <p className="text-xs text-red-600 mt-1">Percentage must be between 0 and 100</p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Due Type</label>
              <select
                value={termType}
                onChange={(e) => setTermType(e.target.value as PaymentTermType)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-omni-orange"
              >
                <option value="immediate">Immediate</option>
                <option value="net">Net</option>
              </select>
            </div>
            {termType === 'net' && (
              <div>
                <label className="block text-sm font-medium text-gray-700">Due Days</label>
                <input
                  type="number"
                  min="1"
                  value={termDays}
                  onChange={(e) => setTermDays(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-omni-orange"
                />
                {!termDaysValid && <p className="text-xs text-red-600 mt-1">Due days required when Net term</p>}
              </div>
            )}
          </div>
        </SectionCard>

        <SectionCard title="Notes">
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="w-full min-h-[120px] border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-omni-orange"
          />
        </SectionCard>
      </FormLayout>
    </div>
  );
}
