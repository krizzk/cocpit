# ERD — FAT Domain Phase 1
**Project:** OMNITEK Internal ERP  
**Domain:** Finance · Accounting · Tax  
**Status:** LOCKED  
**Tables:** 28  
**Last Updated:** 2025

---

## Conventions

- All primary keys use `uuid` type
- All tables include `created_at` and `updated_at` (timestamp) unless noted
- `NN` = NOT NULL, `UNQ` = UNIQUE, `IDX` = INDEX, `PK` = Primary Key, `FK` = Foreign Key
- Monetary values use `decimal(18,2)` — supports up to 999 trillion IDR
- Polymorphic relations use `{name}_type varchar(50)` + `{name}_id uuid` pattern
- All enums defined per table in Business Rules section

---

## Module Index

| # | Module | Tables | Color Code |
|---|--------|--------|-----------|
| 1 | Finance (Cash Engine) | accounts, transactions, transfers | Core |
| 2 | AR (Accounts Receivable) | invoices, invoice_items, invoice_payments, clients | AR |
| 3 | AP (Accounts Payable) | bills, bill_items, bill_payments, vendors | AP |
| 4 | Accounting (Auto Journal) | chart_of_accounts, journal_entries, journal_lines, journal_mapping_rules | Accounting |
| 5 | Tax Engine | taxes, transaction_taxes, tax_periods | Tax |
| 6 | Approval Workflow | approval_flows, approval_steps, approval_thresholds | Approval |
| 7 | Expense & Petty Cash | expense_claims, expense_items, petty_cash_accounts | Expense |
| 8 | Audit Trail | activity_logs | Audit |
| 9 | Master Data | business_units, categories, users, roles, permissions, role_permissions | Master |

---

## Module 1 — Finance (Cash Engine)

> Single source of truth untuk semua pergerakan uang. AR/AP tidak menyimpan cash — semua payment harus create transaction di sini.

### Table: `accounts`

| Column | Type | Constraint | Notes |
|--------|------|-----------|-------|
| id | uuid | PK | |
| business_unit_id | uuid | FK, NN, IDX | → business_units.id |
| name | varchar(100) | NN | |
| type | enum | NN | cash \| bank \| petty_cash \| virtual |
| balance | decimal(18,2) | NN | Updated via service layer after every transaction |
| currency | char(3) | | Default: IDR |
| is_active | boolean | | Default: true |
| created_at | timestamp | | |
| updated_at | timestamp | | |

### Table: `transactions`

| Column | Type | Constraint | Notes |
|--------|------|-----------|-------|
| id | uuid | PK | |
| account_id | uuid | FK, NN, IDX | → accounts.id |
| business_unit_id | uuid | FK, NN, IDX | → business_units.id |
| category_id | uuid | FK, NN | → categories.id |
| type | enum | NN | in \| out |
| amount | decimal(18,2) | NN | |
| reference_type | varchar(50) | IDX | Polymorphic: invoice_payment \| bill_payment \| expense_claim \| transfer |
| reference_id | uuid | IDX | Polymorphic ID |
| description | text | | |
| transacted_at | timestamp | NN | |
| created_by | uuid | FK, NN | → users.id |
| created_at | timestamp | | |
| updated_at | timestamp | | |

### Table: `transfers`

| Column | Type | Constraint | Notes |
|--------|------|-----------|-------|
| id | uuid | PK | |
| from_account_id | uuid | FK, NN | → accounts.id |
| to_account_id | uuid | FK, NN | → accounts.id |
| from_transaction_id | uuid | FK, NN | → transactions.id (type=out) |
| to_transaction_id | uuid | FK, NN | → transactions.id (type=in) |
| amount | decimal(18,2) | NN | |
| note | text | | |
| created_by | uuid | FK, NN | → users.id |
| transferred_at | timestamp | NN | |
| created_at | timestamp | | |

**Business Rules — Finance:**
- `accounts.type` enum: `cash | bank | petty_cash | virtual`
- `transactions.reference_type` polymorphic: `invoice_payment | bill_payment | expense_claim | transfer`
- `accounts.balance` di-update via service layer setelah setiap transaction — tidak dihitung on-the-fly
- Transfer selalu create 2 transactions: satu `out` di from_account, satu `in` di to_account
- Tidak ada direct debit/credit ke accounts — semua harus lewat transactions

