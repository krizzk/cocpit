import { create } from 'zustand';
import { Vendor } from '@/lib/types/vendor';
import { mockVendors } from '@/lib/mock/vendors';

interface VendorStore {
  vendors: Vendor[];
  addVendor: (vendor: Omit<Vendor, 'id' | 'created_at'>) => Vendor;
  getVendorById: (id: string) => Vendor | undefined;
  updateVendor: (id: string, payload: Partial<Omit<Vendor, 'id' | 'created_at'>>) => void;
}

export const useVendorStore = create<VendorStore>((set, get) => ({
  vendors: mockVendors,

  addVendor: (vendor) => {
    const newVendor: Vendor = {
      ...vendor,
      id: `vendor_${Date.now()}`,
      created_at: new Date().toISOString().split('T')[0],
    };
    set((state) => ({
      vendors: [...state.vendors, newVendor],
    }));
    return newVendor;
  },

  getVendorById: (id) => {
    return get().vendors.find((vendor) => vendor.id === id);
  },

  updateVendor: (id, payload) => {
    set((state) => ({
      vendors: state.vendors.map((vendor) =>
        vendor.id === id ? { ...vendor, ...payload } : vendor
      ),
    }));
  },
}));
