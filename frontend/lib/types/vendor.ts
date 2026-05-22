import { Contact } from '@/lib/types/customer';

export type TaxStatus = 'pkp' | 'non_pkp';

export interface Vendor {
  id: string;
  company_name: string;
  address?: string;
  npwp?: string;
  billing_address?: string;
  tax_status?: TaxStatus;
  contacts: Contact[];
  created_at: string;
}