---

## Module 2 — AR (Accounts Receivable)

> Invoice management ke client. OMNITEK project-based — invoice di-link ke reference_number sebagai SO proxy (Phase 1). FK ke sales_orders ditambahkan di Phase 2.

### Table: `invoices`

| Column | Type | Constraint | Notes |
|--------|------|-----------|-------|
| id | uuid | PK | |
| invoice_number | varchar(50) | NN, UNQ | Auto-generated: INV-{YYYY}-{XXXXX} |
| business_unit_id | uuid | FK, NN, IDX | → business_units.id |
| client_id | uuid | FK, NN, IDX | → clients.id |
| reference_number | varchar(100) | IDX | SO proxy — free text Phase 1, FK ke sales_orders Phase 2 |
| status | enum | NN, IDX | draft \| pending_approval \| approved \| sent \| partial \| paid \| overdue \| cancelled |
| issue_date | date | NN | |
| due_date | date | NN | |
| subtotal | decimal(18,2) | NN | Sum of invoice_items.total before tax |
| tax_amount | decimal(18,2) | | Sum of all taxes |
| total_amount | decimal(18,2) | NN | subtotal + tax_amount |
| paid_amount | decimal(18,2) | | Default: 0 |
| notes | text | | |
| created_by | uuid | FK, NN | → users.id |
| created_at | timestamp | | |
| updated_at | timestamp | | |

### Table: `invoice_items`

| Column | Type | Constraint | Notes |
|--------|------|-----------|-------|
| id | uuid | PK | |
| invoice_id | uuid | FK, NN, IDX | → invoices.id |
| tax_id | uuid | FK, IDX | → taxes.id (nullable) |
| description | text | NN | |
| quantity | decimal(10,2) | NN | |
| unit_price | decimal(18,2) | NN | |
| tax_rate | decimal(5,2) | | Snapshot dari taxes.rate saat invoice dibuat |
| tax_amount | decimal(18,2) | | Calculated: quantity × unit_price × tax_rate |
| total | decimal(18,2) | NN | quantity × unit_price + tax_amount |
| sort_order | smallint | | Display order |
| created_at | timestamp | | |

### Table: `invoice_payments`

| Column | Type | Constraint | Notes |
|--------|------|-----------|-------|
| id | uuid | PK | |
| invoice_id | uuid | FK, NN, IDX | → invoices.id |
| transaction_id | uuid | FK, NN | → transactions.id |
| account_id | uuid | FK, NN | → accounts.id (cash destination) |
| amount | decimal(18,2) | NN | |
| payment_method | enum | NN | transfer \| cash \| giro \| cheque |
| payment_date | date | NN | |
| reference_no | varchar(100) | | Nomor bukti transfer / kwitansi |
| created_by | uuid | FK, NN | → users.id |
| created_at | timestamp | | |

### Table: `clients`

| Column | Type | Constraint | Notes |
|--------|------|-----------|-------|
| id | uuid | PK | |
| name | varchar(200) | NN | |
| npwp | varchar(20) | UNQ | Nullable — not all clients have NPWP |
| address | text | | |
| email | varchar(150) | | |
| phone | varchar(30) | | |
| is_pkp | boolean | | PKP = Pengusaha Kena Pajak (affects PPN) |
| is_active | boolean | | Default: true |
| created_at | timestamp | | |
| updated_at | timestamp | | |

**Business Rules — AR:**
- `invoices.status` flow: `draft` → `pending_approval` → `approved` → `sent` → `partial|paid`
- Invoice harus melalui approval sebelum bisa di-`sent`. Status `approved` → `sent` hanya setelah approval flow selesai
- Saat invoice_payment dibuat: auto-update `invoices.paid_amount`, ubah status ke `partial` atau `paid`
- `partial` = paid_amount > 0 AND paid_amount < total_amount
- `paid` = paid_amount >= total_amount
- `overdue` = due_date terlewat AND status bukan paid/cancelled — di-set via scheduled job

---

## Module 3 — AP (Accounts Payable)

> Bill dari vendor hardware, subkontraktor, dan biaya operasional. PPh 23 otomatis dipotong untuk vendor subkontraktor.

### Table: `bills`

