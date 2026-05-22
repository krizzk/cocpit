# AGENT_CONTEXT — Frontend
**Agent Role:** Frontend (OpenCode Agent-3)  
**Reads:** This file + MASTER_CONTEXT.md + API_CONTRACT_FAT_Phase1.md  
**Does NOT need:** ERD, Backend context, Infra Dockerfile details

---

## Your Responsibility

Build seluruh Next.js 14 frontend untuk FAT Domain Phase 1. Kamu bertanggung jawab atas semua halaman, komponen, state management, dan API integration.

---

## Design System

### Brand Colors — OMNITEK

```css
:root {
  /* Primary */
  --omni-navy:       #1A3A5C;
  --omni-navy-dark:  #0F2440;
  --omni-navy-light: #2A5080;

  /* Accent */
  --omni-orange:       #E85D24;
  --omni-orange-dark:  #C04A18;
  --omni-orange-light: #F07040;

  /* Neutral */
  --omni-white:      #FFFFFF;
  --omni-off-white:  #F8F8F7;
  --omni-gray-100:   #F4F4F3;
  --omni-gray-200:   #E8E8E7;
  --omni-gray-400:   #9A9A96;
  --omni-gray-700:   #4A4A48;
  --omni-gray-900:   #1A1A18;
}
```

### Status Colors

```
draft            → gray    (#9A9A96)
pending_approval → amber   (#F59E0B)
approved         → blue    (#3B82F6)
sent             → indigo  (#6366F1)
partial          → orange  (#F97316)
paid             → green   (#22C55E)
overdue          → red     (#EF4444)
cancelled        → muted   (#CBD5E1)
rejected         → red     (#EF4444)
reimbursed       → green   (#22C55E)
```

### Typography

```
Font: Geist Sans (Next.js default) + Geist Mono untuk kode/number
Heading: font-weight 600
Body: font-weight 400
Numbers/amounts: font-variant-numeric: tabular-nums
```

---

## Tech Stack Frontend

```
Framework:      Next.js 14 (App Router)
UI:             shadcn/ui + Tailwind CSS
State:          Zustand (global) + TanStack Query (server state)
Tables:         TanStack Table v8
Forms:          React Hook Form + Zod
Charts:         Recharts
Icons:          Lucide React
HTTP Client:    Axios
Date:           date-fns
Number format:  Intl.NumberFormat
```

---

## Project Structure

```
frontend/
├── app/
│   ├── (auth)/
│   │   └── login/
│   │       └── page.tsx
│   ├── (dashboard)/
│   │   ├── layout.tsx              (sidebar + header)
│   │   ├── page.tsx                (dashboard home)
│   │   ├── finance/
│   │   │   ├── accounts/
│   │   │   │   ├── page.tsx        (list)
│   │   │   │   └── [id]/page.tsx   (detail + statement)
│   │   │   └── transfers/
│   │   │       └── page.tsx
│   │   ├── ar/
│   │   │   ├── invoices/
│   │   │   │   ├── page.tsx
│   │   │   │   ├── new/page.tsx
│   │   │   │   └── [id]/page.tsx
│   │   │   └── clients/
│   │   │       ├── page.tsx
│   │   │       └── [id]/page.tsx
│   │   ├── ap/
│   │   │   ├── bills/
│   │   │   └── vendors/
│   │   ├── accounting/
│   │   │   ├── coa/page.tsx
│   │   │   └── journal-entries/page.tsx
│   │   ├── tax/
│   │   │   ├── page.tsx
│   │   │   └── periods/page.tsx
│   │   ├── approvals/
│   │   │   └── page.tsx
│   │   ├── expenses/
│   │   │   ├── claims/
│   │   │   └── petty-cash/
│   │   ├── reports/
│   │   │   ├── profit-loss/page.tsx
│   │   │   ├── cash-flow/page.tsx
│   │   │   ├── ar-aging/page.tsx
│   │   │   ├── ap-aging/page.tsx
│   │   │   └── tax-summary/page.tsx
│   │   └── settings/
│   │       ├── users/page.tsx
│   │       ├── roles/page.tsx
│   │       └── approval-thresholds/page.tsx
├── components/
│   ├── ui/                         (shadcn/ui components)
│   ├── layout/
│   │   ├── Sidebar.tsx
│   │   ├── Header.tsx
│   │   └── PageHeader.tsx
│   ├── finance/
│   ├── ar/
│   │   ├── InvoiceTable.tsx
│   │   ├── InvoiceForm.tsx
│   │   ├── InvoiceDetail.tsx
│   │   └── InvoiceStatusBadge.tsx
│   ├── ap/
│   ├── approval/
│   │   └── ApprovalBadge.tsx
│   ├── shared/
│   │   ├── CurrencyInput.tsx
│   │   ├── CurrencyDisplay.tsx
│   │   ├── DateRangePicker.tsx
│   │   ├── StatusBadge.tsx
│   │   ├── DataTable.tsx           (TanStack Table wrapper)
│   │   ├── ExportButton.tsx
│   │   └── ConfirmDialog.tsx
└── lib/
    ├── api/
    │   ├── client.ts               (axios instance)
    │   ├── auth.ts
    │   ├── finance.ts
    │   ├── ar.ts
    │   ├── ap.ts
    │   └── ...
    ├── stores/
    │   ├── auth.store.ts           (Zustand)
    │   └── ui.store.ts
    ├── hooks/
    │   ├── usePermission.ts
    │   ├── usePendingApprovals.ts
    │   └── useExport.ts
    ├── utils/
    │   ├── currency.ts
    │   ├── date.ts
    │   └── status.ts
    └── validations/
        ├── invoice.schema.ts       (Zod)
        └── bill.schema.ts
```

