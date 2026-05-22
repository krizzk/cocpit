# API Contract — FAT Domain Phase 1
**Project:** OMNITEK Internal ERP  
**Domain:** Finance · Accounting · Tax  
**Base URL:** `/api/v1`  
**Auth:** Laravel Sanctum — Bearer Token  
**Status:** LOCKED  
**Last Updated:** 2025

---

## Global Conventions

### Request Headers
```
Authorization: Bearer {token}
Content-Type: application/json
Accept: application/json
X-Business-Unit: {business_unit_code}   (optional — filter scope)
```

### Response Envelope
```json
{
  "success": true,
  "message": "string",
  "data": {},
  "meta": {
    "page": 1,
    "per_page": 15,
    "total": 100,
    "last_page": 7
  }
}
```

### Error Response
```json
{
  "success": false,
  "message": "string",
  "errors": {
    "field_name": ["validation message"]
  },
  "code": "ERROR_CODE"
}
```

### HTTP Status Codes
| Code | Meaning |
|------|---------|
| 200 | OK |
| 201 | Created |
| 204 | No Content (delete) |
| 400 | Bad Request |
| 401 | Unauthenticated |
| 403 | Forbidden (no permission) |
| 404 | Not Found |
| 422 | Validation Error |
| 409 | Conflict (e.g. duplicate) |
| 500 | Server Error |

### Pagination Query Params
```
?page=1&per_page=15&sort=created_at&direction=desc
```

### Common Error Codes
```
UNAUTHENTICATED        — token missing or invalid
FORBIDDEN              — role tidak punya permission
NOT_FOUND              — resource tidak ditemukan
VALIDATION_ERROR       — request payload tidak valid
ALREADY_EXISTS         — duplicate unique field
INVALID_STATUS         — status transition tidak valid
APPROVAL_REQUIRED      — dokumen belum di-approve
PERIOD_CLOSED          — tax period sudah ditutup
INSUFFICIENT_BALANCE   — saldo akun tidak cukup
JOURNAL_IMBALANCED     — debit ≠ credit
```

---

## Module Index

| # | Module | Prefix | Endpoints |
|---|--------|--------|-----------|
| 1 | Auth | `/auth` | 4 |
| 2 | Finance | `/finance` | 12 |
| 3 | AR | `/ar` | 16 |
| 4 | AP | `/ap` | 16 |
| 5 | Accounting | `/accounting` | 10 |
| 6 | Tax | `/tax` | 10 |
| 7 | Approval | `/approvals` | 8 |
| 8 | Expense | `/expenses` | 12 |
| 9 | Audit | `/audit` | 3 |
| 10 | Master Data | `/master` | 20 |
| 11 | Reports | `/reports` | 8 |

---

## Module 1 — Auth

### POST `/api/v1/auth/login`
**Permission:** Public

**Request:**
```json
{
  "email": "string|required|email",
  "password": "string|required"
}
```

**Response 200:**
```json
{
  "success": true,
  "data": {
    "token": "1|abc123...",
    "token_type": "Bearer",
    "user": {
      "id": "uuid",
      "name": "string",
      "email": "string",
      "role": {
        "id": "uuid",
        "name": "finance_manager"
      },
      "business_unit": {
        "id": "uuid",
        "code": "SI",
        "name": "System Integrator"
      },
      "permissions": ["ar.invoices.create", "ar.invoices.approve"]
    }
  }
}
```

**Error 401:**
```json
{ "success": false, "message": "Invalid credentials", "code": "UNAUTHENTICATED" }
```

---

### POST `/api/v1/auth/logout`
**Permission:** Authenticated

**Response 200:**
```json
{ "success": true, "message": "Logged out successfully" }
```

---

### GET `/api/v1/auth/me`
**Permission:** Authenticated

**Response 200:** Same as login `data.user`

---

### POST `/api/v1/auth/refresh`
**Permission:** Authenticated

**Response 200:**
```json
{
  "success": true,
  "data": { "token": "2|xyz456..." }
}
```

---

## Module 2 — Finance (Cash Engine)

### GET `/api/v1/finance/accounts`
**Permission:** `finance.accounts.view`

**Query Params:**
```
?type=cash|bank|petty_cash|virtual
&business_unit_id=uuid
&is_active=true
```

**Response 200:**
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "name": "Kas Utama SI",
      "type": "cash",
      "balance": 50000000.00,
      "currency": "IDR",
      "is_active": true,
      "business_unit": { "id": "uuid", "code": "SI", "name": "System Integrator" }
    }
  ]
}
```

---

### POST `/api/v1/finance/accounts`
**Permission:** `finance.accounts.create`

**Request:**
```json
{
  "business_unit_id": "uuid|required",
  "name": "string|required|max:100",
  "type": "enum(cash,bank,petty_cash,virtual)|required",
  "currency": "string|size:3",
  "opening_balance": "numeric|min:0"
}
```

**Response 201:**
```json
{
  "success": true,
  "message": "Account created",
  "data": { "id": "uuid", "name": "...", "balance": 0.00, ... }
}
```

---

### GET `/api/v1/finance/accounts/{id}`
**Permission:** `finance.accounts.view`

**Response 200:** Single account object with full detail

---

### PATCH `/api/v1/finance/accounts/{id}`
**Permission:** `finance.accounts.update`

**Request:**
```json
{
  "name": "string|max:100",
  "is_active": "boolean"
}
```

> Note: `type` dan `business_unit_id` tidak bisa diubah setelah ada transaksi

---

### GET `/api/v1/finance/transactions`
**Permission:** `finance.transactions.view`

**Query Params:**
```
?account_id=uuid
&business_unit_id=uuid
&type=in|out
&reference_type=invoice_payment|bill_payment|expense_claim|transfer
&date_from=YYYY-MM-DD
&date_to=YYYY-MM-DD
&page=1&per_page=15
```

**Response 200:**
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "account": { "id": "uuid", "name": "Kas Utama SI" },
      "business_unit": { "code": "SI" },
      "category": { "id": "uuid", "name": "Pendapatan Proyek" },
      "type": "in",
      "amount": 50000000.00,
      "reference_type": "invoice_payment",
      "reference_id": "uuid",
      "description": "Payment INV-2025-00001",
      "transacted_at": "2025-03-01T10:00:00Z",
      "created_by": { "id": "uuid", "name": "Andi Finance" }
    }
  ],
  "meta": { "page": 1, "per_page": 15, "total": 45 }
}
```