| Column | Type | Constraint | Notes |
|--------|------|-----------|-------|
| id | uuid | PK | |
| bill_number | varchar(50) | NN, UNQ | Auto-generated: BILL-{YYYY}-{XXXXX} |
| vendor_id | uuid | FK, NN, IDX | → vendors.id |
| business_unit_id | uuid | FK, NN, IDX | → business_units.id |
| reference_number | varchar(100) | IDX | SO/PO proxy — free text Phase 1 |
| status | enum | NN, IDX | draft \| pending_approval \| approved \| partial \| paid \| cancelled |
| bill_date | date | NN | |
| due_date | date | NN | |
| subtotal | decimal(18,2) | NN | |
| tax_amount | decimal(18,2) | | |
| total_amount | decimal(18,2) | NN | |
| paid_amount | decimal(18,2) | | Default: 0 |
| notes | text | | |
| created_by | uuid | FK, NN | → users.id |
| created_at | timestamp | | |
| updated_at | timestamp | | |

### Table: `bill_items`

| Column | Type | Constraint | Notes |
|--------|------|-----------|-------|
| id | uuid | PK | |
| bill_id | uuid | FK, NN, IDX | → bills.id |
| tax_id | uuid | FK, IDX | → taxes.id (nullable) |
| category_id | uuid | FK, NN | → categories.id |
| description | text | NN | |
| quantity | decimal(10,2) | NN | |
| unit_price | decimal(18,2) | NN | |
| tax_rate | decimal(5,2) | | Snapshot dari taxes.rate |
| tax_amount | decimal(18,2) | | |
| total | decimal(18,2) | NN | |
| created_at | timestamp | | |

### Table: `bill_payments`

| Column | Type | Constraint | Notes |
|--------|------|-----------|-------|
| id | uuid | PK | |
| bill_id | uuid | FK, NN, IDX | → bills.id |
| transaction_id | uuid | FK, NN | → transactions.id |
| account_id | uuid | FK, NN | → accounts.id (cash source) |
| amount | decimal(18,2) | NN | |
| payment_method | enum | NN | transfer \| cash \| giro \| cheque |
| payment_date | date | NN | |
| reference_no | varchar(100) | | |
| created_by | uuid | FK, NN | → users.id |
| created_at | timestamp | | |

### Table: `vendors`

| Column | Type | Constraint | Notes |
|--------|------|-----------|-------|
| id | uuid | PK | |
| name | varchar(200) | NN | |
| npwp | varchar(20) | UNQ | |
| vendor_type | enum | NN | hardware_supplier \| subcontractor \| operational \| other |
| address | text | | |
| email | varchar(150) | | |
| phone | varchar(30) | | |
| bank_account | varchar(50) | | |
| bank_name | varchar(100) | | |
| is_pkp | boolean | | Affects PPN on bills |
| is_active | boolean | | Default: true |
| created_at | timestamp | | |
| updated_at | timestamp | | |

**Business Rules — AP:**
- `bills.status` flow: `draft` → `pending_approval` → `approved` → `partial|paid`
- `vendor_type = subcontractor` → PPh 23 (2%) otomatis dipotong saat bill_payment
- PPh 23 yang dipotong harus create separate transaction di Cash Engine sebagai hutang pajak
- Bill harus melalui approval sebelum bisa dibayar

---

## Module 4 — Accounting (Auto Journal)

> 100% event-driven via mapping rules. Tidak ada manual journal entry di Phase 1. Setiap financial event trigger journal entry otomatis.

### Table: `chart_of_accounts`

| Column | Type | Constraint | Notes |
|--------|------|-----------|-------|
| id | uuid | PK | |
| parent_id | uuid | FK, IDX | → chart_of_accounts.id (self-referential, nullable) |
| code | varchar(20) | NN, UNQ | e.g., 1-1001 |
| name | varchar(150) | NN | |
| type | enum | NN | asset \| liability \| equity \| revenue \| expense |
| normal_balance | enum | NN | debit \| credit |
| is_active | boolean | | Default: true |
| level | smallint | | Tree depth: 1=root, 2=group, 3=detail |
| created_at | timestamp | | |
| updated_at | timestamp | | |

### Table: `journal_entries`

