import React from 'react';
import { formatRupiah } from '@/lib/utils/currency';

interface PaymentRow {
  id: string;
  payment_date: string;
  amount: number;
  method?: string;
}

interface PaymentTableProps {
  payments: PaymentRow[];
  className?: string;
}

export const PaymentTable: React.FC<PaymentTableProps> = ({ payments, className = '' }) => {
  if (payments.length === 0) {
    return (
      <div className={`text-sm text-omni-gray-500 ${className}`}>
        Belum ada pembayaran tercatat.
      </div>
    );
  }

  return (
    <div className={`overflow-x-auto rounded-3xl border border-omni-gray-200 bg-white/95 shadow-[0_20px_50px_-30px_rgba(15,23,42,0.18)] ${className}`}>
      <table className="min-w-full divide-y divide-omni-gray-200">
        <thead className="bg-omni-gray-100">
          <tr>
            <th className="px-4 py-2 text-left text-xs font-semibold tracking-wide text-omni-gray-500 uppercase">
              Date
            </th>
            <th className="px-4 py-2 text-left text-xs font-semibold tracking-wide text-omni-gray-500 uppercase">
              Amount
            </th>
            <th className="px-4 py-2 text-left text-xs font-semibold tracking-wide text-omni-gray-500 uppercase">
              Method
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-omni-gray-100">
          {payments.map((payment) => (
            <tr key={payment.id} className="hover:bg-omni-gray-100">
              <td className="px-4 py-3 text-sm font-medium text-omni-gray-900">
                {new Date(payment.payment_date).toLocaleDateString()}
              </td>
              <td className="px-4 py-3 text-sm text-omni-gray-900">{formatRupiah(payment.amount)}</td>
              <td className="px-4 py-3 text-sm text-omni-gray-900 capitalize">{payment.method}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};