---

### GET `/api/v1/finance/transactions/{id}`
**Permission:** `finance.transactions.view`

**Response 200:** Single transaction with full detail

---

### GET `/api/v1/finance/accounts/{id}/statement`
**Permission:** `finance.accounts.view`

**Query Params:**
```
?date_from=YYYY-MM-DD&date_to=YYYY-MM-DD
```

**Response 200:**
```json
{
  "success": true,
  "data": {
    "account": { "id": "uuid", "name": "Kas Utama SI" },
    "opening_balance": 10000000.00,
    "closing_balance": 35000000.00,
    "total_in": 50000000.00,
    "total_out": 25000000.00,
    "transactions": [...]
  }
}
```

---

### POST `/api/v1/finance/transfers`
**Permission:** `finance.transfers.create`

**Request:**
```json
{
  "from_account_id": "uuid|required",
  "to_account_id": "uuid|required|different:from_account_id",
  "amount": "numeric|required|min:0.01",
  "note": "string|nullable",
  "transferred_at": "datetime|required"
}
```

**Response 201:**
```json
{
  "success": true,
  "message": "Transfer created",
  "data": {
    "id": "uuid",
    "from_account": { "id": "uuid", "name": "...", "balance_after": 40000000.00 },
    "to_account": { "id": "uuid", "name": "...", "balance_after": 60000000.00 },
    "amount": 20000000.00,
    "transferred_at": "2025-03-01T10:00:00Z"
  }
}
```

**Error 409:**
```json
{ "success": false, "message": "Insufficient balance", "code": "INSUFFICIENT_BALANCE" }
```

---

### GET `/api/v1/finance/transfers`
**Permission:** `finance.transfers.view`

**Query Params:** `?date_from=&date_to=&account_id=`

---

### GET `/api/v1/finance/summary`
**Permission:** `finance.accounts.view`

**Query Params:** `?business_unit_id=uuid&as_of=YYYY-MM-DD`

**Response 200:**
```json
{
  "success": true,
  "data": {
    "total_cash": 150000000.00,
    "total_bank": 500000000.00,
    "total_petty_cash": 15000000.00,
    "by_business_unit": [
      { "code": "SI", "name": "System Integrator", "total": 250000000.00 }
    ]
  }
}
```

---

## Module 3 — AR (Accounts Receivable)

### GET `/api/v1/ar/invoices`
**Permission:** `ar.invoices.view`

**Query Params:**
```
?status=draft|pending_approval|approved|sent|partial|paid|overdue|cancelled
&client_id=uuid
&business_unit_id=uuid
&date_from=YYYY-MM-DD
&date_to=YYYY-MM-DD
&due_from=YYYY-MM-DD
&due_to=YYYY-MM-DD
&search=invoice_number|reference_number
&page=1&per_page=15
```

**Response 200:**
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "invoice_number": "INV-2025-00001",
      "client": { "id": "uuid", "name": "PT Maju Bersama" },
      "business_unit": { "code": "SI" },
      "reference_number": "SO-2025-001",
      "status": "sent",
      "issue_date": "2025-03-01",
      "due_date": "2025-03-31",
      "subtotal": 100000000.00,
      "tax_amount": 11000000.00,
      "total_amount": 111000000.00,
      "paid_amount": 0.00,
      "outstanding": 111000000.00,
      "created_by": { "id": "uuid", "name": "Budi Staff" },
      "created_at": "2025-03-01T09:00:00Z"
    }
  ],
  "meta": { "page": 1, "per_page": 15, "total": 32 }
}
```

---

### POST `/api/v1/ar/invoices`
**Permission:** `ar.invoices.create`

**Request:**
```json
{
  "business_unit_id": "uuid|required",
  "client_id": "uuid|required",
  "reference_number": "string|nullable|max:100",
  "issue_date": "date|required",
  "due_date": "date|required|after_or_equal:issue_date",
  "notes": "string|nullable",
  "items": [
    {
      "description": "string|required",
      "quantity": "numeric|required|min:0.01",
      "unit_price": "numeric|required|min:0",
      "tax_id": "uuid|nullable"
    }
  ]
}
```

**Response 201:**
```json
{
  "success": true,
  "message": "Invoice created",
  "data": {
    "id": "uuid",
    "invoice_number": "INV-2025-00002",
    "status": "draft",
    "subtotal": 100000000.00,
    "tax_amount": 11000000.00,
    "total_amount": 111000000.00,
    "items": [...]
  }
}
```

---

### GET `/api/v1/ar/invoices/{id}`
**Permission:** `ar.invoices.view`

**Response 200:**
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "invoice_number": "INV-2025-00001",
    "client": { "id": "uuid", "name": "PT Maju Bersama", "npwp": "...", "is_pkp": true },
    "business_unit": { "code": "SI", "name": "System Integrator" },
    "reference_number": "SO-2025-001",
    "status": "sent",
    "issue_date": "2025-03-01",
    "due_date": "2025-03-31",
    "subtotal": 100000000.00,
    "tax_amount": 11000000.00,
    "total_amount": 111000000.00,
    "paid_amount": 0.00,
    "items": [
      {
        "id": "uuid",
        "description": "Network Infrastructure Project",
        "quantity": 1,
        "unit_price": 100000000.00,
        "tax": { "id": "uuid", "code": "PPN-11", "rate": 11.00 },
        "tax_amount": 11000000.00,
        "total": 111000000.00
      }
    ],
    "approval_flow": {
      "status": "approved",
      "completed_at": "2025-03-01T10:00:00Z"
    },
    "payments": [],
    "created_by": { "id": "uuid", "name": "Budi Staff" },
    "created_at": "2025-03-01T09:00:00Z",
    "updated_at": "2025-03-01T10:05:00Z"
  }
}
```