| Column | Type | Constraint | Notes |
|--------|------|-----------|-------|
| id | uuid | PK | |
| entry_number | varchar(50) | NN, UNQ | Auto-generated: JE-{YYYY}-{XXXXX} |
| reference_type | varchar(50) | IDX | Polymorphic: invoice \| bill \| expense_claim \| transfer |
| reference_id | uuid | IDX | Polymorphic ID |
| business_unit_id | uuid | FK, NN | → business_units.id |
| entry_date | date | NN | |
| description | text | NN | |
| total_debit | decimal(18,2) | NN | Must equal total_credit |
| total_credit | decimal(18,2) | NN | Must equal total_debit |
| created_by | uuid | FK, NN | → users.id (system user for auto entries) |
| created_at | timestamp | | |

### Table: `journal_lines`

| Column | Type | Constraint | Notes |
|--------|------|-----------|-------|
| id | uuid | PK | |
| journal_entry_id | uuid | FK, NN, IDX | → journal_entries.id |
| coa_id | uuid | FK, NN, IDX | → chart_of_accounts.id |
| debit | decimal(18,2) | | Default: 0 |
| credit | decimal(18,2) | | Default: 0 |
| description | text | | |
| sort_order | smallint | | |
| created_at | timestamp | | |

### Table: `journal_mapping_rules`

| Column | Type | Constraint | Notes |
|--------|------|-----------|-------|
| id | uuid | PK | |
| event_type | varchar(100) | NN, IDX | e.g., invoice.paid, bill.approved, expense.reimbursed |
| debit_coa_id | uuid | FK, NN | → chart_of_accounts.id |
| credit_coa_id | uuid | FK, NN | → chart_of_accounts.id |
| description | varchar(200) | | |
| is_active | boolean | | Default: true |
| updated_by | uuid | FK | → users.id |
| updated_at | timestamp | | |

**Business Rules — Accounting:**
- `chart_of_accounts.type` enum: `asset | liability | equity | revenue | expense`
- `event_type` contoh: `invoice.created | invoice.paid | bill.paid | expense.approved | transfer.created`
- Constraint hard: `total_debit = total_credit`. Jika tidak balance → journal entry ditolak, exception dilempar
- Journal entries bersifat **immutable** — tidak bisa di-UPDATE atau DELETE. Koreksi via reversal entry baru
- Auto journal dipanggil via Laravel Event listener setiap kali financial event terjadi

---

## Module 5 — Tax Engine

> PPN 11%, PPh 23 (subkontraktor/jasa), PPh 4(2) (sewa). PPh 21 di-defer ke Phase 2 setelah HR domain selesai.

### Table: `taxes`

| Column | Type | Constraint | Notes |
|--------|------|-----------|-------|
| id | uuid | PK | |
| code | varchar(20) | NN, UNQ | e.g., PPN-11, PPH23, PPH42 |
| name | varchar(100) | NN | |
| type | enum | NN | ppn \| pph_23 \| pph_4_2 |
| rate | decimal(5,2) | NN | e.g., 11.00, 2.00 |
| is_inclusive | boolean | | PPN inclusive = harga sudah termasuk pajak |
| is_withholding | boolean | | true = dipotong dari pembayaran (PPh 23, PPh 4(2)) |
| applies_to | enum | | sales \| purchase \| both |
| is_active | boolean | | Default: true |
| created_at | timestamp | | |
| updated_at | timestamp | | |

### Table: `transaction_taxes`

| Column | Type | Constraint | Notes |
|--------|------|-----------|-------|
| id | uuid | PK | |
| tax_id | uuid | FK, NN | → taxes.id |
| taxable_type | varchar(50) | NN, IDX | Polymorphic: invoice_item \| bill_item |
| taxable_id | uuid | NN, IDX | Polymorphic ID |
| base_amount | decimal(18,2) | NN | Amount before tax |
| rate_applied | decimal(5,2) | NN | Snapshot rate at time of transaction |
| tax_amount | decimal(18,2) | NN | Calculated tax |
| period | char(7) | IDX | Format: YYYY-MM (e.g., 2025-03) |
| created_at | timestamp | | |

### Table: `tax_periods`

| Column | Type | Constraint | Notes |
|--------|------|-----------|-------|
| id | uuid | PK | |
| period | char(7) | NN, UNQ | Format: YYYY-MM |
| tax_type | enum | NN | ppn \| pph_23 \| pph_4_2 |
| total_base | decimal(18,2) | | Aggregated base amount |
| total_tax | decimal(18,2) | | Aggregated tax amount |
| status | enum | IDX | open \| closed \| reported |
| closed_at | timestamp | | |
| closed_by | uuid | FK | → users.id |
| created_at | timestamp | | |
| updated_at | timestamp | | |

