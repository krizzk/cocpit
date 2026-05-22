/**
 * Usage Examples for the Navigation System
 */

// ============================================
// 1. Using Domain Store to Get/Set Domain
// ============================================

import { useDomainStore } from '@/lib/store/domain.store'

export function DomainSwitcherExample() {
  const currentDomain = useDomainStore((state) => state.currentDomain)
  const setCurrentDomain = useDomainStore((state) => state.setCurrentDomain)

  return (
    <div>
      <p>Current domain: {currentDomain}</p>
      <button onClick={() => setCurrentDomain('accounting')}>
        Switch to Accounting
      </button>
    </div>
  )
}

// ============================================
// 2. Using Navigation Constants
// ============================================

import { DOMAIN_NAVIGATION, GLOBAL_NAVIGATION } from '@/lib/constants/navigation'

export function NavigationExample() {
  // Get navigation for current domain
  const financeNav = DOMAIN_NAVIGATION['finance']

  // Render navigation items
  return (
    <nav>
      {financeNav.map((group) => (
        <div key={group.label}>
          <h3>{group.label}</h3>
          <ul>
            {group.items.map((item) => (
              <li key={item.href}>
                <a href={item.href}>{item.label}</a>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </nav>
  )
}

// ============================================
// 3. Creating Custom Domain Pages
// ============================================

// In app/(dashboard)/finance/new-page/page.tsx

export default function NewFinancePage() {
  // Page will automatically appear in Finance sidebar
  // when DOMAIN_NAVIGATION is updated with the route

  return (
    <div className="p-6">
      <h1>New Finance Feature</h1>
    </div>
  )
}

// Then add to DOMAIN_NAVIGATION finance array:
// {
//   label: 'New Feature',
//   href: '/finance/new-page',
//   icon: 'IconName'
// }

// ============================================
// 4. Adding New Domain
// ============================================

// Step 1: Update Domain type in lib/store/domain.store.ts
// export type Domain = 'finance' | 'accounting' | 'sales' | 'hr' | 'procurement' | 'newdomain'

// Step 2: Add domain structure to DOMAIN_NAVIGATION
// newdomain: [
//   {
//     label: 'New Domain Section',
//     items: [
//       { label: 'Feature 1', href: '/newdomain/feature1' },
//       { label: 'Feature 2', href: '/newdomain/feature2' },
//     ],
//   },
// ]

// Step 3: Add to DOMAINS array
// { key: 'newdomain' as Domain, label: 'New Domain', icon: 'IconName' }

// Step 4: Create app routes
// app/(dashboard)/newdomain/feature1/page.tsx
// app/(dashboard)/newdomain/feature2/page.tsx
