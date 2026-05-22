export type PaymentMethod = 'cash' | 'transfer' | 'giro';

export interface Payment {
  id: string;
  invoice_id: string;
  customer_id: string;
  amount: number;
  payment_date: string;
  method: PaymentMethod;
  created_at: string;
}