---

### PATCH `/api/v1/ar/invoices/{id}`
**Permission:** `ar.invoices.update`

> Only allowed when status = `draft`

**Request:**
```json
{
  "reference_number": "string|nullable",
  "due_date": "date|after_or_equal:issue_date",
  "notes": "string|nullable",
  "items": [...]
}
```

---

### POST `/api/v1/ar/invoices/{id}/submit`
**Permission:** `ar.invoices.submit`

> Transition: `draft` → `pending_approval`

**Request:** `{}` (no body required)

**Response 200:**
```json
{
  "success": true,
  "message": "Invoice submitted for approval",
  "data": {
    "invoice_id": "uuid",
    "status": "pending_approval",
    "approval_flow": {
      "id": "uuid",
      "total_levels": 2,
      "current_level": 1,
      "next_approver": { "id": "uuid", "name": "Siti Manager" }
    }
  }
}
```

---

### POST `/api/v1/ar/invoices/{id}/cancel`
**Permission:** `ar.invoices.cancel`

> Only allowed when status = `draft | approved`

**Request:**
```json
{ "reason": "string|required" }
```

---

### POST `/api/v1/ar/invoices/{id}/payments`
**Permission:** `ar.invoices.payment`

> Only allowed when status = `approved | sent | partial`

**Request:**
```json
{
  "account_id": "uuid|required",
  "amount": "numeric|required|min:0.01",
  "payment_method": "enum(transfer,cash,giro,cheque)|required",
  "payment_date": "date|required",
  "reference_no": "string|nullable"
}
```

**Response 201:**
```json
{
  "success": true,
  "message": "Payment recorded",
  "data": {
    "payment_id": "uuid",
    "invoice_status": "partial",
    "paid_amount": 50000000.00,
    "outstanding": 61000000.00,
    "transaction_id": "uuid"
  }
}
```

---

### GET `/api/v1/ar/invoices/{id}/payments`
**Permission:** `ar.invoices.view`

**Response 200:** List of payments for the invoice

---

### GET `/api/v1/ar/clients`
**Permission:** `ar.clients.view`

**Query Params:** `?search=name|npwp&is_active=true&page=1`

---

### POST `/api/v1/ar/clients`
**Permission:** `ar.clients.create`

**Request:**
```json
{
  "name": "string|required|max:200",
  "npwp": "string|nullable|max:20",
  "address": "string|nullable",
  "email": "string|nullable|email",
  "phone": "string|nullable|max:30",
  "is_pkp": "boolean"
}
```

---

### GET `/api/v1/ar/clients/{id}`
**Permission:** `ar.clients.view`

---

### PATCH `/api/v1/ar/clients/{id}`
**Permission:** `ar.clients.update`

---

### GET `/api/v1/ar/aging`
**Permission:** `ar.reports.view`

**Query Params:** `?as_of=YYYY-MM-DD&business_unit_id=uuid`

**Response 200:**
```json
{
  "success": true,
  "data": {
    "as_of": "2025-03-31",
    "summary": {
      "current": 150000000.00,
      "overdue_1_30": 50000000.00,
      "overdue_31_60": 25000000.00,
      "overdue_61_90": 10000000.00,
      "overdue_90_plus": 5000000.00,
      "total": 240000000.00
    },
    "details": [
      {
        "client": "PT Maju Bersama",
        "invoice_number": "INV-2025-00001",
        "due_date": "2025-02-28",
        "outstanding": 50000000.00,
        "days_overdue": 31,
        "bucket": "overdue_31_60"
      }
    ]
  }
}
```

---

## Module 4 — AP (Accounts Payable)

### GET `/api/v1/ap/bills`
**Permission:** `ap.bills.view`

**Query Params:**
```
?status=draft|pending_approval|approved|partial|paid|cancelled
&vendor_id=uuid
&business_unit_id=uuid
&date_from=YYYY-MM-DD
&date_to=YYYY-MM-DD
&search=bill_number|reference_number
&page=1&per_page=15
```

**Response 200:** Same structure as invoices list

---

### POST `/api/v1/ap/bills`
**Permission:** `ap.bills.create`

**Request:**
```json
{
  "vendor_id": "uuid|required",
  "business_unit_id": "uuid|required",
  "reference_number": "string|nullable|max:100",
  "bill_date": "date|required",
  "due_date": "date|required|after_or_equal:bill_date",
  "notes": "string|nullable",
  "items": [
    {
      "category_id": "uuid|required",
      "description": "string|required",
      "quantity": "numeric|required|min:0.01",
      "unit_price": "numeric|required|min:0",
      "tax_id": "uuid|nullable"
    }
  ]
}
```

**Response 201:** Bill object with calculated totals

---

