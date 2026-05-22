# 🧠 COPILOT PROMPT — FRONTEND NAVIGATION (OMNITEK SUPER APP)

## 🎯 TASK

Build **frontend navigation system only** for a multi-domain Super App using:

* Next.js 14 (App Router)
* TypeScript
* Tailwind CSS
* shadcn/ui

⚠️ DO NOT implement backend, API, or business logic.

---

# 🧩 REQUIREMENTS

## 1. APP ARCHITECTURE

The app is a **multi-domain super app** with:

### Level 0 — Domain (App Launcher)

* Finance
* Accounting
* Sales (placeholder)
* HR (placeholder)
* Procurement (placeholder)

### Global Navigation

* Dashboard
* Work Management

### System

* Users
* Roles
* Audit Logs

---

## 2. DOMAIN CONTEXT SYSTEM

Implement global state:

```ts
type Domain = "finance" | "accounting" | "sales" | "hr" | "procurement"

currentDomain: Domain
```

Rules:

* Sidebar MUST change based on currentDomain
* App Launcher MUST update currentDomain
* Persist state (use localStorage or React state)

---

## 3. SIDEBAR (CONTEXTUAL)

### Finance Sidebar

* Cash Management

  * Accounts
  * Transactions
  * Transfers

* Receivable (AR)

  * Invoices
  * Payments
  * Clients

* Payable (AP)

  * Bills
  * Payments
  * Vendors

* Expense

  * Expense Claims
  * Petty Cash

* Tax

  * Tax Transactions
  * Tax Periods
  * Tax Reports

* Approval

  * Inbox
  * History

---

### Accounting Sidebar

* Journal Entries
* Chart of Accounts
* Mapping Rules

---

### Other Domains (Placeholder)

* Show simple placeholder menu
* DO NOT implement real modules

---

## 4. GLOBAL MENU (ALWAYS VISIBLE)

* Dashboard
* Work Management

---

## 5. TOPBAR

Must include:

* App Launcher button
* Search input (UI only)
* Notification icon (UI only)
* User avatar dropdown (UI only)

---

## 6. APP LAUNCHER

Create modal or dropdown:

Display as grid:

* Finance
* Accounting
* Sales
* HR
* Procurement

Behavior:

* Click → set currentDomain
* Close launcher
* Update sidebar

---

## 7. ROUTING STRUCTURE

Use Next.js App Router:

```bash
app/
  (global)/
    dashboard/
    work-management/

  (domains)/
    finance/
      cash/
      ar/
      ap/
      expense/
      tax/
      approval/

    accounting/

    sales/
    hr/
    procurement/

  system/
    users/
    roles/
    audit/
```

Each route:

* Create simple page.tsx
* Display page title only

---

## 8. LAYOUT STRUCTURE

Create:

### Root Layout

* Topbar
* Sidebar
* Content area

### Sidebar

* Dynamic based on currentDomain

### Content

* Render children

---

## 9. COMPONENTS TO BUILD

* AppLayout
* Sidebar (dynamic)
* Topbar
* AppLauncher
* NavigationItem
* NavigationGroup

---

## 10. UI REQUIREMENTS

* Clean modern UI
* Use Tailwind + shadcn components
* Responsive (basic)
* Sidebar collapsible (optional)

---

# 🚫 STRICT RULES (DO NOT VIOLATE)

* DO NOT create new menu structures
* DO NOT rename AR or AP
* DO NOT add business logic
* DO NOT simulate backend
* DO NOT add fake data models
* DO NOT merge domains

---

# ✅ OUTPUT EXPECTATION

Generate:

1. Full folder structure
2. Layout components
3. Sidebar navigation system
4. App Launcher UI
5. Domain state handling

---

# END PROMPT
