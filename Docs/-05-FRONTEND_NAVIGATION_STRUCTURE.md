# 🧩 OMNITEK SUPER APP — FRONTEND NAVIGATION & STRUCTURE (EXECUTION READY)

---

# 🎯 OBJECTIVE

Membangun **Frontend Navigation Architecture** untuk Super App berbasis multi-domain dengan:

* Domain isolation (Finance, Sales, HR, dll)
* RBAC-aware navigation
* Scalable untuk Phase 2+
* Siap untuk integrasi backend & database

---

# 🧠 CORE CONCEPT

## 1. Multi-Domain Super App

Setiap domain adalah **workspace terpisah**

Contoh:

* Finance
* Sales
* HR
* Procurement

---

## 2. Navigation Layering

| Level   | Description           |
| ------- | --------------------- |
| Level 0 | Domain (App Launcher) |
| Level 1 | Module                |
| Level 2 | Feature               |
| Level 3 | Page / Action         |

---

# 🌐 LEVEL 0 — APP LAUNCHER (DOMAIN SWITCHER)

## Purpose

* Memilih domain aktif
* Menentukan context aplikasi

## UI Behavior

* Grid / Tile-based launcher
* Hanya tampil domain sesuai RBAC user

## Example

```
[ Finance ]   [ Sales ]
[ HR ]        [ Procurement ]
```

## State

```
current_domain = "finance"
```

---

# 📌 GLOBAL NAVIGATION

## Always Available

* Dashboard
* Work Management (Global Task Board)
* Notifications
* Search

---

# 🧠 WORK MANAGEMENT (GLOBAL)

## Purpose

Unified task monitoring across all domains

## Features

* Kanban Board (All Tasks)
* My Tasks
* Team Tasks
* Overdue Tasks

## Filters

* By Domain (Finance, Sales, HR, etc)
* By Status
* By Assignee

## Data Source

Semua entity:

* Invoice
* Bill
* Expense
* dll

Diproyeksikan menjadi:

```
Task
```

---

# 💰 FINANCE DOMAIN (LEVEL 1 & 2)

## Modules

### 1. Cash Management

* Accounts
* Transactions
* Transfers

### 2. Receivable (AR)

* Invoices
* Payments
* Clients

### 3. Payable (AP)

* Bills
* Payments
* Vendors

### 4. Expense

* Expense Claims
* Petty Cash

### 5. Tax

* Tax Transactions
* Tax Periods
* Tax Reports

### 6. Approval (Scoped)

* Inbox
* History

---

# 📊 ACCOUNTING DOMAIN

## Modules

* Journal Entries
* Chart of Accounts (COA)
* Mapping Rules

## Notes

* Asset & Liability berada di COA
* Accounting adalah source of truth

---

# ⚙️ SYSTEM DOMAIN

## Modules

### Master Data

* Business Units
* Categories

### User Management

* Users
* Roles & Permissions

### Audit

* Activity Logs

---

# 🔐 RBAC DESIGN (DOMAIN-AWARE)

## Concept

User bisa punya role berbeda di setiap domain

## Example

```
User:
 - Finance → finance_staff
 - Sales → sales_manager
 - HR → no_access
```

## Rules

* Domain tidak muncul jika tidak punya akses
* Sidebar berubah sesuai domain aktif

---

# 🧭 UI STRUCTURE

## Topbar

* App Launcher (Domain Switch)
* Global Search
* Notifications
* User Profile

---

## Sidebar (Contextual)

Berubah sesuai domain aktif

Example:

```
Finance Selected → Show Finance Modules
Sales Selected → Show Sales Modules
```

---

# 🔥 ROUTING STRUCTURE (NEXT.JS APP ROUTER)

```
app/
├── (global)/
│   ├── dashboard/
│   └── work-management/
│
├── (domains)/
│   ├── finance/
│   │   ├── cash/
│   │   ├── ar/
│   │   ├── ap/
│   │   ├── expense/
│   │   ├── tax/
│   │   └── approval/
│   │
│   ├── accounting/
│   │
│   ├── sales/        (future)
│   ├── hr/           (future)
│   └── procurement/  (future)
│
└── system/
    ├── users/
    ├── roles/
    └── audit/
```

---

# ⚠️ DESIGN RULES (MANDATORY FOR COPILOT)

```
- Do NOT create new modules outside defined structure
- Do NOT merge domains
- Do NOT rename AR/AP (must stay explicit)
- Sidebar must be domain-contextual
- App Launcher must control active domain
- Work Management must be global (not inside domain)
- No business logic implementation
- Focus on layout, routing, and structure only
```

---

# 🚀 PHASE STRATEGY

## Phase 1

* Implement Finance domain
* Implement App Launcher (minimal)
* Implement Work Management (basic)

## Phase 2

* Add Sales
* Add Procurement
* Extend Work Management

---

# 💎 FINAL ARCHITECTURE PRINCIPLE

```
Finance / Sales / HR = Data Plane
Work Management      = Control Plane
System               = Governance
```

---

# 🔥 OUTPUT TARGET

Copilot harus menghasilkan:

1. Sidebar Component (dynamic)
2. App Launcher UI
3. Layout System (Topbar + Sidebar + Content)
4. Route Structure (App Router)
5. Domain-aware navigation state

---

# END OF SPEC
