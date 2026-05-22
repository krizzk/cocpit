# FAT Domain Blueprint — OMNITEK Internal ERP
**Domain:** Finance · Accounting · Tax  
**Project:** PT Omni Teknologi Persada — Internal ERP  
**Status:** LOCKED  
**Version:** 1.0  
**Last Updated:** 2025

---

## 1. Domain Purpose

Mengelola seluruh lifecycle keuangan OMNITEK secara end-to-end:
- Invoice ke client → penerimaan pembayaran → pelaporan
- Bill dari vendor → pembayaran hutang → pelaporan
- Expense operasional → approval → reimburse
- Auto journal accounting → laporan keuangan
- Kalkulasi pajak → rekap SPT

---

## 2. Business Context

**Perusahaan:** PT Omni Teknologi Persada (OMNITEK)  
**Industri:** ICT — Information & Communication Technology  
**Business Units:**

| Code | Name | Keterangan |
|------|------|-----------|
| SI | System Integrator | Proyek infrastruktur jaringan, server, security |
| DS | Digital Service | Internet dedicated, cloud, SD-WAN |
| MS | Managed Service | Helpdesk, network device, monitoring |

**Karakteristik transaksi:**
- Project-based invoicing ke client
- Pembelian hardware/perangkat untuk proyek
- Biaya operasional rutin (sewa, listrik, operasional)
- Vendor payment untuk subkontraktor

---

## 3. Domain Structure

```
FAT Domain
│
├── PHASE 1 (8 Modules)
│   ├── Core
│   │   └── Finance (Cash Engine)
│   ├── Transactional
│   │   ├── AR — Accounts Receivable
│   │   └── AP — Accounts Payable
│   ├── Layer
│   │   ├── Accounting (Auto Journal)
│   │   └── Tax Engine
│   ├── Support
│   │   ├── Approval Workflow          ← added
│   │   ├── Expense & Petty Cash       ← added
│   │   └── Audit Trail                ← added
│   └── Master Data
│       ├── Business Units
│       ├── Categories
│       ├── Chart of Accounts
│       ├── Clients & Vendors
│       ├── Taxes
│       └── RBAC (Users, Roles, Permissions)
│
└── PHASE 2 (4 Modules)
    ├── Budget & Planning
    ├── Project Finance
    ├── Tax Compliance Export (e-Faktur)
    └── PPh 21 — Payroll Tax (after HR domain)
```

---

## 4. Module Detail — Phase 1

---

### 4.1 Finance — Cash Engine

**Role:** Single source of truth untuk semua pergerakan uang. AR/AP tidak menyimpan cash — semua payment harus create transaction di sini.

**Entities:**

| Table | Keterangan |
|-------|-----------|
| accounts | Rekening kas, bank, petty cash per business unit |
| transactions | Semua pergerakan uang masuk/keluar |
| transfers | Transfer antar rekening internal |

**Key Rules:**
- Semua uang hanya lewat Finance
- AR/AP tidak menyimpan cash — payment selalu create transaction
- Transfer create 2 transactions: `out` di source, `in` di destination
- `accounts.balance` di-update real-time setiap transaction

---

### 4.2 AR — Accounts Receivable

**Role:** Manajemen invoice ke client OMNITEK. Mendukung project-based invoicing dengan reference number sebagai SO proxy di Phase 1.

**Entities:**

| Table | Keterangan |
|-------|-----------|
| invoices | Invoice ke client |
| invoice_items | Line items per invoice |
| invoice_payments | Pembayaran masuk per invoice |
| clients | Master data client |

**Key Rules:**
- Invoice harus melalui approval sebelum bisa dikirim ke client
- `reference_number` = SO proxy (free text Phase 1, FK ke sales_orders Phase 2)
- Invoice status flow: `draft → pending_approval → approved → sent → partial/paid`
- `overdue` di-set via scheduled job jika due_date terlewat dan belum paid
- Support partial payment — status `partial` jika paid_amount < total_amount

---