---

## Layout — Sidebar Navigation

```
OMNITEK ERP
─────────────────
Dashboard

FINANCE
  Accounts
  Transactions
  Transfers

RECEIVABLE (AR)
  Invoices
  Clients
  AR Aging

PAYABLE (AP)
  Bills
  Vendors
  AP Aging

ACCOUNTING
  Chart of Accounts
  Journal Entries

TAX
  Tax Master
  Tax Periods
  Tax Report

EXPENSES
  Expense Claims
  Petty Cash

APPROVALS
  Pending         [badge: count]

REPORTS
  Profit & Loss
  Cash Flow
  Tax Summary

SETTINGS
  Users
  Roles
  Thresholds
─────────────────
[User Name]
[Business Unit]
[Logout]
```

Sidebar: `bg-[#1A3A5C]`, text white, active item: `bg-[#E85D24]` rounded

---

## Auth & Permission System

### Zustand Auth Store

```typescript
// lib/stores/auth.store.ts
interface AuthState {
  token: string | null
  user: User | null
  permissions: string[]
  isAuthenticated: boolean
  login: (email: string, password: string) => Promise<void>
  logout: () => Promise<void>
  hasPermission: (permission: string) => boolean
}

const useAuthStore = create<AuthState>((set, get) => ({
  hasPermission: (permission: string) => {
    return get().permissions.includes(permission)
  }
}))
```

### usePermission Hook

```typescript
// lib/hooks/usePermission.ts
export function usePermission(permission: string): boolean {
  return useAuthStore((state) => state.hasPermission(permission))
}

// Usage in component:
const canCreate = usePermission('ar.invoices.create')
// <Button disabled={!canCreate}>New Invoice</Button>
```

---

## API Client Setup

```typescript
// lib/api/client.ts
import axios from 'axios'
import { useAuthStore } from '@/lib/stores/auth.store'

const apiClient = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL + '/api/v1',
  headers: { 'Content-Type': 'application/json' },
})

// Request interceptor — attach token
apiClient.interceptors.request.use((config) => {
  const token = useAuthStore.getState().token
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

// Response interceptor — handle 401
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      useAuthStore.getState().logout()
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

export default apiClient
```

---

## TanStack Query Setup

```typescript
// Contoh untuk invoice list
export function useInvoices(params: InvoiceListParams) {
  return useQuery({
    queryKey: ['invoices', params],
    queryFn: () => apiClient.get('/ar/invoices', { params }).then(r => r.data),
    staleTime: 30_000,
  })
}

export function useCreateInvoice() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (data: CreateInvoiceData) => 
      apiClient.post('/ar/invoices', data).then(r => r.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['invoices'] })
      toast.success('Invoice created')
    },
  })
}
```