**Business Rules — Tax:**
- `taxes.type` enum Phase 1: `ppn | pph_23 | pph_4_2` — PPh 21 ditambahkan di Phase 2
- `is_withholding = true` → pajak dipotong dari pembayaran, harus create separate transaction di Cash Engine
- `period` format `YYYY-MM` — composite unique index pada `(period, tax_type)`
- `tax_periods.status = closed` → tidak bisa tambah transaksi baru untuk periode tersebut
- `rate_applied` di transaction_taxes adalah snapshot — jika rate berubah, transaksi lama tidak terpengaruh

---

## Module 6 — Approval Workflow

> 2-level approval dengan threshold Rp 50.000.000. Berlaku untuk Invoice, Bill, dan Expense Claim. Configurable via Super Admin.

### Table: `approval_flows`

| Column | Type | Constraint | Notes |
|--------|------|-----------|-------|
| id | uuid | PK | |
| approvable_type | varchar(50) | NN, IDX | Polymorphic: invoice \| bill \| expense_claim |
| approvable_id | uuid | NN, IDX | Polymorphic ID |
| status | enum | NN, IDX | pending \| approved \| rejected \| cancelled |
| current_level | smallint | | Current approval level (1 or 2) |
| total_levels | smallint | | Determined by threshold at submission time |
| amount | decimal(18,2) | NN | Snapshot amount at submission |
| submitted_by | uuid | FK, NN | → users.id |
| submitted_at | timestamp | | |
| completed_at | timestamp | | |
| created_at | timestamp | | |
| updated_at | timestamp | | |

### Table: `approval_steps`

| Column | Type | Constraint | Notes |
|--------|------|-----------|-------|
| id | uuid | PK | |
| approval_flow_id | uuid | FK, NN, IDX | → approval_flows.id |
| level | smallint | NN | 1 = Finance Manager, 2 = Director |
| approver_id | uuid | FK, NN | → users.id |
| status | enum | NN, IDX | pending \| approved \| rejected \| delegated |
| action | enum | IDX | approve \| reject \| delegate |
| notes | text | | Required jika action = reject |
| acted_at | timestamp | | |
| created_at | timestamp | | |

### Table: `approval_thresholds`

| Column | Type | Constraint | Notes |
|--------|------|-----------|-------|
| id | uuid | PK | |
| document_type | enum | NN | invoice \| bill \| expense_claim |
| min_amount | decimal(18,2) | | 0 for first tier |
| max_amount | decimal(18,2) | | NULL = no upper limit |
| required_levels | smallint | NN | 1 or 2 |
| level_1_role | varchar(50) | | finance_manager |
| level_2_role | varchar(50) | | director (only if required_levels = 2) |
| updated_by | uuid | FK | → users.id |
| updated_at | timestamp | | |

**Business Rules — Approval:**
- Default OMNITEK: amount < 50.000.000 → `required_levels = 1` (Finance Manager only)
- Default OMNITEK: amount ≥ 50.000.000 → `required_levels = 2` (Finance Manager + Director)
- Jika step direject → `approval_flows.status = rejected`, document status kembali ke `draft`
- `notes` wajib diisi jika action = reject
- Setiap action di approval_steps harus tercatat di activity_logs (audit trail)
- Composite unique index pada `(approvable_type, approvable_id)` — satu dokumen hanya boleh punya satu active approval flow

---

## Module 7 — Expense & Petty Cash

> Biaya operasional rutin dan biaya lapangan teknisi. Threshold approval sama dengan Invoice/Bill: < 50jt = Manager, ≥ 50jt = Manager + Director.

### Table: `expense_claims`

| Column | Type | Constraint | Notes |
|--------|------|-----------|-------|
| id | uuid | PK | |
| claim_number | varchar(50) | NN, UNQ | Auto-generated: EXP-{YYYY}-{XXXXX} |
| claimant_id | uuid | FK, NN, IDX | → users.id |
| business_unit_id | uuid | FK, NN | → business_units.id |
| category_id | uuid | FK, NN | → categories.id |
| status | enum | NN, IDX | draft \| pending_approval \| approved \| rejected \| reimbursed |
| claim_date | date | NN | |
| total_amount | decimal(18,2) | NN | Sum of expense_items.amount |
| description | text | | |
| reimbursed_via | uuid | FK | → transactions.id (nullable until reimbursed) |
| reimbursed_at | timestamp | | |
| created_at | timestamp | | |
| updated_at | timestamp | | |

