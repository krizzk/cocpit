import { Vendor } from '@/lib/types/vendor';

export const mockVendors: Vendor[] = [
  {
    id: 'vendor_1',
    company_name: 'Omega Supplies',
    address: 'Jl. Merdeka No. 1, Jakarta',
    npwp: '04.567.890.1-234.000',
    billing_address: 'Jl. Merdeka No. 1, Jakarta',
    tax_status: 'pkp',
    contacts: [
      { id: 'v1_1', name: 'Ayu Wijaya', role: 'PROCUREMENT', email: 'ayu@omega.co.id' },
      { id: 'v1_2', name: 'Rama Putra', role: 'FINANCE', email: 'rama@omega.co.id' },
    ],
    created_at: '2025-11-10',
  },
  {
    id: 'vendor_2',
    company_name: 'Sigma Engineering',
    address: 'Jl. Pangeran Antasari No. 45, Jakarta Selatan',
    npwp: '05.678.901.2-345.000',
    billing_address: 'Jl. Pangeran Antasari No. 45, Jakarta Selatan',
    tax_status: 'pkp',
    contacts: [
      { id: 'v2_1', name: 'Dina Farah', role: 'PROCUREMENT', email: 'dina@sigma.id' },
    ],
    created_at: '2026-01-12',
  },
  {
    id: 'vendor_3',
    company_name: 'Atlas Technologies',
    address: 'Jl. Gatot Subroto Kav. 88, Jakarta Selatan',
    npwp: '06.789.012.3-456.000',
    billing_address: 'Jl. Gatot Subroto Kav. 88, Jakarta Selatan',
    tax_status: 'non_pkp',
    contacts: [
      { id: 'v3_1', name: 'Fajar Nugroho', role: 'IT', email: 'fajar@atlastech.com' },
    ],
    created_at: '2026-02-20',
  },
];