### GET `/api/v1/ap/bills/{id}`
**Permission:** `ap.bills.view`

**Response 200:** Full bill detail with items, payments, approval

---

### PATCH `/api/v1/ap/bills/{id}`
**Permission:** `ap.bills.update`
> Only when status = `draft`

---

### POST `/api/v1/ap/bills/{id}/submit`
**Permission:** `ap.bills.submit`
> Transition: `draft` → `pending_approval`

**Response 200:** Same structure as invoice submit

---

### POST `/api/v1/ap/bills/{id}/cancel`
**Permission:** `ap.bills.cancel`

**Request:** `{ "reason": "string|required" }`

---

### POST `/api/v1/ap/bills/{id}/payments`
**Permission:** `ap.bills.payment`
> Only when status = `approved | partial`

**Request:**
```json
{
  "account_id": "uuid|required",
  "amount": "numeric|required|min:0.01",
  "payment_method": "enum(transfer,cash,giro,cheque)|required",
  "payment_date": "date|required",
  "reference_no": "string|nullable"
}
```

**Response 201:**
```json
{
  "success": true,
  "data": {
    "payment_id": "uuid",
    "bill_status": "paid",
    "paid_amount": 50000000.00,
    "outstanding": 0.00,
    "transaction_id": "uuid",
    "withholding_tax": {
      "applied": true,
      "type": "pph_23",
      "rate": 2.00,
      "amount": 1000000.00,
      "transaction_id": "uuid"
    }
  }
}
```

---

### GET `/api/v1/ap/bills/{id}/payments`
**Permission:** `ap.bills.view`

---

### GET `/api/v1/ap/vendors`
**Permission:** `ap.vendors.view`

**Query Params:** `?search=name|npwp&vendor_type=&is_active=true&page=1`

---

### POST `/api/v1/ap/vendors`
**Permission:** `ap.vendors.create`

**Request:**
```json
{
  "name": "string|required|max:200",
  "npwp": "string|nullable|max:20",
  "vendor_type": "enum(hardware_supplier,subcontractor,operational,other)|required",
  "address": "string|nullable",
  "email": "string|nullable|email",
  "phone": "string|nullable",
  "bank_account": "string|nullable|max:50",
  "bank_name": "string|nullable|max:100",
  "is_pkp": "boolean"
}
```

---

### GET `/api/v1/ap/vendors/{id}`
**Permission:** `ap.vendors.view`

---

### PATCH `/api/v1/ap/vendors/{id}`
**Permission:** `ap.vendors.update`

---

### GET `/api/v1/ap/aging`
**Permission:** `ap.reports.view`

**Response 200:** Same structure as AR aging but for bills/vendors

---

## Module 5 — Accounting

### GET `/api/v1/accounting/coa`
**Permission:** `accounting.coa.view`

**Query Params:** `?type=asset|liability|equity|revenue|expense&is_active=true&search=code|name`

**Response 200:**
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "parent_id": null,
      "code": "1",
      "name": "Aset",
      "type": "asset",
      "normal_balance": "debit",
      "level": 1,
      "is_active": true,
      "children": [
        {
          "id": "uuid",
          "code": "1-1",
          "name": "Aset Lancar",
          "level": 2,
          "children": [...]
        }
      ]
    }
  ]
}
```

---

### POST `/api/v1/accounting/coa`
**Permission:** `accounting.coa.create`

**Request:**
```json
{
  "parent_id": "uuid|nullable",
  "code": "string|required|max:20|unique",
  "name": "string|required|max:150",
  "type": "enum(asset,liability,equity,revenue,expense)|required",
  "normal_balance": "enum(debit,credit)|required"
}
```

---

### PATCH `/api/v1/accounting/coa/{id}`
**Permission:** `accounting.coa.update`

> `type` dan `normal_balance` tidak bisa diubah jika sudah ada journal lines

---

### GET `/api/v1/accounting/journal-entries`
**Permission:** `accounting.journal.view`

**Query Params:**
```
?reference_type=invoice|bill|expense_claim|transfer
&reference_id=uuid
&business_unit_id=uuid
&date_from=YYYY-MM-DD
&date_to=YYYY-MM-DD
&page=1&per_page=15
```

**Response 200:**
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "entry_number": "JE-2025-00001",
      "reference_type": "invoice",
      "reference_id": "uuid",
      "business_unit": { "code": "SI" },
      "entry_date": "2025-03-01",
      "description": "Payment received for INV-2025-00001",
      "total_debit": 111000000.00,
      "total_credit": 111000000.00,
      "lines": [
        {
          "coa": { "code": "1-1001", "name": "Kas" },
          "debit": 111000000.00,
          "credit": 0.00
        },
        {
          "coa": { "code": "4-1001", "name": "Pendapatan Jasa" },
          "debit": 0.00,
          "credit": 100000000.00
        },
        {
          "coa": { "code": "2-2001", "name": "Hutang PPN" },
          "debit": 0.00,
          "credit": 11000000.00
        }
      ]
    }
  ]
}
```

---

### GET `/api/v1/accounting/journal-entries/{id}`
**Permission:** `accounting.journal.view`

---

### GET `/api/v1/accounting/mapping-rules`
**Permission:** `accounting.rules.view`

