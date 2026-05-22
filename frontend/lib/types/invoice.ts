export type InvoiceStatus =
  | 'draft'
  | 'pending_approval'
  | 'approved'
  | 'rejected'
  | 'sent'
  | 'partial'
  | 'paid'
  | 'unpaid'
  | 'reimbursed';

export interface Invoice {
  id: string;
  number: string;
  client: string;
  amount: number;
  total_amount: number;
  paid_amount: number;
  status: InvoiceStatus;
  date: string;
  dueDate: string;
  customer_id?: string;
  customer_name?: string;
}

export interface InvoiceItem {
  id: string;
  description: string;
  quantity: number;
  unitPrice: number;
  total: number;
}

export interface InvoiceDetail extends Invoice {
  items: InvoiceItem[];
  tax: number;
  total: number;
  notes?: string;
}
