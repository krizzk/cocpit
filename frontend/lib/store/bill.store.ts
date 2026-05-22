import { create } from 'zustand';
import { Bill, BillDetail, BillStatus } from '@/lib/types/bill';

const initialBills: Bill[] = [
  {
    id: 'bill-001',
    vendor_id: 'vendor_1',
    total_amount: 15000000,
    paid_amount: 0,
    status: 'approved',
    dueDate: '2026-04-15',
    vendor_name: 'Omega Supplies',
  },
  {
    id: 'bill-002',
    vendor_id: 'vendor_2',
    total_amount: 8200000,
    paid_amount: 2000000,
    status: 'partial',
    dueDate: '2026-04-30',
    vendor_name: 'Sigma Engineering',
  },
  {
    id: 'bill-003',
    vendor_id: 'vendor_3',
    total_amount: 4700000,
    paid_amount: 0,
    status: 'draft',
    dueDate: '2026-05-10',
    vendor_name: 'Atlas Technologies',
  },
];

const detailMap: Record<string, BillDetail> = {
  'bill-001': {
    id: 'bill-001',
    vendor_id: 'vendor_1',
    total_amount: 15000000,
    paid_amount: 0,
    status: 'approved',
    dueDate: '2026-04-15',
    vendor_name: 'Omega Supplies',
    items: [
      { id: '1', description: 'Hardware Delivery', quantity: 5, unitPrice: 2000000, total: 10000000 },
      { id: '2', description: 'Installation Services', quantity: 1, unitPrice: 5000000, total: 5000000 },
    ],
    tax: 750000,
    total: 15750000,
    payment_term: {
      id: 'term-001',
      label: '30% Advance',
      percentage: 30,
      due_type: 'immediate',
    },
    notes: 'Urgent hardware replacement',
    approved_by: 'Finance Team',
    approved_at: '2026-03-10T09:30:00.000Z',
    created_by: 'Procurement Team',
  },
  'bill-002': {
    id: 'bill-002',
    vendor_id: 'vendor_2',
    total_amount: 8200000,
    paid_amount: 2000000,
    status: 'partial',
    dueDate: '2026-04-30',
    vendor_name: 'Sigma Engineering',
    items: [
      { id: '1', description: 'Consulting Hours', quantity: 40, unitPrice: 150000, total: 6000000 },
      { id: '2', description: 'Support Retainer', quantity: 1, unitPrice: 2200000, total: 2200000 },
    ],
    tax: 410000,
    total: 8610000,
    payment_term: {
      id: 'term-002',
      label: 'Credit 14 days',
      percentage: 100,
      due_type: 'net',
      due_days: 14,
    },
    approved_by: 'Finance Team',
    approved_at: '2026-03-05T10:00:00.000Z',
    created_by: 'Procurement Team',
  },
  'bill-003': {
    id: 'bill-003',
    vendor_id: 'vendor_3',
    total_amount: 4700000,
    paid_amount: 0,
    status: 'draft',
    dueDate: '2026-05-10',
    vendor_name: 'Atlas Technologies',
    items: [
      { id: '1', description: 'Licensing Fee', quantity: 1, unitPrice: 3200000, total: 3200000 },
      { id: '2', description: 'Customization', quantity: 1, unitPrice: 1500000, total: 1500000 },
    ],
    tax: 235000,
    total: 4935000,
    payment_term: {
      id: 'term-003',
      label: 'Immediate',
      percentage: 0,
      due_type: 'immediate',
    },
    created_by: 'Atlas Procurement',
  },
};

type ApprovalMetadata = {
  approvedBy?: string;
  approvedAt?: string;
};

interface BillStore {
  bills: Bill[];
  billDetails: Record<string, BillDetail>;
  addBill: (bill: Omit<BillDetail, 'id'>) => void;
  recordPayment: (billId: string, amount: number) => void;
  setBillStatus: (billId: string, status: BillStatus, metadata?: ApprovalMetadata) => void;
  submitForApproval: (billId: string) => void;
  approveBill: (billId: string, metadata?: ApprovalMetadata) => void;
  rejectBill: (billId: string) => void;
  getBillById: (id: string) => BillDetail | undefined;
}

export const useBillStore = create<BillStore>((set, get) => ({
  bills: initialBills,
  billDetails: detailMap,

  addBill: (billData) => {
    const id = `bill-${String(Date.now())}`;
    const initialBill: Bill = {
      id,
      vendor_id: billData.vendor_id,
      total_amount: billData.total_amount,
      paid_amount: billData.paid_amount,
      status: billData.status,
      dueDate: billData.dueDate,
      vendor_name: billData.vendor_name,
    };
    const newDetail: BillDetail = {
      id,
      ...billData,
    };
    set((state) => ({
      bills: [...state.bills, initialBill],
      billDetails: { ...state.billDetails, [id]: newDetail },
    }));
  },

  recordPayment: (billId, amount) => {
    set((state) => {
      const target = state.billDetails[billId];
      if (!target) return state;

      const totalValue = target.total_amount;
      const paidSoFar = Math.min(target.paid_amount, totalValue);
      const nextPaid = Math.min(paidSoFar + amount, totalValue);
      const nextStatus: BillStatus =
        nextPaid >= totalValue ? 'paid' : nextPaid === 0 ? 'unpaid' : 'partial';

      const updatedBill: BillDetail = {
        ...target,
        paid_amount: nextPaid,
        status: nextStatus,
        status_updated_at: new Date().toISOString(),
      };

      const updatedBills = state.bills.map((bill) =>
        bill.id === billId ? { ...bill, paid_amount: nextPaid, status: nextStatus } : bill
      );

      return {
        bills: updatedBills,
        billDetails: { ...state.billDetails, [billId]: updatedBill },
      };
    });
  },

  setBillStatus: (billId, status, metadata = {}) => {
    set((state) => {
      const timestamp = new Date().toISOString();
      const updatedBills = state.bills.map((bill) =>
        bill.id === billId ? { ...bill, status } : bill
      );
      const updatedDetails = { ...state.billDetails };
      if (updatedDetails[billId]) {
        const existing = updatedDetails[billId];
        updatedDetails[billId] = {
          ...updatedDetails[billId],
          status,
          status_updated_at: timestamp,
          approved_by:
            metadata?.approvedBy ??
            (status === 'draft' ? undefined : updatedDetails[billId].approved_by),
          approved_at:
            metadata?.approvedAt ??
            (status === 'draft' ? undefined : updatedDetails[billId].approved_at),
        };
      }
      return {
        bills: updatedBills,
        billDetails: updatedDetails,
      };
    });
  },

  submitForApproval: (billId) => {
    get().setBillStatus(billId, 'pending_approval');
  },

  approveBill: (billId, metadata) => {
    get().setBillStatus(billId, 'unpaid', metadata);
  },

  rejectBill: (billId) => {
    get().setBillStatus(billId, 'draft');
  },

  getBillById: (id) => {
    return get().billDetails[id];
  },
}));
