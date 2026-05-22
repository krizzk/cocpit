# MASTER_CONTEXT — OMNITEK Internal ERP
**Version:** 1.0  
**Domain:** FAT (Finance · Accounting · Tax) Phase 1  
**Status:** LOCKED — Do not modify without approval

---

## Project Overview

Internal ERP system untuk PT Omni Teknologi Persada (OMNITEK), perusahaan ICT dengan 3 business unit:
- `SI` — System Integrator
- `DS` — Digital Service  
- `MS` — Managed Service

Domain yang dibangun di Phase 1: **FAT (Finance, Accounting, Tax)**

---

## Architecture

```
VM-1 (App)        VM-2 (Database)    VM-3 (Storage)
-----------       ---------------    --------------
NGINX             PostgreSQL 15      MinIO
PHP-FPM (Laravel) PgBouncer
Next.js 14
Redis
Laravel Horizon
```

**Pattern:** Monolith Modular  
**Backend module path:** `app/Modules/{ModuleName}/`  
**Frontend:** SPA (Single Page Application)

---

## Tech Stack — LOCKED

| Layer | Technology | Version |
|-------|-----------|---------|
| Backend | Laravel | 11.x |
| Frontend | Next.js | 14.x (App Router) |
| Database | PostgreSQL | 15.x |
| Cache / Queue | Redis | 7.x |
| Queue Worker | Laravel Horizon | latest |
| Storage | MinIO | latest |
| Reverse Proxy | NGINX | latest |
| Container | Docker + Docker Compose | latest |
| Auth | Laravel Sanctum | latest |
| UI Library | shadcn/ui + Tailwind CSS | latest |

---

## Global Conventions

### Naming
- Tables: `snake_case` plural — `invoice_items`, `approval_flows`
- Models: `PascalCase` singular — `InvoiceItem`, `ApprovalFlow`
- API routes: `kebab-case` — `/api/v1/ar/invoice-items`
- Laravel events: `PascalCase` past tense — `InvoicePaid`, `BillApproved`
- Enums: `snake_case` lowercase — `pending_approval`, `pph_23`

### IDs
- All PKs use `uuid` — `Str::uuid()` or PostgreSQL `gen_random_uuid()`
- Never use auto-increment integers for financial data

### Monetary Values
- All amounts: `decimal(18,2)` — never float or double
- Display format IDR: `Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' })`

### Timestamps
- All tables: `created_at`, `updated_at` (Laravel default)
- Exception: `activity_logs` — only `created_at` (append-only)
- Timezone: UTC in database, convert to WIB (Asia/Jakarta) on display

### Soft Deletes
- **NOT USED** on financial tables — financial data tidak boleh dihapus
- Use `is_active = false` or status `cancelled` instead

---

## Business Units

```php
// Seed data — always available
[
  ['code' => 'SI', 'name' => 'System Integrator'],
  ['code' => 'DS', 'name' => 'Digital Service'],
  ['code' => 'MS', 'name' => 'Managed Service'],
]
```

---

## Roles (Phase 1)

```
super_admin      — Full access, manage thresholds & users
finance_manager  — Approve L1, full finance access
finance_staff    — Create/edit draft, submit for approval
director         — Approve L2 only (high-value transactions)
viewer           — Read-only all modules
```

---

## Approval Threshold (Default)

```
< Rp 50.000.000   → 1 level (Finance Manager)
≥ Rp 50.000.000   → 2 levels (Finance Manager → Director)
Applies to: Invoice, Bill, Expense Claim
Configurable by: super_admin via /api/v1/approvals/thresholds
```

---

## Document References

| Document | Path | For Agent |
|----------|------|-----------|
| ERD Phase 1 | `docs/ERD_FAT_Phase1.md` | Backend |
| API Contract | `docs/API_CONTRACT_FAT_Phase1.md` | Backend + Frontend |
| Infra Context | `docs/infra/AGENT_CONTEXT.md` | Infrastructure |
| Backend Context | `docs/backend/AGENT_CONTEXT.md` | Backend |
| Frontend Context | `docs/frontend/AGENT_CONTEXT.md` | Frontend |

---

## Out of Scope — Phase 1

- PPh 21 (defer ke HR domain)
- Sales Order integration (reference_number = free text proxy)
- e-Faktur export (Phase 2)
- Budget & Planning (Phase 2)
- Project Finance P&L (Phase 2)
- Mobile app
- Multi-currency (IDR only Phase 1)
