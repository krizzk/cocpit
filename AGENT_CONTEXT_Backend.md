# AGENT_CONTEXT — Backend
**Agent Role:** Backend (OpenCode Agent-2)  
**Reads:** This file + MASTER_CONTEXT.md + ERD_FAT_Phase1.md + API_CONTRACT_FAT_Phase1.md  
**Does NOT need:** UI Spec, Frontend context, Infra Dockerfile details

---

## Your Responsibility

Build seluruh Laravel backend untuk FAT Domain Phase 1. Kamu bertanggung jawab atas migrations, models, services, controllers, events, dan semua business logic.

---

## Laravel Module Structure

```
app/
├── Modules/
│   ├── Finance/
│   │   ├── Models/
│   │   │   ├── Account.php
│   │   │   ├── Transaction.php
│   │   │   └── Transfer.php
│   │   ├── Services/
│   │   │   ├── AccountService.php
│   │   │   ├── TransactionService.php
│   │   │   └── TransferService.php
│   │   ├── Repositories/
│   │   │   └── AccountRepository.php
│   │   ├── Controllers/
│   │   │   └── Api/
│   │   │       ├── AccountController.php
│   │   │       └── TransactionController.php
│   │   ├── Requests/
│   │   │   ├── CreateAccountRequest.php
│   │   │   └── CreateTransferRequest.php
│   │   ├── Resources/
│   │   │   ├── AccountResource.php
│   │   │   └── TransactionResource.php
│   │   ├── Events/
│   │   │   └── TransferCreated.php
│   │   ├── Listeners/
│   │   │   └── CreateJournalOnTransfer.php
│   │   ├── Observers/
│   │   │   └── TransactionObserver.php
│   │   └── FinanceServiceProvider.php
│   ├── AR/
│   ├── AP/
│   ├── Accounting/
│   ├── Tax/
│   ├── Approval/
│   ├── Expense/
│   ├── Audit/
│   └── MasterData/
├── Http/
│   └── Middleware/
│       ├── CheckPermission.php
│       └── ScopeByBusinessUnit.php
└── Providers/
    └── AppServiceProvider.php      (morphMap registration)
```

---

## Migration Order

Run migrations in this exact order to respect FK constraints:

```
1.  create_business_units_table
2.  create_roles_table
3.  create_permissions_table
4.  create_role_permissions_table
5.  create_users_table
6.  create_categories_table
7.  create_chart_of_accounts_table
8.  create_accounts_table
9.  create_clients_table
10. create_vendors_table
11. create_taxes_table
12. create_invoices_table
13. create_invoice_items_table
14. create_bills_table
15. create_bill_items_table
16. create_journal_mapping_rules_table
17. create_journal_entries_table
18. create_journal_lines_table
19. create_transaction_taxes_table
20. create_tax_periods_table
21. create_approval_thresholds_table
22. create_approval_flows_table
23. create_approval_steps_table
24. create_expense_claims_table
25. create_expense_items_table
26. create_petty_cash_accounts_table
27. create_transactions_table
28. create_transfers_table
29. create_invoice_payments_table
30. create_bill_payments_table
31. create_activity_logs_table
```

---

## Key Implementation Rules

### 1. Polymorphic MorphMap
Register di `AppServiceProvider::boot()`:

```php
Relation::morphMap([
    'invoice'        => \App\Modules\AR\Models\Invoice::class,
    'bill'           => \App\Modules\AP\Models\Bill::class,
    'expense_claim'  => \App\Modules\Expense\Models\ExpenseClaim::class,
    'transfer'       => \App\Modules\Finance\Models\Transfer::class,
    'invoice_item'   => \App\Modules\AR\Models\InvoiceItem::class,
    'bill_item'      => \App\Modules\AP\Models\BillItem::class,
]);
```

### 2. Event-Driven Auto Journal
Setiap financial event dispatch Laravel Event → Listener create journal entry.

