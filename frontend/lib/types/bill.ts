export type BillStatus =
  | 'draft'
  | 'pending_approval'
  | 'approved'
  | 'unpaid'
  | 'partial'
  | 'paid';

export interface Bill {
  id: string;
  vendor_id: string;
  total_amount: number;
  paid_amount: number;
  status: BillStatus;
  dueDate: string;
  vendor_name?: string;
}

export interface BillItem {
  id: string;
  description: string;
  quantity: number;
  unitPrice: number;
  total: number;
}

export type PaymentTermType = 'immediate' | 'net';

export interface PaymentTermItem {
  id: string;
  label: string;
  percentage: number;
  due_type: PaymentTermType;
  due_days?: number;
}

export interface BillDetail extends Bill {
  items: BillItem[];
  tax: number;
  total: number;
  notes?: string;
  status_updated_at?: string;
  approved_by?: string;
  approved_at?: string;
  created_by?: string;
  payment_term?: PaymentTermItem;
}