### Table: `expense_items`

| Column | Type | Constraint | Notes |
|--------|------|-----------|-------|
| id | uuid | PK | |
| expense_claim_id | uuid | FK, NN, IDX | → expense_claims.id |
| description | varchar(200) | NN | |
| amount | decimal(18,2) | NN | |
| receipt_url | varchar(500) | | MinIO path: expenses/{year}/{month}/{filename} |
| expense_date | date | NN | |
| created_at | timestamp | | |

### Table: `petty_cash_accounts`

| Column | Type | Constraint | Notes |
|--------|------|-----------|-------|
| id | uuid | PK | |
| account_id | uuid | FK, NN | → accounts.id (type = petty_cash) |
| business_unit_id | uuid | FK, NN | → business_units.id |
| custodian_id | uuid | FK, NN | → users.id (pemegang kas) |
| name | varchar(100) | NN | |
| ceiling_amount | decimal(18,2) | NN | Batas maksimum saldo |
| current_balance | decimal(18,2) | NN | Mirrored dari accounts.balance |
| is_active | boolean | | Default: true |
| created_at | timestamp | | |
| updated_at | timestamp | | |

**Business Rules — Expense:**
- `expense_claims.status` flow: `draft` → `pending_approval` → `approved` → `reimbursed`
- Setelah approved → reimbursement via Cash Engine transaction. `reimbursed_via` = transaction.id
- `receipt_url` wajib untuk setiap expense_item — upload ke MinIO
- Petty cash replenishment alert: ketika `current_balance` turun ke ≤ 20% `ceiling_amount` → notifikasi ke Finance Manager
- `petty_cash_accounts.current_balance` di-sync dari `accounts.balance` — tidak boleh berbeda

---

## Module 8 — Audit Trail

> Immutable log semua mutasi finansial. Append-only — tidak ada UPDATE atau DELETE.

### Table: `activity_logs`

| Column | Type | Constraint | Notes |
|--------|------|-----------|-------|
| id | uuid | PK | |
| user_id | uuid | FK, NN, IDX | → users.id |
| event | varchar(100) | NN, IDX | e.g., invoice.created, invoice.approved, bill.paid |
| auditable_type | varchar(50) | NN, IDX | Model name: Invoice \| Bill \| ExpenseClaim \| Transfer |
| auditable_id | uuid | NN, IDX | Model ID |
| old_values | jsonb | | Field values before change (null for create events) |
| new_values | jsonb | | Field values after change (null for delete events) |
| ip_address | inet | | Client IP |
| user_agent | text | | |
| created_at | timestamp | NN, IDX | No updated_at — append only |

**Business Rules — Audit Trail:**
- Tabel **append-only**: tidak ada UPDATE atau DELETE yang diizinkan di application layer
- `event` naming convention: `{model}.{action}` — e.g., `invoice.created | invoice.approved | bill.paid | expense.rejected`
- `old_values` / `new_values` menyimpan JSON snapshot field yang berubah — gunakan JSONB untuk query flexibility
- Implementasi via **Laravel Observer** pada semua model finansial
- Composite index pada `(auditable_type, auditable_id, created_at)` untuk query history per dokumen
- Composite index pada `(user_id, created_at)` untuk query activity per user

---

## Module 9 — Master Data

> Shared reference tables yang digunakan oleh semua modul.

### Table: `business_units`

| Column | Type | Constraint | Notes |
|--------|------|-----------|-------|
| id | uuid | PK | |
| code | varchar(20) | NN, UNQ | SI \| DS \| MS |
| name | varchar(100) | NN | |
| is_active | boolean | | Default: true |
| created_at | timestamp | | |
| updated_at | timestamp | | |

**Seed data Phase 1:**
- `SI` → System Integrator
- `DS` → Digital Service
- `MS` → Managed Service

### Table: `categories`

