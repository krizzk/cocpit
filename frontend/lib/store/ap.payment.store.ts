import { create } from 'zustand';
import { APPayment } from '@/lib/types/ap.payment';

const initialPayments: APPayment[] = [
  {
    id: 'appay-001',
    bill_id: 'bill-002',
    vendor_id: 'vendor_2',
    payment_date: '2026-03-25',
    amount: 2000000,
    method: 'transfer',
  },
];

interface APPaymentStore {
  payments: APPayment[];
  addPayment: (payment: APPayment) => void;
  getPaymentsByBill: (bill_id: string) => APPayment[];
  getAllPayments: () => APPayment[];
}

export const useAPPaymentStore = create<APPaymentStore>((set, get) => ({
  payments: initialPayments,

  addPayment: (payment) => {
    set((state) => ({
      payments: [...state.payments, payment],
    }));
  },

  getPaymentsByBill: (bill_id) => {
    return get().payments.filter((payment) => payment.bill_id === bill_id);
  },

  getAllPayments: () => {
    return get().payments;
  },
}));
