export type ContactRole = 'SALES' | 'IT' | 'PROCUREMENT' | 'FINANCE' | 'OTHER';

export type Contact = {
  id: string;
  name: string;
  role: ContactRole;
  email?: string;
  phone?: string;
};

export type TaxStatus = 'pkp' | 'non_pkp';

export type Customer = {
  id: string;
  // Company Info
  company_name: string;
  address?: string;
  // Finance Info
  npwp?: string;
  billing_address?: string;
  tax_status?: TaxStatus;
  // Contacts (PIC System)
  contacts: Contact[];
  // Metadata
  created_at: string;
};