**Response 200:**
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "event_type": "invoice.paid",
      "debit_coa": { "code": "1-1001", "name": "Kas" },
      "credit_coa": { "code": "4-1001", "name": "Pendapatan Jasa" },
      "description": "Pencatatan penerimaan pembayaran invoice",
      "is_active": true
    }
  ]
}
```

---

### POST `/api/v1/accounting/mapping-rules`
**Permission:** `accounting.rules.manage`

**Request:**
```json
{
  "event_type": "string|required|max:100",
  "debit_coa_id": "uuid|required",
  "credit_coa_id": "uuid|required|different:debit_coa_id",
  "description": "string|nullable"
}
```

---

### PATCH `/api/v1/accounting/mapping-rules/{id}`
**Permission:** `accounting.rules.manage`

---

### GET `/api/v1/accounting/trial-balance`
**Permission:** `accounting.reports.view`

**Query Params:** `?as_of=YYYY-MM-DD&business_unit_id=uuid`

**Response 200:**
```json
{
  "success": true,
  "data": {
    "as_of": "2025-03-31",
    "accounts": [
      {
        "coa_code": "1-1001",
        "coa_name": "Kas",
        "type": "asset",
        "opening_debit": 10000000.00,
        "opening_credit": 0.00,
        "period_debit": 150000000.00,
        "period_credit": 75000000.00,
        "closing_debit": 85000000.00,
        "closing_credit": 0.00
      }
    ],
    "totals": {
      "total_debit": 850000000.00,
      "total_credit": 850000000.00,
      "is_balanced": true
    }
  }
}
```

---

## Module 6 — Tax

### GET `/api/v1/tax/taxes`
**Permission:** `tax.taxes.view`

**Query Params:** `?type=ppn|pph_23|pph_4_2&applies_to=sales|purchase|both&is_active=true`

**Response 200:**
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "code": "PPN-11",
      "name": "PPN 11%",
      "type": "ppn",
      "rate": 11.00,
      "is_inclusive": false,
      "is_withholding": false,
      "applies_to": "both",
      "is_active": true
    }
  ]
}
```

---

### POST `/api/v1/tax/taxes`
**Permission:** `tax.taxes.manage`

**Request:**
```json
{
  "code": "string|required|max:20|unique",
  "name": "string|required|max:100",
  "type": "enum(ppn,pph_23,pph_4_2)|required",
  "rate": "numeric|required|min:0|max:100",
  "is_inclusive": "boolean",
  "is_withholding": "boolean",
  "applies_to": "enum(sales,purchase,both)|required"
}
```

---

### PATCH `/api/v1/tax/taxes/{id}`
**Permission:** `tax.taxes.manage`

> `rate` tidak bisa diubah jika sudah ada transaction_taxes — buat tax baru sebagai gantinya

---

### GET `/api/v1/tax/periods`
**Permission:** `tax.periods.view`

**Query Params:** `?year=2025&tax_type=ppn|pph_23|pph_4_2&status=open|closed|reported`

**Response 200:**
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "period": "2025-03",
      "tax_type": "ppn",
      "total_base": 500000000.00,
      "total_tax": 55000000.00,
      "status": "open",
      "closed_at": null
    }
  ]
}
```

---

### POST `/api/v1/tax/periods/{period}/close`
**Permission:** `tax.periods.manage`

> Transitions period status: `open` → `closed`

**Request:** `{ "tax_type": "enum(ppn,pph_23,pph_4_2)|required" }`

**Response 200:**
```json
{
  "success": true,
  "message": "Tax period 2025-03 closed",
  "data": {
    "period": "2025-03",
    "tax_type": "ppn",
    "status": "closed",
    "total_tax": 55000000.00,
    "closed_at": "2025-04-10T09:00:00Z"
  }
}
```

**Error 409:**
```json
{ "success": false, "message": "Period already closed", "code": "PERIOD_CLOSED" }
```

---

### GET `/api/v1/tax/periods/{period}/summary`
**Permission:** `tax.periods.view`

**Query Params:** `?tax_type=ppn|pph_23|pph_4_2`

**Response 200:**
```json
{
  "success": true,
  "data": {
    "period": "2025-03",
    "tax_type": "ppn",
    "status": "open",
    "total_base": 500000000.00,
    "total_tax": 55000000.00,
    "transactions": [
      {
        "taxable_type": "invoice_item",
        "taxable_id": "uuid",
        "reference": "INV-2025-00001",
        "base_amount": 100000000.00,
        "rate_applied": 11.00,
        "tax_amount": 11000000.00
      }
    ]
  }
}
```

---

### GET `/api/v1/tax/report`
**Permission:** `tax.reports.view`

**Query Params:** `?period=2025-03&tax_type=ppn|pph_23|pph_4_2&format=json|pdf|excel`

**Response (json):** Full tax report object

**Response (pdf/excel):**
```
Content-Type: application/pdf | application/vnd.openxmlformats-officedocument.spreadsheetml.sheet
Content-Disposition: attachment; filename="tax_report_2025-03_ppn.pdf"
```

---

## Module 7 — Approval Workflow

### GET `/api/v1/approvals`
**Permission:** `approvals.view`

**Query Params:**
```
?status=pending|approved|rejected|cancelled
&approvable_type=invoice|bill|expense_claim
&assigned_to_me=true
&page=1&per_page=15
```

**Response 200:**
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "approvable_type": "invoice",
      "approvable_id": "uuid",
      "approvable_number": "INV-2025-00001",
      "status": "pending",
      "current_level": 1,
      "total_levels": 2,
      "amount": 111000000.00,
      "submitted_by": { "id": "uuid", "name": "Budi Staff" },
      "submitted_at": "2025-03-01T09:00:00Z",
      "steps": [
        {
          "level": 1,
          "approver": { "id": "uuid", "name": "Siti Manager" },
          "status": "pending"
        },
        {
          "level": 2,
          "approver": { "id": "uuid", "name": "Direktur Utama" },
          "status": "pending"
        }
      ]
    }
  ]
}
```

---

### GET `/api/v1/approvals/{id}`
**Permission:** `approvals.view`