| Column | Type | Constraint | Notes |
|--------|------|-----------|-------|
| id | uuid | PK | |
| parent_id | uuid | FK, IDX | → categories.id (self-referential, nullable) |
| name | varchar(100) | NN | |
| type | enum | NN | income \| expense \| asset \| liability |
| coa_id | uuid | FK, IDX | → chart_of_accounts.id (for auto journal mapping) |
| is_active | boolean | | Default: true |
| created_at | timestamp | | |
| updated_at | timestamp | | |

### Table: `users`

| Column | Type | Constraint | Notes |
|--------|------|-----------|-------|
| id | uuid | PK | |
| name | varchar(150) | NN | |
| email | varchar(150) | NN, UNQ | |
| password | varchar(255) | NN | bcrypt hashed |
| role_id | uuid | FK, NN | → roles.id |
| business_unit_id | uuid | FK | → business_units.id (nullable = access all) |
| is_active | boolean | | Default: true |
| last_login_at | timestamp | | |
| created_at | timestamp | | |
| updated_at | timestamp | | |

### Table: `roles`

| Column | Type | Constraint | Notes |
|--------|------|-----------|-------|
| id | uuid | PK | |
| name | varchar(50) | NN, UNQ | |
| description | varchar(200) | | |
| created_at | timestamp | | |
| updated_at | timestamp | | |

**Seed data Phase 1:**
- `super_admin` — full access, dapat ubah thresholds
- `finance_manager` — approve level 1, akses semua modul finance
- `finance_staff` — create/edit draft, submit for approval
- `director` — approve level 2 only
- `viewer` — read-only semua modul

### Table: `permissions`

| Column | Type | Constraint | Notes |
|--------|------|-----------|-------|
| id | uuid | PK | |
| name | varchar(100) | NN, UNQ | e.g., invoices.create, invoices.approve |
| module | varchar(50) | IDX | e.g., ar, ap, accounting, tax |
| description | varchar(200) | | |
| created_at | timestamp | | |

### Table: `role_permissions` (pivot)

| Column | Type | Constraint | Notes |
|--------|------|-----------|-------|
| role_id | uuid | FK, NN | → roles.id |
| permission_id | uuid | FK, NN | → permissions.id |
| created_at | timestamp | | |

**Primary key:** composite `(role_id, permission_id)`

**Business Rules — Master Data:**
- `categories.coa_id` → link ke COA untuk auto journal mapping. Kategori tanpa COA tidak bisa digunakan di transaksi
- User dengan `business_unit_id = NULL` dapat akses semua business unit (untuk super_admin dan director)
- Permission naming: `{module}.{action}` — e.g., `ar.invoices.create | ap.bills.approve | accounting.journal.view`

---

## Relationships Summary

### Core Relations

```
business_units          ← accounts (1:N)
business_units          ← transactions (1:N)
business_units          ← invoices (1:N)
business_units          ← bills (1:N)
business_units          ← expense_claims (1:N)
business_units          ← journal_entries (1:N)
business_units          ← petty_cash_accounts (1:N)

accounts                ← transactions (1:N)
accounts                ← invoice_payments (1:N)
accounts                ← bill_payments (1:N)
accounts                ← petty_cash_accounts (1:1)

transactions            ← transfers.from_transaction_id (1:1)
transactions            ← transfers.to_transaction_id (1:1)
```

### AR Relations

```
clients                 ← invoices (1:N)
invoices                ← invoice_items (1:N)
invoices                ← invoice_payments (1:N)
taxes                   ← invoice_items (1:N)
invoice_payments        → transactions (N:1)
```

### AP Relations

```
vendors                 ← bills (1:N)
bills                   ← bill_items (1:N)
bills                   ← bill_payments (1:N)
taxes                   ← bill_items (1:N)
categories              ← bill_items (1:N)
bill_payments           → transactions (N:1)
```

### Accounting Relations

```
chart_of_accounts       ← chart_of_accounts.parent_id (self, 1:N)
chart_of_accounts       ← journal_lines (1:N)
chart_of_accounts       ← journal_mapping_rules.debit_coa_id (1:N)
chart_of_accounts       ← journal_mapping_rules.credit_coa_id (1:N)
journal_entries         ← journal_lines (1:N)
categories              ← categories.parent_id (self, 1:N)
categories              → chart_of_accounts (N:1)
```

### Approval Relations (Polymorphic)

