# OMNITEK ERP — Frontend Navigation System

Multi-domain Super App for Enterprise Resource Planning (ERP) system using Next.js 14.

## 📋 Features

- **Multi-Domain Architecture**: Switch between Finance, Accounting, Sales, HR, and Procurement
- **Domain-Contextual Navigation**: Sidebar changes based on the selected domain
- **App Launcher**: Quick domain switcher with visual feedback
- **Persistent State**: Domain selection persisted to localStorage
- **Modern UI**: Built with shadcn/ui components and Tailwind CSS
- **Type-Safe**: Full TypeScript support
- **Responsive Design**: Works on all screen sizes

## 🏗️ Project Structure

```
frontend/
├── app/                          # Next.js App Router
│   ├── (dashboard)/             # Dashboard layout group
│   │   ├── finance/             # Finance domain routes
│   │   ├── accounting/          # Accounting domain routes
│   │   ├── sales/               # Sales domain placeholder
│   │   ├── hr/                  # HR domain placeholder
│   │   ├── procurement/         # Procurement domain placeholder
│   │   ├── system/              # System administration
│   │   ├── layout.tsx           # Dashboard layout
│   │   └── page.tsx             # Dashboard main page
│   ├── layout.tsx               # Root layout
│   └── providers.tsx            # React providers
├── components/
│   ├── layout/                  # Layout components
│   │   ├── AppLayout.tsx        # Main app layout wrapper
│   │   ├── Sidebar.tsx          # Domain-aware navigation sidebar
│   │   └── Topbar.tsx           # Header with launcher & user menu
│   └── navigation/              # Navigation components
│       ├── AppLauncher.tsx      # Domain switcher modal
│       ├── NavigationItem.tsx   # Single nav item
│       └── NavigationGroup.tsx  # Nav section group
├── lib/
│   ├── constants/
│   │   └── navigation.ts        # Navigation structure & domains
│   └── store/
│       └── domain.store.ts      # Zustand domain state
├── styles/
│   └── globals.css              # Global Tailwind + custom styles
└── public/                       # Static assets
```

## 🎯 Domains & Navigation

### Finance Domain
- **Cash Management**: Accounts, Transactions, Transfers
- **Receivable (AR)**: Invoices, Payments, Clients
- **Payable (AP)**: Bills, Payments, Vendors
- **Expense**: Expense Claims, Petty Cash
- **Tax**: Tax Transactions, Tax Periods, Tax Reports
- **Approval**: Inbox, History

### Accounting Domain
- Journal Entries
- Chart of Accounts
- Mapping Rules

### Placeholder Domains
- Sales
- HR
- Procurement

### System Navigation (Always Available)
- Users
- Roles
- Audit Logs

### Global Navigation (Always Available)
- Dashboard
- Work Management

## 🎨 Design System

### Colors
- **Primary Navy**: `#1A3A5C`
- **Accent Orange**: `#E85D24`
- **Neutral Grays**: 100-900

### Status Colors
- Draft → Gray
- Pending Approval → Amber
- Approved → Blue
- Sent → Indigo
- Partial → Orange
- Paid → Green
- Overdue → Red
- Cancelled → Muted
- Rejected → Red
- Reimbursed → Green

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- npm or yarn

### Installation

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Start production server
npm start
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## 🔧 Configuration

### Environment Variables

Create `.env.local`:

```env
NEXT_PUBLIC_APP_NAME=OMNITEK ERP
NEXT_PUBLIC_APP_VERSION=1.0.0
NEXT_PUBLIC_API_URL=http://api.omnitek.internal
```

## 💾 State Management

### Domain Store (Zustand)

```typescript
import { useDomainStore } from '@/lib/store/domain.store'

export function MyComponent() {
  const currentDomain = useDomainStore((state) => state.currentDomain)
  const setCurrentDomain = useDomainStore((state) => state.setCurrentDomain)
  
  return (
    <button onClick={() => setCurrentDomain('accounting')}>
      Switch to Accounting
    </button>
  )
}
```

## 🔍 How It Works

### Domain Switching Flow

1. User clicks App Launcher button in topbar
2. Domain selector modal opens showing 5 domains
3. User selects a domain (Finance, Accounting, Sales, HR, Procurement)
4. `useDomainStore` updates `currentDomain` state
5. State is persisted to localStorage
6. Sidebar re-renders with new domain's navigation
7. User can navigate within the selected domain

### Navigation Auto-Active

Links automatically highlight based on current URL using Next.js `usePathname()`.

## 📱 Responsive Design

- **Mobile**: Sidebar collapses to mobile menu icon
- **Tablet**: Sidebar can be toggled
- **Desktop**: Always visible sidebar

## 🎭 Component Reference

### AppLayout
Main layout wrapper that combines Sidebar, Topbar, and content area.

```tsx
<AppLayout>
  <YourContent />
</AppLayout>
```

### Sidebar
Domain-aware navigation sidebar. Updates automatically when `currentDomain` changes.

### Topbar
Header with:
- App Launcher button
- Search input (UI only)
- Notification icon
- User avatar dropdown

### AppLauncher
Modal dialog for switching domains. Shows all 5 available domains in a grid.

### NavigationItem
Single clickable navigation link with icon support.

### NavigationGroup
Groups multiple NavigationItems under a section label.

## 🚫 What's NOT Implemented

This is a **navigation system only**. Not included:

- ✗ Backend API integration
- ✗ Authentication/Login system
- ✗ Business logic
- ✗ Data fetching
- ✗ Form handling
- ✗ Real module implementations (except navigation structure)
- ✗ Fake data models

All placeholders are ready for data integration in Phase 2.

## 📚 Next Steps

- Integrate with backend API endpoints
- Implement authentication & authorization
- Build module pages with actual content
- Add data fetching with TanStack Query
- Implement form handling with React Hook Form

## 📄 License

Private - OMNITEK Internal Use Only
