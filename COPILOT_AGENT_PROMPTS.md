# Copilot Agent Prompts — OMNITEK ERP Planning
# Gunakan prompt sesuai urutan. Satu prompt = satu sesi Agent.
# Paste ke Copilot Chat dengan mode: Agent (@workspace)

---

## PROMPT 1 — Infrastructure Planning
> Jalankan ini PERTAMA. Agent: Infrastructure

```
@workspace

Read these files:
- docs/MASTER_CONTEXT.md
- docs/infra/AGENT_CONTEXT.md

Task: Create a detailed execution plan for infrastructure setup.

Output format — a markdown task list with this structure:
1. Group tasks by: Docker Setup → NGINX → Database → Storage → Health Check
2. Each task: checkbox, filename to create, one-line description
3. Flag any task that has dependencies (must run after X)
4. Estimate: simple / medium / complex per task

Do NOT write any code yet. Plan only.
Save output to: docs/infra/EXECUTION_PLAN.md
```

---

## PROMPT 2 — Backend Planning
> Jalankan setelah Prompt 1 selesai. Agent: Backend

```
@workspace

Read these files:
- docs/MASTER_CONTEXT.md
- docs/backend/AGENT_CONTEXT.md
- docs/ERD_FAT_Phase1.md
- docs/API_CONTRACT_FAT_Phase1.md

Task: Create a detailed execution plan for Laravel backend — FAT Domain Phase 1.

Output format — markdown task list grouped by:
1. Project scaffold (Laravel install, module structure, config)
2. Migrations (list all 31 tables in correct order)
3. Models + Relationships
4. Seeders
5. Services + Business Logic (flag critical ones: balance update, auto journal, approval flow)
6. Controllers + Form Requests
7. API Resources
8. Events + Listeners + Observers
9. Tests

Rules:
- Each task: [ ] checkbox, file path, one-line description
- Mark critical tasks with ⚠️
- Mark tasks with inter-dependencies with → depends on: X
- Do NOT write code. Plan only.

Save output to: docs/backend/EXECUTION_PLAN.md
```

---

## PROMPT 3 — Frontend Planning
> Jalankan setelah Prompt 2 selesai. Agent: Frontend

```
@workspace

Read these files:
- docs/MASTER_CONTEXT.md
- docs/frontend/AGENT_CONTEXT.md
- docs/API_CONTRACT_FAT_Phase1.md

Task: Create a detailed execution plan for Next.js 14 frontend — FAT Domain Phase 1.

Output format — markdown task list grouped by:
1. Project scaffold (Next.js setup, shadcn/ui, Tailwind config, folder structure)
2. Auth (login page, Zustand store, permission hook, axios interceptor)
3. Layout (sidebar, header, page header component)
4. Shared components (DataTable, CurrencyDisplay, StatusBadge, DateRangePicker, ExportButton)
5. Finance module pages
6. AR module pages (Invoice list, create, detail)
7. AP module pages
8. Approval module
9. Expense module
10. Reports module
11. Settings module

Rules:
- Each task: [ ] checkbox, file path, one-line description
- Mark reusable components with ♻️
- Mark pages that need permission guard with 🔒
- Do NOT write code. Plan only.

Save output to: docs/frontend/EXECUTION_PLAN.md
```

---

## PROMPT 4 — Master Plan Consolidation
> Jalankan setelah semua 3 plan selesai. Agent: Orchestrator (Antigravity)

```
@workspace

Read these files:
- docs/infra/EXECUTION_PLAN.md
- docs/backend/EXECUTION_PLAN.md
- docs/frontend/EXECUTION_PLAN.md
- docs/MASTER_CONTEXT.md

Task: Create a consolidated master execution plan.

Output:
1. Execution phases with clear sequencing:
   - Phase A: Infrastructure (must complete first)
   - Phase B: Backend (starts after Phase A done criteria met)
   - Phase C: Frontend (starts after API Contract endpoints verified)

2. For each phase:
   - Total task count
   - Estimated complexity breakdown (simple/medium/complex)
   - Blocking dependencies
   - Done criteria checklist

3. Risk flags: list any tasks across all plans that could block other agents

Save output to: docs/MASTER_EXECUTION_PLAN.md
```

---

## Tips Penggunaan

### Cara paste prompt di VS Code:
1. Buka Copilot Chat panel
2. Klik dropdown model → pilih agent mode
3. Paste prompt (tanpa backtick wrapper)
4. Pastikan workspace sudah punya folder `docs/` dengan semua file MD

### Urutan eksekusi:
```
Prompt 1 (Infra)  →  Prompt 2 (Backend)  →  Prompt 3 (Frontend)  →  Prompt 4 (Master)
```

### Setelah semua plan selesai:
Gunakan `docs/MASTER_EXECUTION_PLAN.md` sebagai acuan untuk
membuat prompt eksekusi per agent (build phase).