---

### POST `/api/v1/approvals/{id}/approve`
**Permission:** `approvals.action`

> User harus menjadi approver di current_level

**Request:**
```json
{ "notes": "string|nullable" }
```

**Response 200:**
```json
{
  "success": true,
  "message": "Approved",
  "data": {
    "approval_id": "uuid",
    "status": "approved",
    "next_level": null,
    "document_status": "approved"
  }
}
```

---

### POST `/api/v1/approvals/{id}/reject`
**Permission:** `approvals.action`

**Request:**
```json
{ "notes": "string|required|min:10" }
```

**Response 200:**
```json
{
  "success": true,
  "message": "Rejected",
  "data": {
    "approval_id": "uuid",
    "status": "rejected",
    "document_status": "draft"
  }
}
```

---

### GET `/api/v1/approvals/pending-count`
**Permission:** `approvals.view`

**Response 200:**
```json
{
  "success": true,
  "data": {
    "total_pending": 5,
    "by_type": {
      "invoice": 2,
      "bill": 2,
      "expense_claim": 1
    }
  }
}
```

---

### GET `/api/v1/approvals/thresholds`
**Permission:** `approvals.thresholds.view`

---

### PATCH `/api/v1/approvals/thresholds/{id}`
**Permission:** `approvals.thresholds.manage`

> Super Admin only

**Request:**
```json
{
  "min_amount": "numeric|min:0",
  "max_amount": "numeric|nullable|gt:min_amount",
  "required_levels": "integer|min:1|max:2",
  "level_1_role": "string",
  "level_2_role": "string|nullable"
}
```

---

## Module 8 — Expense & Petty Cash

### GET `/api/v1/expenses/claims`
**Permission:** `expenses.claims.view`

**Query Params:**
```
?status=draft|pending_approval|approved|rejected|reimbursed
&claimant_id=uuid
&business_unit_id=uuid
&date_from=YYYY-MM-DD
&date_to=YYYY-MM-DD
&my_claims=true
&page=1&per_page=15
```

**Response 200:**
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "claim_number": "EXP-2025-00001",
      "claimant": { "id": "uuid", "name": "Adi Teknisi" },
      "business_unit": { "code": "SI" },
      "category": { "id": "uuid", "name": "Biaya Transportasi" },
      "status": "pending_approval",
      "claim_date": "2025-03-15",
      "total_amount": 2500000.00,
      "description": "Perjalanan ke site client Jakarta",
      "items_count": 3,
      "created_at": "2025-03-15T08:00:00Z"
    }
  ]
}
```

---

### POST `/api/v1/expenses/claims`
**Permission:** `expenses.claims.create`

**Request:**
```json
{
  "business_unit_id": "uuid|required",
  "category_id": "uuid|required",
  "claim_date": "date|required",
  "description": "string|nullable",
  "items": [
    {
      "description": "string|required|max:200",
      "amount": "numeric|required|min:0.01",
      "expense_date": "date|required",
      "receipt_url": "string|nullable|url"
    }
  ]
}
```

**Response 201:**
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "claim_number": "EXP-2025-00002",
    "status": "draft",
    "total_amount": 2500000.00
  }
}
```

---

### GET `/api/v1/expenses/claims/{id}`
**Permission:** `expenses.claims.view`

---

### PATCH `/api/v1/expenses/claims/{id}`
**Permission:** `expenses.claims.update`
> Only when status = `draft`

---

### POST `/api/v1/expenses/claims/{id}/submit`
**Permission:** `expenses.claims.submit`

**Response 200:** Same structure as invoice submit

---

### POST `/api/v1/expenses/claims/{id}/reimburse`
**Permission:** `expenses.claims.reimburse`

> Only allowed after status = `approved`

**Request:**
```json
{
  "account_id": "uuid|required",
  "payment_date": "date|required",
  "notes": "string|nullable"
}
```

**Response 200:**
```json
{
  "success": true,
  "data": {
    "claim_id": "uuid",
    "status": "reimbursed",
    "transaction_id": "uuid",
    "amount": 2500000.00,
    "reimbursed_at": "2025-03-20T14:00:00Z"
  }
}
```

---

### GET `/api/v1/expenses/petty-cash`
**Permission:** `expenses.petty_cash.view`

**Response 200:**
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "name": "Kas Kecil SI",
      "business_unit": { "code": "SI" },
      "custodian": { "id": "uuid", "name": "Rina Kasir" },
      "ceiling_amount": 10000000.00,
      "current_balance": 3500000.00,
      "utilization_pct": 65.00,
      "needs_replenishment": true,
      "is_active": true
    }
  ]
}
```

---

### POST `/api/v1/expenses/petty-cash`
**Permission:** `expenses.petty_cash.manage`

**Request:**
```json
{
  "account_id": "uuid|required",
  "business_unit_id": "uuid|required",
  "custodian_id": "uuid|required",
  "name": "string|required|max:100",
  "ceiling_amount": "numeric|required|min:1"
}
```

---

### POST `/api/v1/expenses/petty-cash/{id}/replenish`
**Permission:** `expenses.petty_cash.manage`

**Request:**
```json
{
  "amount": "numeric|required|min:0.01",
  "source_account_id": "uuid|required",
  "notes": "string|nullable"
}
```

**Response 200:**
```json
{
  "success": true,
  "data": {
    "petty_cash_id": "uuid",
    "previous_balance": 3500000.00,
    "replenishment_amount": 6500000.00,
    "new_balance": 10000000.00,
    "transaction_id": "uuid"
  }
}
```

---

### POST `/api/v1/expenses/upload-receipt`
**Permission:** `expenses.claims.create`

**Request:** `multipart/form-data`
```
file: image/pdf (max 5MB)
```

**Response 200:**
```json
{
  "success": true,
  "data": {
    "url": "expenses/2025/03/receipt_abc123.jpg",
    "full_url": "https://storage.omnitek.id/expenses/2025/03/receipt_abc123.jpg"
  }
}
```

---

## Module 9 — Audit Trail

### GET `/api/v1/audit/logs`
**Permission:** `audit.logs.view`

**Query Params:**
```
?auditable_type=Invoice|Bill|ExpenseClaim|Transfer
&auditable_id=uuid
&user_id=uuid
&event=invoice.created|invoice.approved
&date_from=YYYY-MM-DD
&date_to=YYYY-MM-DD
&page=1&per_page=50
```

**Response 200:**
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "user": { "id": "uuid", "name": "Budi Staff" },
      "event": "invoice.approved",
      "auditable_type": "Invoice",
      "auditable_id": "uuid",
      "old_values": { "status": "pending_approval" },
      "new_values": { "status": "approved" },
      "ip_address": "192.168.1.10",
      "created_at": "2025-03-01T10:05:00Z"
    }
  ],
  "meta": { "page": 1, "per_page": 50, "total": 128 }
}
```