### 4.3 AP — Accounts Payable

**Role:** Manajemen bill dari vendor hardware, subkontraktor, dan biaya operasional.

**Entities:**

| Table | Keterangan |
|-------|-----------|
| bills | Bill dari vendor |
| bill_items | Line items per bill |
| bill_payments | Pembayaran keluar per bill |
| vendors | Master data vendor |

**Key Rules:**
- Bill harus melalui approval sebelum bisa dibayar
- Vendor type `subcontractor` → PPh 23 (2%) otomatis dipotong saat payment
- `reference_number` = SO/PO proxy (free text Phase 1)
- Bill status flow: `draft → pending_approval → approved → partial/paid`

---

### 4.4 Accounting — Auto Journal

**Role:** Pencatatan jurnal akuntansi 100% otomatis berbasis event. Tidak ada manual journal entry di Phase 1.

**Entities:**

| Table | Keterangan |
|-------|-----------|
| chart_of_accounts | COA dinamis dengan struktur hierarki |
| journal_entries | Header jurnal per event |
| journal_lines | Detail debit/credit per jurnal |
| journal_mapping_rules | Aturan mapping event → COA |

**Key Rules:**
- 100% auto — setiap financial event trigger journal entry via mapping rules
- Tidak ada manual journal di Phase 1
- `total_debit = total_credit` — wajib balance, jika tidak → rejected
- Journal entries bersifat immutable — koreksi via reversal entry baru
- Implementasi via Laravel Events + Listeners

**Event → Journal mapping (contoh):**

| Event | Debit | Credit |
|-------|-------|--------|
| invoice.paid | Kas/Bank | Pendapatan |
| bill.paid | Hutang Usaha | Kas/Bank |
| expense.reimbursed | Biaya Operasional | Kas |
| transfer.created | Rekening Tujuan | Rekening Asal |

---

### 4.5 Tax Engine

**Role:** Kalkulasi pajak otomatis dan rekap pelaporan. Menggantikan proses manual Excel yang berjalan saat ini.

**Entities:**

| Table | Keterangan |
|-------|-----------|
| taxes | Master data pajak (configurable) |
| transaction_taxes | Record kalkulasi pajak per transaksi |
| tax_periods | Rekap pajak per periode (YYYY-MM) |

**Tax Scope Phase 1:**

| Jenis Pajak | Rate | Keterangan | Status |
|-------------|------|-----------|--------|
| PPN 11% | 11% | Inclusive & exclusive. Invoice ke client dan bill dari vendor PKP | Phase 1 ✓ |
| PPh 23 | 2% | Jasa subkontraktor, konsultan, vendor jasa | Phase 1 ✓ |
| PPh 4(2) | Varies | Sewa kantor, sewa peralatan | Phase 1 ✓ |
| PPh 21 | Varies | Gaji karyawan — defer ke HR domain | Defer ✗ |
| e-Faktur export | — | CSV/XML untuk DJP | Phase 2 → |

**Key Rules:**
- Semua tax configurable via Super Admin — tidak hardcode
- `is_withholding = true` → pajak dipotong dari pembayaran, create separate transaction hutang pajak
- `rate_applied` di-snapshot saat transaksi — rate perubahan tidak affect transaksi lama
- Period `closed` → tidak bisa tambah transaksi baru untuk periode tersebut
- Period format: `YYYY-MM` (e.g., `2025-03`)

---

### 4.6 Approval Workflow

**Role:** Sistem approval 2-level berbasis threshold nominal untuk invoice, bill, dan expense claim.

**Entities:**

| Table | Keterangan |
|-------|-----------|
| approval_flows | Instance approval per dokumen |
| approval_steps | Detail per level approval |
| approval_thresholds | Konfigurasi threshold (configurable) |

**Approval Chain:**

```
Finance Staff          Finance Manager        Direktur
(Draft & Submit)  →    (Level 1 — semua)  →  (Level 2 — ≥ 50jt)
```

**Threshold Rules (Default):**

