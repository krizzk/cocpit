'use client'

import { useMemo } from 'react'
import { useDomainStore } from '@/lib/store/domain.store'
import { GLOBAL_NAVIGATION, SYSTEM_NAVIGATION, DOMAIN_NAVIGATION } from '@/lib/constants/navigation'
import { NavigationItem } from '@/components/navigation/NavigationItem'
import { NavigationGroup } from '@/components/navigation/NavigationGroup'
import { CURRENT_USER, canViewAllRequests, canViewMyRequests } from '@/lib/config/user'

interface SidebarProps {
  open?: boolean
  onClose?: () => void
}

export function Sidebar({ open = true, onClose }: SidebarProps) {
  const { currentDomain } = useDomainStore()

  const domainNavigation = useMemo(() => {
    const baseNavigation = DOMAIN_NAVIGATION[currentDomain] ?? []
    if (currentDomain !== 'finance') return baseNavigation

    const disbursementGroup = baseNavigation.find((group) => group.label === 'Disbursement')
    if (!disbursementGroup) return baseNavigation

    const items = [
      ...(canViewMyRequests(CURRENT_USER.role)
        ? [{ label: 'My Requests', href: '/finance/disbursement/my-requests', icon: 'FileText' }]
        : []),
      ...(canViewAllRequests(CURRENT_USER.role)
        ? [{ label: 'All Requests', href: '/finance/disbursement/all-requests', icon: 'ListChecks' }]
        : []),
    ]

    const mapped = baseNavigation.map((group) =>
      group.label === 'Disbursement'
        ? { ...group, items }
        : group
    )

    return mapped.filter((group) => group.label !== 'Disbursement' || items.length > 0)
  }, [currentDomain])

  return (
    <aside
      className={`bg-omni-navy text-white w-64 h-screen overflow-y-auto flex flex-col fixed lg:relative z-30 transform transition-transform lg:translate-x-0 ${
        open ? 'translate-x-0' : '-translate-x-full'
      }`}
    >
      {/* Header */}
      <div className="p-6 border-b border-omni-navy-light">
        <div className="text-xl font-bold tracking-tight">OMNITEK COCKPIT</div>
        <div className="text-xs text-omni-gray-400 mt-1">Finance Domain</div>
      </div>

      {/* Navigation */}
      <div className="flex-1 overflow-y-auto px-3 py-6 space-y-2">
        {/* Global Navigation */}
        <nav className="space-y-1 mb-6">
          {GLOBAL_NAVIGATION.map((item) => (
            <NavigationItem
              key={item.href}
              label={item.label}
              href={item.href}
              icon={item.icon}
            />
          ))}
        </nav>

        {/* Domain Navigation */}
        <div>
          <div className="px-4 py-2 text-xs font-semibold text-omni-gray-400 uppercase tracking-wider">
            {currentDomain}
          </div>
          <nav className="space-y-1 mb-6">
            {domainNavigation.map((group) => (
              <NavigationGroup key={group.label} group={group} />
            ))}
          </nav>
        </div>

        {/* System Navigation */}
        <div>
          <div className="px-4 py-2 text-xs font-semibold text-omni-gray-400 uppercase tracking-wider">
            System
          </div>
          <nav className="space-y-1">
            {SYSTEM_NAVIGATION.map((item) => (
              <NavigationItem
                key={item.href}
                label={item.label}
                href={item.href}
                icon={item.icon}
              />
            ))}
          </nav>
        </div>
      </div>

    </aside>
  )
}
