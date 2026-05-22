import { create } from 'zustand';
import { Payment } from '@/lib/types/payment';

const initialPayments: Payment[] = [
  {
    id: 'pay-001',
    invoice_id: '1',
    customer_id: 'cust_1',
    payment_date: '2024-01-05',
    amount: 1500,
    method: 'transfer',
    created_at: '2024-01-05T10:00:00Z',
  },
  {
    id: 'pay-002',
    invoice_id: '1',
    customer_id: 'cust_1',
    payment_date: '2024-01-15',
    amount: 1125,
    method: 'cash',
    created_at: '2024-01-15T15:30:00Z',
  },
];

interface PaymentStore {
  payments: Payment[];
  addPayment: (payment: Payment) => void;
  getPaymentsByInvoice: (invoice_id: string) => Payment[];
  getPaymentsByCustomer: (customer_id: string) => Payment[];
  getAllPayments: () => Payment[];
}

export const usePaymentStore = create<PaymentStore>((set, get) => ({
  payments: initialPayments,
  
  addPayment: (payment: Payment) => {
    set((state) => ({
      payments: [...state.payments, payment],
    }));
  },

  getPaymentsByInvoice: (invoice_id: string) => {
    return get().payments.filter((p) => p.invoice_id === invoice_id);
  },

  getPaymentsByCustomer: (customer_id: string) => {
    return get().payments.filter((p) => p.customer_id === customer_id);
  },

  getAllPayments: () => {
    return get().payments;
  },
}));
