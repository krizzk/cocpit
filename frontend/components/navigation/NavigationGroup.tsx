'use client'

import { NavGroup } from '@/lib/constants/navigation'
import { NavigationItem } from './NavigationItem'

interface NavigationGroupProps {
  group: NavGroup
  defaultOpen?: boolean
}

export function NavigationGroup({ group, defaultOpen = true }: NavigationGroupProps) {
  return (
    <div className="mb-6">
      <div className="px-4 py-2 text-xs font-semibold text-omni-gray-500 uppercase tracking-wider">
        {group.label}
      </div>
      <nav className="space-y-1">
        {group.items.map((item) => (
          <NavigationItem
            key={item.href}
            label={item.label}
            href={item.href}
            icon={item.icon}
          />
        ))}
      </nav>
    </div>
  )
}