```
invoices                ← approval_flows (approvable_type='invoice', 1:1 active)
bills                   ← approval_flows (approvable_type='bill', 1:1 active)
expense_claims          ← approval_flows (approvable_type='expense_claim', 1:1 active)
approval_flows          ← approval_steps (1:N, max 2)
users                   ← approval_steps.approver_id (1:N)
```

### Audit Relations (Polymorphic)

```
invoices                ← activity_logs (auditable_type='Invoice')
bills                   ← activity_logs (auditable_type='Bill')
expense_claims          ← activity_logs (auditable_type='ExpenseClaim')
transfers               ← activity_logs (auditable_type='Transfer')
users                   ← activity_logs.user_id (1:N)
```

### RBAC Relations

```
roles                   ← users (1:N)
roles                   ↔ permissions (N:N via role_permissions)
users                   → business_units (N:1, nullable)
```

---

## Indexes Summary

### Critical Indexes untuk Performance

```sql
-- High-frequency queries
CREATE INDEX idx_transactions_account_date ON transactions(account_id, transacted_at);
CREATE INDEX idx_transactions_ref ON transactions(reference_type, reference_id);
CREATE INDEX idx_invoices_status_due ON invoices(status, due_date);
CREATE INDEX idx_invoices_business_unit ON invoices(business_unit_id, status);
CREATE INDEX idx_bills_vendor_status ON bills(vendor_id, status);
CREATE INDEX idx_activity_logs_auditable ON activity_logs(auditable_type, auditable_id, created_at);
CREATE INDEX idx_activity_logs_user ON activity_logs(user_id, created_at);
CREATE INDEX idx_approval_flows_approvable ON approval_flows(approvable_type, approvable_id);
CREATE INDEX idx_transaction_taxes_period ON transaction_taxes(period, taxable_type);
CREATE INDEX idx_journal_entries_ref ON journal_entries(reference_type, reference_id);

-- Unique constraints
CREATE UNIQUE INDEX uq_invoices_number ON invoices(invoice_number);
CREATE UNIQUE INDEX uq_bills_number ON bills(bill_number);
CREATE UNIQUE INDEX uq_tax_period_type ON tax_periods(period, tax_type);
CREATE UNIQUE INDEX uq_approval_flow_active ON approval_flows(approvable_type, approvable_id) WHERE status = 'pending';
```

---

## Enum Master List

```
accounts.type:              cash | bank | petty_cash | virtual
transactions.type:          in | out
invoices.status:            draft | pending_approval | approved | sent | partial | paid | overdue | cancelled
bills.status:               draft | pending_approval | approved | partial | paid | cancelled
expense_claims.status:      draft | pending_approval | approved | rejected | reimbursed
approval_flows.status:      pending | approved | rejected | cancelled
approval_steps.status:      pending | approved | rejected | delegated
approval_steps.action:      approve | reject | delegate
approval_thresholds.document_type: invoice | bill | expense_claim
taxes.type:                 ppn | pph_23 | pph_4_2
taxes.applies_to:           sales | purchase | both
tax_periods.status:         open | closed | reported
chart_of_accounts.type:     asset | liability | equity | revenue | expense
chart_of_accounts.normal_balance: debit | credit
categories.type:            income | expense | asset | liability
vendors.vendor_type:        hardware_supplier | subcontractor | operational | other
payment_method:             transfer | cash | giro | cheque
```

---

## Notes for Backend Agent

1. **UUID generation:** Gunakan `Str::uuid()` Laravel atau PostgreSQL `gen_random_uuid()` — jangan auto-increment integer untuk financial data
2. **Polymorphic conventions:** Laravel morphMap di `AppServiceProvider` untuk map string ke class — `'invoice' => Invoice::class`
3. **Decimal precision:** Semua monetary field `decimal(18,2)` — jangan gunakan float/double untuk currency
4. **Soft deletes:** Tidak digunakan di tabel finansial — data finansial tidak boleh dihapus, hanya di-cancel/reversed
5. **Timestamps:** Semua tabel punya `created_at` dan `updated_at` kecuali `activity_logs` (hanya `created_at` — append-only)
6. **Auto journal:** Implementasi via Laravel Events — setiap model finansial dispatch event, listener handle journal creation
7. **Balance update:** `accounts.balance` update via database transaction dengan `SELECT FOR UPDATE` untuk prevent race condition
8. **Migration order:** Master Data → Finance → AR/AP → Accounting → Tax → Approval → Expense → Audit
