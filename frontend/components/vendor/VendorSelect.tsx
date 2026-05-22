'use client';

import { useMemo, useState } from 'react';
import { Vendor } from '@/lib/types/vendor';
import { X } from 'lucide-react';

interface VendorSelectProps {
  value?: string;
  vendors: Vendor[];
  onChange: (vendor: Vendor | null) => void;
  onCreate?: () => void;
}

export const VendorSelect: React.FC<VendorSelectProps> = ({ value, vendors, onChange, onCreate }) => {
  const [query, setQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);

  const selectedVendor = vendors.find((vendor) => vendor.id === value);

  const filtered = useMemo(() => {
    if (!query) return vendors;
    return vendors.filter((vendor) =>
      vendor.company_name.toLowerCase().includes(query.toLowerCase())
    );
  }, [query, vendors]);

  const handleSelect = (vendor: Vendor) => {
    onChange(vendor);
    setIsOpen(false);
    setQuery('');
  };

  const handleClear = () => {
    onChange(null);
    setQuery('');
  };

  return (
    <div className="relative">
      <div className="flex items-center gap-2">
        <input
          type="text"
          value={selectedVendor ? selectedVendor.company_name : query}
          onChange={(e) => {
            setQuery(e.target.value);
            setIsOpen(true);
            if (selectedVendor) onChange(null);
          }}
          onFocus={() => setIsOpen(true)}
          placeholder="Select vendor..."
          className="w-full px-3 py-2 border border-omni-gray-300 rounded-2xl bg-white/95 focus:outline-none focus:ring-2 focus:ring-omni-orange"
          readOnly={!!selectedVendor && query === ''}
        />
        {selectedVendor && (
          <button
            onClick={handleClear}
            className="p-1 rounded-full bg-omni-gray-100 hover:bg-omni-gray-200"
            aria-label="Clear vendor"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {isOpen && (
        <div className="absolute z-10 mt-1 w-full rounded-3xl border border-omni-gray-200 bg-white/95 shadow-[0_24px_60px_-24px_rgba(15,23,42,0.24)]">
          <div className="max-h-56 overflow-y-auto">
            {filtered.length === 0 ? (
              <div className="p-3 text-sm text-omni-gray-500">No vendor found</div>
            ) : (
              filtered.map((vendor) => (
                <button
                  type="button"
                  key={vendor.id}
                  onClick={() => handleSelect(vendor)}
                  className={`w-full text-left px-3 py-2 text-sm ${
                    value === vendor.id ? 'bg-omni-orange/20' : 'hover:bg-omni-gray-100'
                  }`}
                >
                  <div className="font-medium">{vendor.company_name}</div>
                  <div className="text-xs text-omni-gray-500">{vendor.address || 'No address'}</div>
                </button>
              ))
            )}
          </div>
          {typeof onCreate === 'function' && (
            <div className="border-t border-omni-gray-200 bg-omni-gray-100 p-2 rounded-b-3xl">
              <button
                type="button"
                onClick={() => {
                  setIsOpen(false);
                  onCreate();
                }}
                className="w-full text-left px-2 py-2 text-sm rounded-2xl bg-omni-orange text-white hover:bg-omni-orange-dark"
              >
                + Create New Vendor
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
