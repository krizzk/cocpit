'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import * as Icons from 'lucide-react'

interface NavigationItemProps {
  label: string
  href: string
  icon?: string
  isActive?: boolean
}

export function NavigationItem({ label, href, icon, isActive }: NavigationItemProps) {
  const pathname = usePathname()
  const active = isActive ?? (pathname === href || pathname.startsWith(href + '/'))

  const IconComponent = icon ? (Icons[icon as keyof typeof Icons] as any) : null

  return (
    <Link href={href}>
      <div
        className={`flex items-center gap-3 px-4 py-2.5 rounded-md text-sm transition-colors ${
          active
            ? 'bg-omni-orange text-white font-medium'
            : 'text-omni-gray-100 hover:bg-omni-navy-light'
        }`}
      >
        {IconComponent && <IconComponent className="w-4 h-4" />}
        <span>{label}</span>
      </div>
    </Link>
  )
}
