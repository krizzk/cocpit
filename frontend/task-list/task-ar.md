# 🧩 OMNITEK ERP — LEVEL 3 FRONTEND EXECUTION PLAN

---

# 🎯 OBJECTIVE

Membangun **Frontend Level 3 (Page, Flow, State, Interaction)** secara bertahap dengan fokus:

* Frontend Only (NO backend)
* Pattern-driven (reusable)
* Sequential execution (tidak lompat-lompat)
* Siap untuk integrasi backend di fase berikutnya

---

# 📌 SCOPE LOCK

✔ Fokus hanya UI + State + Interaction
❌ Tidak ada API
❌ Tidak ada database
❌ Tidak ada business logic backend

---

# 🧠 MASTER PATTERN (WAJIB UNTUK SEMUA MODULE)

## 1. LIST PAGE

* Table / Kanban toggle
* Search
* Filter
* CTA: Create

---

## 2. DETAIL PAGE

* Header (entity info)
* Status badge
* Section (items, tax, history)
* Action buttons

---

## 3. FORM PAGE

* Create / Edit form
* Validation (basic UI only)
* Save Draft / Submit

---

## 4. STATE MACHINE (UI SIMULATION)

State HARUS eksplisit di frontend:

```ts id="state-pattern"
type Status =
  | "draft"
  | "pending_approval"
  | "approved"
  | "rejected"
  | "paid"
  | "unpaid"
  | "sent"
  | "reimbursed"
```

---

## 5. ACTION FLOW

* Save Draft
* Submit
* Approve
* Reject
* Execute (Payment/Reimburse)

---

# 🥇 PHASE 1 — AR (INVOICE) 🔥

## STATUS: ✅ COMPLETED

---

## 🎯 GOAL

Menjadikan AR sebagai **blueprint utama semua module**

---

## 📂 ROUTES

```bash id="ar-routes"
finance/ar/invoices/
finance/ar/invoices/[id]
finance/ar/invoices/create
```

---

## 🧩 TASK BREAKDOWN

### ✅ 1. Invoice List Page

* Table view
* Status badge
* Search input
* Filter (status, client)
* Button: Create Invoice

---

### ✅ 2. Invoice Detail Page

* Header (invoice number, client, amount)
* Status display
* Section:

  * Items
  * Tax breakdown
  * Payment history
* Action buttons:

  * Submit
  * Edit (if draft)
  * Cancel

---

### ✅ 3. Invoice Form Page (Create/Edit)

* Input:

  * Client
  * Items
  * Tax
* Auto total (UI only)
* Buttons:

  * Save Draft
  * Submit

---

### ✅ 4. Invoice State Simulation

Implement frontend state:

```ts id="invoice-state"
draft → pending_approval → approved → sent → paid
```

---

### ✅ 5. UI Interaction Rules

* Draft → editable
* Pending → read-only
* Approved → can proceed to payment
* Paid → locked

---

### ⬜ 6. Basic Kanban Toggle (Optional)

* Toggle List ↔ Kanban
* Columns:

  * Draft
  * Pending Approval
  * Approved
  * Sent
  * Paid

---

# 🥈 PHASE 2 — AP (BILL)

## STATUS: ⬜ LOCKED (WAIT AR)

---

# 🥉 PHASE 3 — EXPENSE

## STATUS: ⬜ LOCKED (WAIT AR)

---

# 🧠 REUSABLE COMPONENT (HARUS MULAI DARI SINI)

## 🔲 DataTable

## 🔲 StatusBadge

## 🔲 FormLayout

## 🔲 SectionCard

## 🔲 ActionBar

---

# ⚠️ RULES (NON-NEGOTIABLE)

* Tidak boleh skip AR
* Tidak boleh buat module lain sebelum AR selesai
* Semua state HARUS terlihat di UI
* Tidak boleh hardcode behavior yang tidak sesuai state
* Tidak boleh implement backend logic

---

# 📊 PROGRESS TRACKING

## PHASE 1 — AR (Invoice)

| Task              | Status |
| ----------------- | ------ |
| List Page         | ✅      |
| Detail Page       | ✅      |
| Form Page         | ✅      |
| State Simulation  | ✅      |
| Interaction Rules | ✅      |
| Kanban (Optional) | ⬜      |

---

## GLOBAL COMPONENT

| Component   | Status |
| ----------- | ------ |
| DataTable   | ✅      |
| StatusBadge | ✅      |
| FormLayout  | ✅      |
| SectionCard | ✅      |
| ActionBar   | ✅      |

---

# 🚀 EXECUTION STRATEGY

## STEP 1

Build reusable components

## STEP 2

Build Invoice List Page

## STEP 3

Build Invoice Detail Page

## STEP 4

Build Invoice Form

## STEP 5

Implement state simulation

---

# 💎 FINAL PRINCIPLE

```id="principle"
Frontend defines behavior
Backend will follow later
```

---

# 🧠 NOTE

AR (Invoice) = TEMPLATE
Semua module lain HARUS copy pattern ini

---

# END OF EXECUTION PLAN
