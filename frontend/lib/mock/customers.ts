import { Customer } from '../types/customer';

export const mockCustomers: Customer[] = [
  {
    id: 'cust_1',
    company_name: 'ABC Corporation',
    address: 'Jl. Gatot Subroto No. 123, Jakarta Selatan',
    npwp: '01.234.567.8-999.000',
    billing_address: 'Jl. Gatot Subroto No. 123, Jakarta Selatan',
    tax_status: 'pkp',
    contacts: [
      {
        id: 'c1_1',
        name: 'Budi Santoso',
        role: 'IT',
        email: 'budi@abc.com',
        phone: '+62812345678',
      },
      {
        id: 'c1_2',
        name: 'Sari Wijaya',
        role: 'FINANCE',
        email: 'sari@abc.com',
        phone: '+62812345679',
      },
      {
        id: 'c1_3',
        name: 'Andi Pratama',
        role: 'PROCUREMENT',
        email: 'andi@abc.com',
      },
    ],
    created_at: '2026-01-15',
  },
  {
    id: 'cust_2',
    company_name: 'XYZ Limited',
    address: 'Jl. Sudirman No. 456, Bandung',
    npwp: '02.345.678.9-000.111',
    billing_address: 'Jl. Sudirman No. 456, Bandung',
    tax_status: 'pkp',
    contacts: [
      {
        id: 'c2_1',
        name: 'Dina Kusuma',
        role: 'PROCUREMENT',
        email: 'dina@xyz.com',
        phone: '+62812345680',
      },
      {
        id: 'c2_2',
        name: 'Rudi Setiawan',
        role: 'FINANCE',
        email: 'rudi@xyz.com',
      },
    ],
    created_at: '2026-02-10',
  },
  {
    id: 'cust_3',
    company_name: 'Global Services Indonesia',
    address: 'Jl. M.H. Thamrin No. 789, Jakarta Pusat',
    npwp: '03.456.789.0-111.222',
    billing_address: 'Jl. M.H. Thamrin No. 789, Jakarta Pusat',
    tax_status: 'non_pkp',
    contacts: [
      {
        id: 'c3_1',
        name: 'Maya Puspita',
        role: 'OTHER',
        email: 'maya@global.com',
        phone: '+62812345681',
      },
    ],
    created_at: '2026-03-01',
  },
];