| Nominal | Level | Approver |
|---------|-------|---------|
| < Rp 50.000.000 | 1 level | Finance Manager |
| ≥ Rp 50.000.000 | 2 level | Finance Manager → Direktur |

**Berlaku untuk:** Invoice · Bill · Expense Claim  
**Threshold:** Configurable oleh Super Admin via settings

**Status Flow:**
```
pending → approved (semua level selesai)
pending → rejected (reject di level manapun → dokumen kembali ke draft)
```

**Key Rules:**
- Reject wajib sertakan catatan alasan
- Setiap action approval masuk Audit Trail
- Dokumen hanya boleh punya 1 active approval flow pada satu waktu
- Notifikasi in-app + email ke approver saat ada dokumen masuk

---

### 4.7 Expense & Petty Cash

**Role:** Pengelolaan biaya operasional rutin dan biaya lapangan teknisi.

**Entities:**

| Table | Keterangan |
|-------|-----------|
| expense_claims | Klaim biaya per karyawan |
| expense_items | Detail item per klaim |
| petty_cash_accounts | Rekening kas kecil per business unit |

**Key Rules:**
- Approval threshold sama dengan Invoice/Bill (Rp 50jt)
- Receipt/bukti wajib diupload untuk setiap expense item → MinIO storage
- Setelah approved → reimburse via Cash Engine transaction
- Petty cash replenishment alert: balance ≤ 20% ceiling → notifikasi Finance Manager
- Custodian petty cash ditunjuk per business unit

---

### 4.8 Audit Trail

**Role:** Immutable log semua mutasi data finansial untuk compliance dan dispute resolution.

**Entities:**

| Table | Keterangan |
|-------|-----------|
| activity_logs | Append-only log semua perubahan |

**Key Rules:**
- **Append-only** — tidak ada UPDATE atau DELETE di tabel ini
- Mencatat: siapa, event apa, kapan, dari nilai apa ke nilai apa
- Implementasi via Laravel Observer pada semua model finansial
- `old_values` / `new_values` disimpan sebagai JSONB
- Semua approval action wajib ter-log

---

## 5. System Flow

### Main Financial Flow

```
Reference# (SO proxy)
        ↓
Invoice (AR) / Bill (AP)
        ↓
Submit for Approval
        ↓
Finance Manager Review (Level 1)
        ↓ [≥ 50jt]
Director Review (Level 2)
        ↓
Approved → Payment
        ↓
Cash Engine (Transaction created)
        ↓
Auto Journal (via Event → Listener)
        ↓
Tax Calculation (jika applicable)
        ↓
Reporting
```

### Expense Flow

```
Expense Claim (draft)
        ↓
Upload receipts → MinIO
        ↓
Submit for Approval
        ↓
Finance Manager [< 50jt] / + Director [≥ 50jt]
        ↓
Approved → Reimburse
        ↓
Petty Cash / Bank Transaction
        ↓
Auto Journal + Audit Log
```

---

## 6. Reporting Output

### Wajib Phase 1

| Report | Format | Keterangan |
|--------|--------|-----------|
| Profit & Loss | On-screen + PDF + Excel | Per business unit, per periode |
| Cash Flow Summary | On-screen + PDF + Excel | Monthly breakdown |
| AR Aging | On-screen + PDF + Excel | Bucket: current, 1-30, 31-60, 61-90, 90+ hari |
| AP Aging | On-screen + PDF + Excel | Same bucket structure |
| Tax Summary | On-screen + PDF + Excel | PPN, PPh 23, PPh 4(2) per periode |
| Trial Balance | On-screen | Per business unit |

---

## 7. Decision Log

Semua keputusan yang telah di-lock:

