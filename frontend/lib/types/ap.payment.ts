export type APPaymentMethod = 'cash' | 'transfer' | 'giro';

export interface APPayment {
  id: string;
  bill_id: string;
  vendor_id: string;
  amount: number;
  payment_date: string;
  method?: APPaymentMethod;
  created_at?: string;
}