---

### GET `/api/v1/audit/logs/{auditable_type}/{auditable_id}`
**Permission:** `audit.logs.view`

> Shortcut — get all logs for specific document

---

### GET `/api/v1/audit/user-activity`
**Permission:** `audit.logs.view`

**Query Params:** `?user_id=uuid&date_from=&date_to=&page=1`

---

## Module 10 — Master Data

### Business Units

#### GET `/api/v1/master/business-units`
**Permission:** `master.business_units.view`

#### POST `/api/v1/master/business-units`
**Permission:** `master.business_units.manage`

#### PATCH `/api/v1/master/business-units/{id}`
**Permission:** `master.business_units.manage`

---

### Categories

#### GET `/api/v1/master/categories`
**Permission:** `master.categories.view`

**Query Params:** `?type=income|expense|asset|liability&parent_id=uuid&is_active=true`

**Response 200:** Tree structure (same as COA)

#### POST `/api/v1/master/categories`
**Permission:** `master.categories.manage`

**Request:**
```json
{
  "parent_id": "uuid|nullable",
  "name": "string|required|max:100",
  "type": "enum(income,expense,asset,liability)|required",
  "coa_id": "uuid|required"
}
```

#### PATCH `/api/v1/master/categories/{id}`
**Permission:** `master.categories.manage`

---

### Users

#### GET `/api/v1/master/users`
**Permission:** `master.users.view`

**Query Params:** `?role_id=uuid&business_unit_id=uuid&is_active=true&search=name|email`

#### POST `/api/v1/master/users`
**Permission:** `master.users.manage`

**Request:**
```json
{
  "name": "string|required|max:150",
  "email": "string|required|email|unique",
  "password": "string|required|min:8",
  "role_id": "uuid|required",
  "business_unit_id": "uuid|nullable"
}
```

#### GET `/api/v1/master/users/{id}`
**Permission:** `master.users.view`

#### PATCH `/api/v1/master/users/{id}`
**Permission:** `master.users.manage`

#### POST `/api/v1/master/users/{id}/reset-password`
**Permission:** `master.users.manage`

---

### Roles & Permissions

#### GET `/api/v1/master/roles`
**Permission:** `master.roles.view`