| # | Topik | Keputusan |
|---|-------|-----------|
| 1 | Frontend stack | Next.js 14 + shadcn/ui + Tailwind CSS |
| 2 | Approval threshold | Rp 50.000.000 — configurable Super Admin |
| 3 | Approval levels | < 50jt = Manager · ≥ 50jt = Manager + Direktur |
| 4 | SO / Project link | Phase 1: reference_number (free text) · Phase 2: FK ke sales_orders |
| 5 | PPh 21 | Defer — masuk setelah HR domain selesai |
| 6 | Tax Phase 1 | PPN 11% + PPh 23 + PPh 4(2) |
| 7 | Report output | On-screen + PDF export + Excel export |
| 8 | Expense approval | Threshold sama — Rp 50jt (Manager / Manager + Direktur) |
| 9 | Accounting mode | 100% auto journal — no manual entry Phase 1 |
| 10 | Audit trail | Append-only via Laravel Observer |

---

## 8. Phase 2 Modules

| Module | Trigger | Keterangan |
|--------|---------|-----------|
| Budget & Planning | Setelah 6 bulan data Phase 1 | Budget per BU, actual vs budget, alert overspend |
| Project Finance | Setelah Sales domain dibangun | P&L per project, cost tracking per engagement |
| Tax Compliance Export | Parallel dengan Phase 2 | e-Faktur CSV/XML siap import ke DJP |
| PPh 21 — Payroll Tax | Setelah HR domain selesai | Input dari data slip gaji HR |

---

## 9. Out of Scope — Phase 1

- PPh 21 (gaji karyawan) — defer ke HR domain
- Sales Order integration — reference_number = free text proxy
- e-Faktur export ke DJP — Phase 2
- Budget vs actual tracking — Phase 2
- Project P&L — Phase 2
- Multi-currency — IDR only
- Mobile app
- Manual journal entry

---

## 10. Module Summary

| Phase | Module | Tables | Status |
|-------|--------|--------|--------|
| 1 | Finance — Cash Engine | accounts, transactions, transfers | ✅ Locked |
| 1 | AR — Accounts Receivable | invoices, invoice_items, invoice_payments, clients | ✅ Locked |
| 1 | AP — Accounts Payable | bills, bill_items, bill_payments, vendors | ✅ Locked |
| 1 | Accounting — Auto Journal | chart_of_accounts, journal_entries, journal_lines, journal_mapping_rules | ✅ Locked |
| 1 | Tax Engine | taxes, transaction_taxes, tax_periods | ✅ Locked |
| 1 | Approval Workflow | approval_flows, approval_steps, approval_thresholds | ✅ Locked |
| 1 | Expense & Petty Cash | expense_claims, expense_items, petty_cash_accounts | ✅ Locked |
| 1 | Audit Trail | activity_logs | ✅ Locked |
| 2 | Budget & Planning | budgets, budget_lines, budget_alerts | Phase 2 |
| 2 | Project Finance | projects, project_costs, project_revenue | Phase 2 |
| 2 | Tax Compliance Export | tax_export_jobs, efaktur_mappings, spt_periods | Phase 2 |
| 2 | PPh 21 — Payroll Tax | — (depend on HR domain) | Defer |

**Total Phase 1:** 8 modules · 28 tables  
**Total Phase 2:** 4 modules  
**Deferred:** 1 module (PPh 21 → HR domain)

---

## 11. Related Documents

| Document | File | Keterangan |
|----------|------|-----------|
| ERD Phase 1 | `docs/ERD_FAT_Phase1.md` | 28 tabel, semua kolom & relasi |
| API Contract | `docs/API_CONTRACT_FAT_Phase1.md` | 119 endpoints, request/response schema |
| Master Context | `docs/MASTER_CONTEXT.md` | Tech stack, conventions, global rules |
| Infra Agent Context | `docs/infra/AGENT_CONTEXT.md` | Docker, NGINX, PgBouncer, MinIO |
| Backend Agent Context | `docs/backend/AGENT_CONTEXT.md` | Laravel module structure, patterns |
| Frontend Agent Context | `docs/frontend/AGENT_CONTEXT.md` | Next.js, design system, pages |
| Copilot Agent Prompts | `docs/COPILOT_AGENT_PROMPTS.md` | Prompt planning untuk VS Code |
