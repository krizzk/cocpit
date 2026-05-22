import { create } from 'zustand';
import { Invoice, InvoiceDetail, InvoiceStatus } from '../types/invoice';

interface InvoiceStore {
  invoices: Invoice[];
  invoiceDetails: Record<string, InvoiceDetail>;

  // Actions
  addInvoice: (invoice: Omit<InvoiceDetail, 'id'>) => void;
  updateInvoiceStatus: (id: string, status: InvoiceStatus) => void;
  recordPayment: (invoiceId: string, amount: number) => void;
  getInvoiceById: (id: string) => InvoiceDetail | undefined;
}

export const useInvoiceStore = create<InvoiceStore>((set, get) => ({
  invoices: [
    {
      id: '1',
      number: 'INV-2024-001',
      client: 'ABC Corp',
      amount: 2500.0,
      total_amount: 2625,
      paid_amount: 2625,
      status: 'paid',
      date: '2024-01-15',
      dueDate: '2024-02-15',
      customer_id: 'cust_1',
    },
    {
      id: '2',
      number: 'INV-2024-002',
      client: 'XYZ Ltd',
      amount: 1800.5,
      total_amount: 1890.53,
      paid_amount: 0,
      status: 'pending_approval',
      date: '2024-01-20',
      dueDate: '2024-02-20',
      customer_id: 'cust_2',
    },
    {
      id: '3',
      number: 'INV-2024-003',
      client: 'Tech Solutions Inc',
      amount: 3200.75,
      total_amount: 3360.79,
      paid_amount: 0,
      status: 'draft',
      date: '2024-01-25',
      dueDate: '2024-02-25',
      customer_id: 'cust_2',
    },
    {
      id: '4',
      number: 'INV-2024-004',
      client: 'Global Services',
      amount: 950.0,
      total_amount: 997.5,
      paid_amount: 0,
      status: 'approved',
      date: '2024-01-28',
      dueDate: '2024-02-28',
      customer_id: 'cust_3',
    },
    {
      id: '5',
      number: 'INV-2024-005',
      client: 'Innovate LLC',
      amount: 4100.25,
      total_amount: 4305.26,
      paid_amount: 0,
      status: 'sent',
      date: '2024-02-01',
      dueDate: '2024-03-01',
      customer_id: 'cust_1',
    },
  ],

  invoiceDetails: {
    '1': {
      id: '1',
      number: 'INV-2024-001',
      client: 'ABC Corp',
      amount: 2500.0,
      total_amount: 2625,
      paid_amount: 2625,
      status: 'paid',
      date: '2024-01-15',
      dueDate: '2024-02-15',
      customer_id: 'cust_1',
      items: [
        { id: '1', description: 'Consulting Services', quantity: 20, unitPrice: 100, total: 2000 },
        { id: '2', description: 'Travel Expenses', quantity: 1, unitPrice: 500, total: 500 },
      ],
      tax: 125,
      total: 2625,
      notes: 'Payment received on time',
    },
    '2': {
      id: '2',
      number: 'INV-2024-002',
      client: 'XYZ Ltd',
      amount: 1800.5,
      total_amount: 1890.53,
      paid_amount: 0,
      status: 'pending_approval',
      date: '2024-01-20',
      dueDate: '2024-02-20',
      customer_id: 'cust_2',
      items: [
        { id: '1', description: 'Software License', quantity: 5, unitPrice: 300, total: 1500 },
        { id: '2', description: 'Support Services', quantity: 10, unitPrice: 30.05, total: 300.5 },
      ],
      tax: 90.03,
      total: 1890.53,
    },
    '3': {
      id: '3',
      number: 'INV-2024-003',
      client: 'Tech Solutions Inc',
      amount: 3200.75,
      total_amount: 3360.79,
      paid_amount: 0,
      status: 'draft',
      date: '2024-01-25',
      dueDate: '2024-02-25',
      customer_id: 'cust_2',
      items: [
        { id: '1', description: 'Development Work', quantity: 40, unitPrice: 80, total: 3200 },
        { id: '2', description: 'Documentation', quantity: 1, unitPrice: 0.75, total: 0.75 },
      ],
      tax: 160.04,
      total: 3360.79,
    },
    '4': {
      id: '4',
      number: 'INV-2024-004',
      client: 'Global Services',
      amount: 950.0,
      total_amount: 997.5,
      paid_amount: 0,
      status: 'approved',
      date: '2024-01-28',
      dueDate: '2024-02-28',
      customer_id: 'cust_3',
      items: [
        { id: '1', description: 'Maintenance Services', quantity: 1, unitPrice: 950, total: 950 },
      ],
      tax: 47.5,
      total: 997.5,
    },
    '5': {
      id: '5',
      number: 'INV-2024-005',
      client: 'Innovate LLC',
      amount: 4100.25,
      total_amount: 4305.26,
      paid_amount: 0,
      status: 'sent',
      date: '2024-02-01',
      dueDate: '2024-03-01',
      customer_id: 'cust_1',
      items: [
        { id: '1', description: 'Project Implementation', quantity: 25, unitPrice: 150, total: 3750 },
        { id: '2', description: 'Training', quantity: 5, unitPrice: 70.05, total: 350.25 },
      ],
      tax: 205.01,
      total: 4305.26,
    },
  },

  addInvoice: (invoiceData) => {
    const id = String(Date.now());
    const totalAmount = invoiceData.total ?? invoiceData.amount ?? 0;
    const invoice: Invoice = {
      id,
      number: `INV-2024-${String(get().invoices.length + 1).padStart(3, '0')}`,
      client: invoiceData.client,
      amount: totalAmount,
      total_amount: totalAmount,
      paid_amount: invoiceData.paid_amount ?? 0,
      customer_id: invoiceData.customer_id,
      status: 'draft',
      date: new Date().toISOString().split('T')[0],
      dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 30 days from now
    };

    const invoiceDetail: InvoiceDetail = {
      ...invoice,
      ...invoiceData,
      total_amount: totalAmount,
      paid_amount: invoiceData.paid_amount ?? 0,
    };

    set((state) => ({
      invoices: [...state.invoices, invoice],
      invoiceDetails: { ...state.invoiceDetails, [id]: invoiceDetail },
    }));
  },

  updateInvoiceStatus: (id, status) => {
    set((state) => {
      const updatedInvoices = state.invoices.map((inv) =>
        inv.id === id ? { ...inv, status } : inv
      );

      const updatedDetails = { ...state.invoiceDetails };
      if (updatedDetails[id]) {
        updatedDetails[id] = { ...updatedDetails[id], status };
      }

      return {
        invoices: updatedInvoices,
        invoiceDetails: updatedDetails,
      };
    });
  },

  recordPayment: (invoiceId, amount) => {
    set((state) => {
      const target = state.invoiceDetails[invoiceId];
      if (!target) return state;

      const total = target.total_amount ?? target.total ?? target.amount ?? 0;
      const currentPaid = target.paid_amount ?? 0;
      const nextPaid = Math.min(currentPaid + amount, total);
      const nextStatus: InvoiceStatus = nextPaid >= total ? 'paid' : 'partial';

      const updatedDetails = {
        ...state.invoiceDetails,
        [invoiceId]: {
          ...target,
          paid_amount: nextPaid,
          status: nextStatus,
        },
      };

      const updatedInvoices = state.invoices.map((inv) =>
        inv.id === invoiceId
          ? { ...inv, paid_amount: nextPaid, status: nextStatus }
          : inv
      );

      return {
        invoices: updatedInvoices,
        invoiceDetails: updatedDetails,
      };
    });
  },

  getInvoiceById: (id) => {
    return get().invoiceDetails[id];
  },
}));
