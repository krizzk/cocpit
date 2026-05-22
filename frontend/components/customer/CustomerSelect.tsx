'use client';

import { useMemo, useState } from 'react';
import { Customer } from '@/lib/types/customer';
import { X } from 'lucide-react';

interface CustomerSelectProps {
  value?: string;
  customers: Customer[];
  onChange: (customer: Customer | null) => void;
  onCreate?: (customer: Customer) => void;
}

export const CustomerSelect: React.FC<CustomerSelectProps> = ({ value, customers, onChange, onCreate }) => {
  const [query, setQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);

  const selectedCustomer = customers.find((c) => c.id === value);

  const filtered = useMemo(() => {
    if (!query) return customers;
    return customers.filter((c) =>
      c.company_name.toLowerCase().includes(query.toLowerCase()) || 
      c.npwp?.toLowerCase().includes(query.toLowerCase())
    );
  }, [query, customers]);

  const handleSelect = (customer: Customer) => {
    onChange(customer);
    setIsOpen(false);
  };

  const handleClear = () => {
    onChange(null);
    setQuery('');
  };

  const canCreate = query.trim().length > 0 && !customers.some((c) => c.company_name.toLowerCase() === query.trim().toLowerCase());

  const createCustomer = () => {
    const newCustomer: Customer = {
      id: `cust_${Date.now()}`,
      company_name: query.trim(),
      contacts: [],
      created_at: new Date().toISOString().split('T')[0],
    };
    onCreate?.(newCustomer);
    onChange(newCustomer);
    setQuery('');
    setIsOpen(false);
  };

  return (
    <div className="relative">
      <div className="flex items-center gap-2">
        <input
          type="text"
          value={selectedCustomer ? selectedCustomer.company_name : query}
          onChange={(e) => {
            setQuery(e.target.value);
            setIsOpen(true);
            if (selectedCustomer) onChange(null);
          }}
          onFocus={() => setIsOpen(true)}
          placeholder="Search customer..."
          className="w-full px-3 py-2 border border-omni-gray-300 rounded-2xl bg-white/95 focus:outline-none focus:ring-2 focus:ring-omni-orange"
          readOnly={!!selectedCustomer && query === ''}
        />
        {selectedCustomer && (
          <button
            onClick={handleClear}
            className="p-1 rounded-full bg-omni-gray-100 hover:bg-omni-gray-200"
            aria-label="Clear customer"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {isOpen && (
        <div className="absolute z-10 mt-1 w-full rounded-3xl border border-omni-gray-200 bg-white/95 shadow-[0_24px_60px_-24px_rgba(15,23,42,0.24)] max-h-60 overflow-y-auto">
          {filtered.length === 0 ? (
            <div className="p-3 text-sm text-omni-gray-500">No customer found</div>
          ) : (
            filtered.map((customer) => (
              <button
                key={customer.id}
                onClick={() => handleSelect(customer)}
                className={`w-full text-left px-3 py-2 text-sm ${
                  value === customer.id ? 'bg-omni-orange/20' : 'hover:bg-omni-gray-100'
                }`}
              >
                <div className="font-medium">{customer.company_name}</div>
                <div className="text-xs text-omni-gray-500">{customer.npwp || customer.address || 'No details'}</div>
              </button>
            ))
          )}
          <div className="border-t border-omni-gray-200 bg-omni-gray-100 p-2 rounded-b-3xl">
            <button
              disabled={!canCreate}
              onClick={createCustomer}
              className={`w-full text-left px-2 py-2 text-sm rounded-2xl ${
                canCreate
                  ? 'bg-omni-orange text-white hover:bg-omni-orange-dark'
                  : 'bg-omni-gray-100 text-omni-gray-500 cursor-not-allowed'
              }`}
            >
              + Create New Customer
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
