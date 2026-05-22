import { create } from 'zustand'

export type Domain = 'finance' | 'accounting' | 'sales' | 'hr' | 'procurement'

interface DomainStore {
  currentDomain: Domain
  setCurrentDomain: (domain: Domain) => void
  initializeFromStorage: () => void
}

// Helper to safely access localStorage
const getInitialDomain = (): Domain => {
  if (typeof window === 'undefined') return 'finance'
  try {
    const stored = localStorage.getItem('domain-store')
    if (stored) {
      const parsed = JSON.parse(stored)
      return parsed.state?.currentDomain || 'finance'
    }
  } catch (e) {
    console.error('Failed to read domain from localStorage', e)
  }
  return 'finance'
}

export const useDomainStore = create<DomainStore>((set) => ({
  currentDomain: 'finance',
  
  setCurrentDomain: (domain: Domain) => {
    set({ currentDomain: domain })
    // Persist to localStorage
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem(
          'domain-store',
          JSON.stringify({
            state: { currentDomain: domain },
          })
        )
      } catch (e) {
        console.error('Failed to save domain to localStorage', e)
      }
    }
  },
  
  initializeFromStorage: () => {
    const domain = getInitialDomain()
    set({ currentDomain: domain })
  },
}))
