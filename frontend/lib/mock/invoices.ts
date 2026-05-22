import { Invoice } from '../types/invoice';

export const mockInvoices: Invoice[] = [
  {
      id: '1',
      number: 'INV-2024-001',
      client: 'ABC Corp',
      amount: 2500.00,
      status: 'paid',
      date: '2024-01-15',
      dueDate: '2024-02-15',
      total_amount: 0,
      paid_amount: 0
  },
  {
      id: '2',
      number: 'INV-2024-002',
      client: 'XYZ Ltd',
      amount: 1800.50,
      status: 'pending_approval',
      date: '2024-01-20',
      dueDate: '2024-02-20',
      total_amount: 0,
      paid_amount: 0
  },
  {
      id: '3',
      number: 'INV-2024-003',
      client: 'Tech Solutions Inc',
      amount: 3200.75,
      status: 'draft',
      date: '2024-01-25',
      dueDate: '2024-02-25',
      total_amount: 0,
      paid_amount: 0
  },
  {
      id: '4',
      number: 'INV-2024-004',
      client: 'Global Services',
      amount: 950.00,
      status: 'approved',
      date: '2024-01-28',
      dueDate: '2024-02-28',
      total_amount: 0,
      paid_amount: 0
  },
  {
      id: '5',
      number: 'INV-2024-005',
      client: 'Innovate LLC',
      amount: 4100.25,
      status: 'sent',
      date: '2024-02-01',
      dueDate: '2024-03-01',
      total_amount: 0,
      paid_amount: 0
  },
];