**Response 200:**
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "name": "finance_manager",
      "description": "Finance Manager — Level 1 approver",
      "permissions_count": 45,
      "users_count": 2
    }
  ]
}
```

#### GET `/api/v1/master/roles/{id}/permissions`
**Permission:** `master.roles.view`

#### PATCH `/api/v1/master/roles/{id}/permissions`
**Permission:** `master.roles.manage`

**Request:**
```json
{
  "permission_ids": ["uuid", "uuid", "..."]
}
```

#### GET `/api/v1/master/permissions`
**Permission:** `master.roles.view`

**Query Params:** `?module=ar|ap|accounting|tax|expenses|finance`

---

## Module 11 — Reports

### GET `/api/v1/reports/profit-loss`
**Permission:** `reports.pl.view`

**Query Params:**
```
?period_from=YYYY-MM&period_to=YYYY-MM
&business_unit_id=uuid
&format=json|pdf|excel
```

**Response (json):**
```json
{
  "success": true,
  "data": {
    "period_from": "2025-01",
    "period_to": "2025-03",
    "business_unit": "All",
    "revenue": {
      "total": 1500000000.00,
      "by_category": [
        { "name": "Pendapatan Proyek SI", "amount": 800000000.00 },
        { "name": "Pendapatan Proyek DS", "amount": 400000000.00 },
        { "name": "Pendapatan Managed Service", "amount": 300000000.00 }
      ]
    },
    "expenses": {
      "total": 900000000.00,
      "by_category": [...]
    },
    "gross_profit": 600000000.00,
    "gross_margin_pct": 40.00
  }
}
```

---

### GET `/api/v1/reports/cash-flow`
**Permission:** `reports.cashflow.view`

**Query Params:** `?period_from=YYYY-MM&period_to=YYYY-MM&business_unit_id=uuid&format=json|pdf|excel`

**Response (json):**
```json
{
  "success": true,
  "data": {
    "opening_balance": 100000000.00,
    "closing_balance": 250000000.00,
    "net_change": 150000000.00,
    "operating": { "total_in": 500000000.00, "total_out": 350000000.00 },
    "monthly": [
      {
        "month": "2025-01",
        "opening": 100000000.00,
        "in": 180000000.00,
        "out": 130000000.00,
        "closing": 150000000.00
      }
    ]
  }
}
```

---

### GET `/api/v1/reports/balance-sheet`
**Permission:** `reports.balance_sheet.view`

**Query Params:** `?as_of=YYYY-MM-DD&business_unit_id=uuid&format=json|pdf|excel`

---

### GET `/api/v1/reports/ar-aging`
**Permission:** `reports.ar.view`

> Alias ke `/api/v1/ar/aging` dengan format support

---

### GET `/api/v1/reports/ap-aging`
**Permission:** `reports.ap.view`

> Alias ke `/api/v1/ap/aging` dengan format support

---

### GET `/api/v1/reports/tax-summary`
**Permission:** `reports.tax.view`

**Query Params:** `?year=2025&business_unit_id=uuid&format=json|pdf|excel`

**Response (json):**
```json
{
  "success": true,
  "data": {
    "year": 2025,
    "ppn": {
      "total_base": 5000000000.00,
      "total_tax": 550000000.00,
      "by_month": [...]
    },
    "pph_23": {
      "total_base": 1000000000.00,
      "total_tax": 20000000.00,
      "by_month": [...]
    },
    "pph_4_2": {
      "total_base": 200000000.00,
      "total_tax": 10000000.00,
      "by_month": [...]
    }
  }
}
```

---

### GET `/api/v1/reports/export`
**Permission:** `reports.export`

**Query Params:**
```
?report_type=profit_loss|cash_flow|balance_sheet|ar_aging|ap_aging|tax_summary
&format=pdf|excel
&period_from=YYYY-MM
&period_to=YYYY-MM
&business_unit_id=uuid
```

**Response:**
```
Content-Type: application/pdf | application/vnd.openxmlformats-officedocument.spreadsheetml.sheet
Content-Disposition: attachment; filename="{report_type}_{period}.{ext}"
```

> Export diproses via Laravel Queue job — untuk file besar, response berupa job_id dan download link setelah selesai

---

## Permission Matrix

| Permission | super_admin | finance_manager | finance_staff | director | viewer |
|-----------|:-----------:|:---------------:|:-------------:|:--------:|:------:|
| finance.accounts.view | ✓ | ✓ | ✓ | ✓ | ✓ |
| finance.accounts.create | ✓ | ✓ | | | |
| finance.transfers.create | ✓ | ✓ | | | |
| ar.invoices.view | ✓ | ✓ | ✓ | ✓ | ✓ |
| ar.invoices.create | ✓ | ✓ | ✓ | | |
| ar.invoices.submit | ✓ | ✓ | ✓ | | |
| ar.invoices.payment | ✓ | ✓ | | | |
| ar.invoices.cancel | ✓ | ✓ | | | |
| ap.bills.view | ✓ | ✓ | ✓ | ✓ | ✓ |
| ap.bills.create | ✓ | ✓ | ✓ | | |
| ap.bills.payment | ✓ | ✓ | | | |
| approvals.action (L1) | ✓ | ✓ | | | |
| approvals.action (L2) | ✓ | | | ✓ | |
| approvals.thresholds.manage | ✓ | | | | |
| accounting.journal.view | ✓ | ✓ | | ✓ | ✓ |
| accounting.rules.manage | ✓ | | | | |
| tax.taxes.manage | ✓ | | | | |
| tax.periods.manage | ✓ | ✓ | | | |
| expenses.claims.create | ✓ | ✓ | ✓ | | |
| expenses.claims.reimburse | ✓ | ✓ | | | |
| expenses.petty_cash.manage | ✓ | ✓ | | | |
| master.users.manage | ✓ | | | | |
| reports.export | ✓ | ✓ | | ✓ | |
| audit.logs.view | ✓ | ✓ | | ✓ | |

---

## Notes for Backend Agent

1. **Route grouping:** Semua route di dalam `auth:sanctum` middleware kecuali `/auth/login`
2. **Permission middleware:** Custom middleware `CheckPermission` check `role_permissions` table
3. **Business Unit scoping:** Middleware `ScopeByBusinessUnit` auto-filter query jika header `X-Business-Unit` ada
4. **Report export:** Gunakan Laravel Queue + `maatwebsite/excel` untuk Excel, `barryvdh/laravel-dompdf` atau Puppeteer untuk PDF
5. **File upload:** Receipt upload ke MinIO via Laravel Filesystem disk `minio` — path convention: `expenses/{year}/{month}/{uuid}.{ext}`
6. **Polymorphic type strings:** Gunakan `morphMap` di AppServiceProvider — `'invoice' => App\Models\AR\Invoice::class`
7. **Auto journal trigger:** Dispatch `InvoicePaid`, `BillPaid`, `ExpenseReimbursed` events dari Service layer — jangan dari Controller
8. **Approval auto-create:** Saat submit, `ApprovalService::createFlow()` lookup threshold table dan auto-create flow + steps

## Notes for Frontend Agent

1. **Auth flow:** Login → store token + user + permissions di localStorage/Zustand → check permission per UI element
2. **Permission check:** `usePermission('ar.invoices.create')` hook — hide button jika tidak punya permission
3. **Pending approvals badge:** Poll `/api/v1/approvals/pending-count` setiap 30 detik untuk notifikasi
4. **Report export:** Hit export endpoint → trigger file download langsung di browser
5. **Decimal display:** Selalu format IDR dengan `Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' })`
6. **Status colors:** draft=gray, pending_approval=amber, approved=blue, paid=green, overdue=red, cancelled=muted
7. **TanStack Table:** Gunakan untuk semua tabel invoice, bill, transaction — support sort, filter, virtual scroll