```php
// Event mapping — implement semua ini:
InvoicePaid::class         → CreateJournalOnInvoicePayment::class
BillPaid::class            → CreateJournalOnBillPayment::class
ExpenseReimbursed::class   → CreateJournalOnExpenseReimbursement::class
TransferCreated::class     → CreateJournalOnTransfer::class
InvoiceCreated::class      → CreateJournalOnInvoiceDraft::class
BillApproved::class        → CreateJournalOnBillApproval::class
```

Listener harus lookup `journal_mapping_rules` berdasarkan `event_type`, kemudian create `journal_entries` + `journal_lines`.

### 3. Balance Update — Prevent Race Condition
Saat update `accounts.balance`, gunakan DB transaction + `SELECT FOR UPDATE`:

```php
DB::transaction(function () use ($accountId, $amount, $type) {
    $account = Account::lockForUpdate()->findOrFail($accountId);
    
    if ($type === 'out' && $account->balance < $amount) {
        throw new InsufficientBalanceException();
    }
    
    $account->balance = $type === 'in' 
        ? $account->balance + $amount 
        : $account->balance - $amount;
    
    $account->save();
});
```

### 4. Approval Flow Auto-Create
Saat dokumen di-submit, `ApprovalService::createFlow()` harus:

```php
public function createFlow(string $type, string $id, float $amount, string $submittedBy): ApprovalFlow
{
    // 1. Lookup threshold
    $threshold = ApprovalThreshold::where('document_type', $type)
        ->where('min_amount', '<=', $amount)
        ->where(fn($q) => $q->whereNull('max_amount')->orWhere('max_amount', '>=', $amount))
        ->firstOrFail();
    
    // 2. Create flow
    $flow = ApprovalFlow::create([...]);
    
    // 3. Create steps based on required_levels
    for ($level = 1; $level <= $threshold->required_levels; $level++) {
        $approver = $this->resolveApprover($threshold, $level);
        ApprovalStep::create([...]);
    }
    
    return $flow;
}
```

### 5. Audit Trail via Observer
Semua model finansial harus punya Observer yang auto-log ke `activity_logs`:

```php
class InvoiceObserver
{
    public function created(Invoice $invoice): void
    {
        ActivityLog::create([
            'user_id'        => auth()->id(),
            'event'          => 'invoice.created',
            'auditable_type' => 'invoice',
            'auditable_id'   => $invoice->id,
            'old_values'     => null,
            'new_values'     => $invoice->toArray(),
            'ip_address'     => request()->ip(),
            'user_agent'     => request()->userAgent(),
        ]);
    }

    public function updated(Invoice $invoice): void
    {
        if ($invoice->isDirty()) {
            ActivityLog::create([
                'event'      => 'invoice.updated',
                'old_values' => $invoice->getOriginal(),
                'new_values' => $invoice->getDirty(),
                ...
            ]);
        }
    }
}
```

### 6. Tax Withholding on Bill Payment
Saat `BillPaymentService::pay()` untuk vendor subcontractor:

```php
if ($bill->vendor->vendor_type === 'subcontractor') {
    $pph23 = Tax::where('type', 'pph_23')->where('is_active', true)->first();
    $withholdingAmount = $payment->amount * ($pph23->rate / 100);
    
    // Create hutang pajak transaction
    Transaction::create([
        'account_id'     => $taxLiabilityAccountId,
        'type'           => 'in',
        'amount'         => $withholdingAmount,
        'reference_type' => 'bill_payment',
        'reference_id'   => $payment->id,
        'description'    => "PPh 23 withholding for {$bill->bill_number}",
    ]);
}
```

---

## API Route Structure