---

## Currency Utility

```typescript
// lib/utils/currency.ts
export function formatIDR(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount)
}
// Output: "Rp 50.000.000"

export function formatIDRCompact(amount: number): string {
  if (amount >= 1_000_000_000) return `Rp ${(amount / 1_000_000_000).toFixed(1)}M`
  if (amount >= 1_000_000) return `Rp ${(amount / 1_000_000).toFixed(1)}jt`
  return formatIDR(amount)
}
// Output: "Rp 50jt" or "Rp 1.5M"
```

---

## Page Specifications

### Dashboard (`/`)

**Components:**
- Summary cards (4): Total AR Outstanding, Total AP Outstanding, Cash Balance, Pending Approvals
- Cash flow chart (Recharts AreaChart): 6 bulan terakhir
- Recent invoices table: 5 latest
- Pending approvals list: top 5

**APIs used:**
- `GET /finance/summary`
- `GET /ar/invoices?status=sent,partial&per_page=5`
- `GET /approvals?assigned_to_me=true&status=pending&per_page=5`
- `GET /approvals/pending-count`

---

### Invoice List (`/ar/invoices`)

**Components:**
- Filter bar: status, client, business unit, date range, search
- DataTable (TanStack): invoice_number, client, reference, status badge, issue_date, due_date, total_amount, paid_amount, outstanding, actions
- Pagination
- Export button (PDF + Excel)

**Actions per row:**
- View detail
- Edit (only draft)
- Submit (only draft)
- Cancel (draft/approved)
- Record payment (approved/sent/partial)

---

### Invoice Detail (`/ar/invoices/[id]`)

**Sections:**
1. Header: invoice number, status badge, business unit, client info
2. Reference number (SO proxy)
3. Items table: description, qty, unit price, tax, total
4. Summary: subtotal, tax, total, paid, outstanding
5. Approval timeline: step-by-step visual
6. Payment history: date, amount, method, recorded by
7. Audit log: collapsible

**Actions (conditional by status + permission):**
- Submit for approval
- Record payment
- Download PDF
- Cancel

---

### Approval List (`/approvals`)

**Components:**
- Tabs: Pending / All
- Filter: type (invoice/bill/expense), date
- Card list (not table) — show: document number, type, amount, submitted by, submitted date, time elapsed
- Action buttons: Approve / Reject (with notes modal)

**Pending count badge:** Poll every 30s via `GET /approvals/pending-count`

---

### Reports (`/reports/profit-loss`, etc.)

**Shared components:**
- Period filter (month range picker)
- Business unit filter
- Export buttons: PDF + Excel
- Loading skeleton

**Profit & Loss specific:**
- Revenue breakdown bar chart
- Expense breakdown bar chart
- Summary: gross profit, margin %

---

## Environment Variables

```env
NEXT_PUBLIC_API_URL=http://api.omnitek.internal
NEXT_PUBLIC_APP_NAME=OMNITEK ERP
NEXT_PUBLIC_APP_VERSION=1.0.0
```

---

## Done Criteria

- [ ] Login page berfungsi, token tersimpan di store
- [ ] Sidebar navigation dengan permission-based menu hiding
- [ ] Dashboard loads semua 4 summary cards
- [ ] Invoice list dengan filter, sort, pagination
- [ ] Invoice create form dengan dynamic items + tax calculation preview
- [ ] Invoice detail dengan approval timeline dan payment history
- [ ] Submit invoice → tampil approval status
- [ ] Approval list dengan approve/reject modal
- [ ] Bill CRUD (same pattern as invoice)
- [ ] Expense claim CRUD + submit + reimburse
- [ ] Report pages: P&L, Cash Flow, AR Aging, AP Aging, Tax Summary
- [ ] Export PDF dan Excel berfungsi (trigger download)
- [ ] All amounts displayed in IDR format: `Rp 50.000.000`
- [ ] Status badges dengan warna yang benar
- [ ] Mobile responsive (min 768px)
