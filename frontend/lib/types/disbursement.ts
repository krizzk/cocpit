export type DisbursementStatus =
  | 'draft'
  | 'pending'
  | 'pending_approval'
  | 'approved'
  | 'processing'
  | 'processing_payment'
  | 'completed'

export type DisbursementType = 'reimburse' | 'cashbound'

export interface RequestLog {
  action: string
  actor_id: string
  actor_role: string
  timestamp: string
  note?: string
}

export interface DisbursementItem {
  id: string
  description: string
  quantity: number
  unitPrice: number
  amount: number
  attachment?: string
}

export interface DisbursementRequest {
  id: string
  title: string
  type: DisbursementType
  amount: number
  status: DisbursementStatus
  createdBy: string
  createdByName: string
  assigned_to: string
  created_at: string
  logs: RequestLog[]
  customer_id?: string
  activity?: string
  category?: string
  description?: string
  purpose?: string
  requested_date?: string
  notes?: string
  items?: DisbursementItem[]
  location?: string
}