```php
// routes/api.php

Route::prefix('v1')->group(function () {
    
    // Public
    Route::post('/auth/login', [AuthController::class, 'login']);
    
    // Protected
    Route::middleware('auth:sanctum')->group(function () {
        
        Route::post('/auth/logout', [AuthController::class, 'logout']);
        Route::get('/auth/me', [AuthController::class, 'me']);
        Route::post('/auth/refresh', [AuthController::class, 'refresh']);

        Route::prefix('finance')->middleware('permission:finance.*')->group(function () {
            Route::apiResource('accounts', AccountController::class);
            Route::get('accounts/{id}/statement', [AccountController::class, 'statement']);
            Route::apiResource('transactions', TransactionController::class)->only(['index', 'show']);
            Route::apiResource('transfers', TransferController::class)->only(['index', 'store']);
            Route::get('summary', [FinanceSummaryController::class, 'index']);
        });

        Route::prefix('ar')->group(function () {
            Route::apiResource('invoices', InvoiceController::class);
            Route::post('invoices/{id}/submit', [InvoiceController::class, 'submit']);
            Route::post('invoices/{id}/cancel', [InvoiceController::class, 'cancel']);
            Route::post('invoices/{id}/payments', [InvoicePaymentController::class, 'store']);
            Route::get('invoices/{id}/payments', [InvoicePaymentController::class, 'index']);
            Route::apiResource('clients', ClientController::class);
            Route::get('aging', [ARReportController::class, 'aging']);
        });

        // ... AP, Accounting, Tax, Approval, Expense, Audit, Master, Reports
    });
});
```

---

## Service Layer Pattern

Semua business logic harus di Service, bukan Controller. Controller hanya:
1. Validate request (via Form Request)
2. Call service
3. Return resource

```php
// Controller
public function store(CreateInvoiceRequest $request): JsonResponse
{
    $invoice = $this->invoiceService->create($request->validated());
    return (new InvoiceResource($invoice))->response()->setStatusCode(201);
}

// Service
public function create(array $data): Invoice
{
    return DB::transaction(function () use ($data) {
        $invoice = Invoice::create([...]);
        
        foreach ($data['items'] as $item) {
            $invoice->items()->create([...]);
        }
        
        $invoice->load(['items.tax', 'client', 'businessUnit']);
        return $invoice;
    });
}
```

---

## Report Export

Gunakan packages berikut:
- Excel: `maatwebsite/excel` → `Laravel Excel`
- PDF: `barryvdh/laravel-dompdf`

Export besar (>1000 rows) harus via Queue job:

```php
// Untuk file besar
public function exportLarge(Request $request): JsonResponse
{
    $job = ExportReportJob::dispatch($request->validated());
    return response()->json([
        'success' => true,
        'data' => ['job_id' => $job->getJobId(), 'status' => 'processing']
    ]);
}
```

---

## MinIO File Upload

```php
// Untuk receipt upload
$path = Storage::disk('minio')->putFile(
    "expenses/{$year}/{$month}",
    $request->file('file')
);

$url = Storage::disk('minio')->url($path);
```

---

## Seeder Data

Buat seeders untuk:

```php
// DatabaseSeeder.php — order matters
$this->call([
    BusinessUnitSeeder::class,     // SI, DS, MS
    RoleSeeder::class,             // 5 roles
    PermissionSeeder::class,       // semua permissions
    RolePermissionSeeder::class,   // matrix sesuai API Contract
    UserSeeder::class,             // 1 super_admin default
    ChartOfAccountSeeder::class,   // COA dasar (asset, liability, equity, revenue, expense)
    TaxSeeder::class,              // PPN-11, PPH23, PPH42
    ApprovalThresholdSeeder::class, // default 50jt threshold
    CategorySeeder::class,         // kategori dasar
]);
```

---

## Done Criteria

- [ ] Semua 31 migrations berjalan tanpa error: `php artisan migrate`
- [ ] Semua seeders berjalan: `php artisan db:seed`
- [ ] API login endpoint return token
- [ ] CRUD invoice lengkap (create, get, update, submit, cancel)
- [ ] Invoice payment create + update paid_amount + dispatch event
- [ ] Auto journal terbuat setelah invoice dibayar
- [ ] Approval flow terbuat saat invoice di-submit
- [ ] Approval approve/reject mengubah document status
- [ ] Audit log terbuat untuk setiap perubahan model
- [ ] Expense claim CRUD + reimburse
- [ ] Tax calculation correct untuk PPN, PPh 23, PPh 4(2)
- [ ] Report endpoints return correct data
- [ ] `php artisan test` semua passing
