import { useEffect, useState } from 'react';
import { PaymentFormValues } from '@/lib/hooks/usePaymentState';
import { PaymentMethod } from '@/lib/types/payment';
import { formatRupiah } from '@/lib/utils/currency';

interface PaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (values: PaymentFormValues) => void;
  remaining: number;
}

export const PaymentModal = ({ isOpen, onClose, onConfirm, remaining }: PaymentModalProps) => {
  const [amount, setAmount] = useState(remaining);
  const [paymentDate, setPaymentDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [method, setMethod] = useState<PaymentMethod>('transfer');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setAmount(remaining);
    setPaymentDate(new Date().toISOString().split('T')[0]);
    setMethod('transfer');
    setError('');
  }, [isOpen, remaining]);

  const handleConfirm = () => {
    if (amount <= 0) {
      setError('Amount harus lebih besar dari 0.');
      return;
    }

    if (amount > remaining) {
      setError('Amount tidak boleh melebihi sisa tagihan.');
      return;
    }

    setIsSubmitting(true);
    onConfirm({
      amount,
      payment_date: paymentDate,
      method,
    });
    setIsSubmitting(false);
    onClose();
  };

  if (!isOpen) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4 py-6">
      <div className="w-full max-w-md rounded-3xl bg-white/95 p-6 shadow-[0_32px_80px_-32px_rgba(15,23,42,0.28)] border border-omni-gray-200 backdrop-blur-xl">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold text-omni-gray-900">Record Payment</h3>
          <button
            onClick={onClose}
            className="text-omni-gray-500 transition-colors hover:text-omni-gray-700"
            aria-label="Close payment modal"
          >
            ×
          </button>
        </div>

        <p className="mt-2 text-sm text-omni-gray-500">Remaining: {formatRupiah(remaining)}</p>

        <div className="mt-6 space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium text-omni-gray-700">Amount</label>
            <input
              type="number"
              min={0}
              step={0.01}
              value={amount}
              onChange={(event) => setAmount(Number(event.target.value))}
              className="w-full rounded-2xl border border-omni-gray-300 px-4 py-2 text-sm shadow-sm focus:border-omni-orange focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-omni-gray-700">Payment Date</label>
            <input
              type="date"
              value={paymentDate}
              onChange={(event) => setPaymentDate(event.target.value)}
              className="w-full rounded-2xl border border-omni-gray-300 px-4 py-2 text-sm shadow-sm focus:border-omni-orange focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-omni-gray-700">Method</label>
            <select
              value={method}
              onChange={(event) => setMethod(event.target.value as PaymentMethod)}
              className="w-full rounded-2xl border border-omni-gray-300 px-4 py-2 text-sm shadow-sm focus:border-omni-orange focus:outline-none"
            >
              <option value="cash">Cash</option>
              <option value="transfer">Transfer</option>
              <option value="giro">Giro</option>
            </select>
          </div>
        </div>

        {error && <p className="mt-3 text-sm text-red-600">{error}</p>}

        <div className="mt-6 flex justify-end gap-3">
          <button
            onClick={onClose}
            className="rounded-2xl border border-omni-gray-200 bg-white/90 px-4 py-2 text-sm font-medium text-omni-gray-700 transition-colors hover:bg-omni-gray-100"
            type="button"
          >
            Cancel
          </button>
          <button
            onClick={handleConfirm}
            disabled={remaining <= 0 || isSubmitting}
            className="rounded-md bg-omni-orange px-4 py-2 text-sm font-semibold text-white transition hover:bg-omni-orange-dark disabled:opacity-50 disabled:cursor-not-allowed"
            type="button"
          >
            {isSubmitting ? 'Processing...' : 'Confirm Payment'}
          </button>
        </div>
      </div>
    </div>
  );
};
