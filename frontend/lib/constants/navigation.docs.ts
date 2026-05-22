/**
 * Navigation Constants and Types
 * 
 * This file defines:
 * - Domain types and configurations
 * - Navigation structure for each domain
 * - Global and system navigation items
 * 
 * Used by:
 * - Sidebar component
 * - App Launcher component
 * - Navigation Item/Group components
 */

import { Domain } from '@/lib/store/domain.store'

export interface NavGroup {
  label: string
  items: NavItem[]
}

export interface NavItem {
  label: string
  href: string
  icon?: string
  active?: boolean
}

export const GLOBAL_NAVIGATION: NavItem[] = [
  {
    label: 'Dashboard',
    href: '/dashboard',
    icon: 'LayoutDashboard',
  },
  {
    label: 'Work Management',
    href: '/work-management',
    icon: 'CheckSquare',
  },
]

export const SYSTEM_NAVIGATION: NavItem[] = [
  {
    label: 'Users',
    href: '/system/users',
    icon: 'Users',
  },
  {
    label: 'Roles',
    href: '/system/roles',
    icon: 'Shield',
  },
  {
    label: 'Audit Logs',
    href: '/system/audit',
    icon: 'ClipboardList',
  },
]

/**
 * Domain-specific navigation structures
 * 
 * Each domain has its own navigation menu that appears
 * in the sidebar when that domain is selected
 */
export const DOMAIN_NAVIGATION: Record<Domain, NavGroup[]> = {
  finance: [
    {
      label: 'Cash Management',
      items: [
        { label: 'Accounts', href: '/finance/cash/accounts', icon: 'Wallet' },
        { label: 'Transactions', href: '/finance/cash/transactions', icon: 'ArrowRightLeft' },
        { label: 'Transfers', href: '/finance/cash/transfers', icon: 'Send' },
      ],
    },
    {
      label: 'Receivable (AR)',
      items: [
        { label: 'Invoices', href: '/finance/ar/invoices', icon: 'FileText' },
        { label: 'Payments', href: '/finance/ar/payments', icon: 'CreditCard' },
        { label: 'Clients', href: '/finance/ar/clients', icon: 'Users' },
      ],
    },
    {
      label: 'Payable (AP)',
      items: [
        { label: 'Bills', href: '/finance/ap/bills', icon: 'FileText' },
        { label: 'Payments', href: '/finance/ap/payments', icon: 'CreditCard' },
        { label: 'Vendors', href: '/finance/ap/vendors', icon: 'Store' },
      ],
    },
    {
      label: 'Expense',
      items: [
        { label: 'Expense Claims', href: '/finance/expense/claims', icon: 'Receipt' },
        { label: 'Petty Cash', href: '/finance/expense/petty-cash', icon: 'Coins' },
      ],
    },
    {
      label: 'Tax',
      items: [
        { label: 'Tax Transactions', href: '/finance/tax/transactions', icon: 'Percent' },
        { label: 'Tax Periods', href: '/finance/tax/periods', icon: 'Calendar' },
        { label: 'Tax Reports', href: '/finance/tax/reports', icon: 'BarChart3' },
      ],
    },
    {
      label: 'Approval',
      items: [
        { label: 'Inbox', href: '/finance/approval/inbox', icon: 'Inbox' },
        { label: 'History', href: '/finance/approval/history', icon: 'History' },
      ],
    },
  ],
  accounting: [
    {
      label: 'Accounting',
      items: [
        { label: 'Journal Entries', href: '/accounting/journal-entries', icon: 'BookOpen' },
        { label: 'Chart of Accounts', href: '/accounting/coa', icon: 'LayoutGrid' },
        { label: 'Mapping Rules', href: '/accounting/mapping-rules', icon: 'Link' },
      ],
    },
  ],
  sales: [
    {
      label: 'Sales',
      items: [
        { label: 'Orders', href: '/sales/orders', icon: 'ShoppingCart' },
        { label: 'Quotes', href: '/sales/quotes', icon: 'FileText' },
        { label: 'Customers', href: '/sales/customers', icon: 'Users' },
      ],
    },
  ],
  hr: [
    {
      label: 'HR',
      items: [
        { label: 'Employees', href: '/hr/employees', icon: 'Users' },
        { label: 'Payroll', href: '/hr/payroll', icon: 'DollarSign' },
        { label: 'Leave Management', href: '/hr/leave', icon: 'Calendar' },
      ],
    },
  ],
  procurement: [
    {
      label: 'Procurement',
      items: [
        { label: 'Purchase Orders', href: '/procurement/pos', icon: 'ShoppingBag' },
        { label: 'Suppliers', href: '/procurement/suppliers', icon: 'Store' },
        { label: 'Receiving', href: '/procurement/receiving', icon: 'Package' },
      ],
    },
  ],
}

/**
 * Available domains in the app
 * Displayed in the App Launcher
 */
export const DOMAINS = [
  { key: 'finance' as Domain, label: 'Finance', icon: 'Wallet' },
  { key: 'accounting' as Domain, label: 'Accounting', icon: 'BarChart3' },
  { key: 'sales' as Domain, label: 'Sales', icon: 'ShoppingCart' },
  { key: 'hr' as Domain, label: 'HR', icon: 'Users' },
  { key: 'procurement' as Domain, label: 'Procurement', icon: 'Package' },
]
