# Plan Codebase — ProjectHub (MVP Phase 1)

> **Điều phối:** `/projecthub-orchestrator`
> **Skill thực thi bắt buộc:** `executing-plans` + `test-driven-development` + `ponytail` + `electron-best-practices` + `database-schema-designer` + `drizzle-orm-patterns` + `api-and-interface-design` + `security-and-hardening` + `verification-before-completion` + `git-workflow-and-versioning`
> **Tiến độ song hành:** [`progress-codebase.md`](./progress-codebase.md)

**Goal:** Dựng nền tảng codebase hoàn chỉnh, tách lớp chặt chẽ cho ProjectHub MVP (Electron + `electron-vite` + TypeScript strict + SQLite/Drizzle + Typed IPC + Services + Excel Import + Safe Launcher) đạt đầy đủ yêu cầu chức năng Giai đoạn 1 trong SRS.

**Architecture:** Kiến trúc 3 tiến trình/lớp cách ly hoàn toàn:
1. `src/shared/` — Domain types, Zod schemas, IPC channel contracts và error codes dùng chung giữa main/preload/renderer (không import Node hay React).
2. `src/main/` — Clean layered backend cục bộ: `db/` (SQLite `better-sqlite3` + Drizzle schema + versioned migrations) → `repositories/` → `services/` (pure TypeScript, test trực tiếp bằng Vitest không cần Electron) → `ipc/` (validate đầu vào bằng Zod, gọi service, trả `Result<T>`).
3. `src/preload/` — Chỉ expose typed API qua `contextBridge.exposeInMainWorld('projectHub', ...)` với `contextIsolation: true`, `nodeIntegration: false`, `sandbox: true`.

**Tech Stack:** Electron, `electron-vite`, TypeScript (strict), `better-sqlite3`, Drizzle ORM + `drizzle-kit`, Zod, `exceljs`, Vitest, ESLint, Prettier, `electron-builder`.

**Spec:** [`docs/SRS - ProjectHub (App desktop quản lý dự án cho dân IT).md`](../../docs/SRS%20-%20ProjectHub%20(App%20desktop%20qu%E1%BA%A3n%20l%C3%BD%20d%E1%BB%B1%20%C3%A1n%20cho%20d%C3%A2n%20IT).md)

---

## Global Constraints (Khóa cứng từ SRS)

- **NFR-01 Hiệu năng:** Khởi động lạnh `< 3s`; lọc/tìm kiếm 1.000 dự án `< 200ms`.
- **NFR-02 Offline:** 100% cục bộ, không gọi mạng, không telemetry, không cloud sync.
- **NFR-03 Toàn vẹn dữ liệu:** SQLite bật `PRAGMA journal_mode = WAL;` và `PRAGMA foreign_keys = ON;`, có Drizzle migration tiến hóa schema, mặc định soft-archive (`archived = true` / trạng thái `Tạm dừng` / `Đã bỏ`), xóa cứng cần xác nhận rõ ràng.
- **NFR-04 Bảo mật:** `contextIsolation: true`, `nodeIntegration: false`; kiểm tra đường dẫn tồn tại trước khi `shell.openPath` hoặc `child_process.spawn`; **tuyệt đối không dùng `shell: true`** khi truyền `args_template`.
- **NFR-05 Nền tảng:** Windows 10/11 ưu tiên; dùng `path.join`/`path.normalize` chuẩn để không khóa chết macOS/Linux.
- **NFR-08 Bảo trì:** TypeScript `strict: true`, cấm `any`, logic nghiệp vụ tách khỏi React để test bằng Vitest, Conventional Commits.
- **Chống bloat (`ponytail`):** Chỉ cài đúng dependency cần cho MVP Phase 1; không kéo trước `dnd-kit`, `simple-git`, `react-markdown`, `recharts` cho tới khi vào Phase 2–4.

---

## Review Focus (5 Failure Modes bắt buộc có test khóa chặt)

1. **Sinh mã `PRJ-001` khi có bản ghi bị archive/xóa cứng:** Không bao giờ dùng `COUNT(*) + 1` vì sẽ trùng mã; phải dùng sequence/max numeric suffix trong transaction SQLite.
2. **Command Injection & đường dẫn có khoảng trắng trên Windows:** `C:\Users\My Name\My Project` phải truyền dưới dạng mảng `args[]` vào `spawn(exePath, args, { shell: false, detached: true })`, không nối chuỗi lệnh.
3. **Đường dẫn bị đổi tên / ổ đĩa ngoài rút ra:** `LauncherService` phải kiểm tra `fs.existsSync(folderPath)` và `fs.existsSync(exePath)` trước khi mở, trả mã lỗi cấu trúc (`FOLDER_NOT_FOUND` / `LAUNCHER_NOT_FOUND`) thay vì crash unhandled.
4. **Import Excel `quan_ly_du_an.xlsx` lặp lại hoặc thiếu cột / ô trống:** Import phải validate từng dòng bằng Zod, chạy trong 1 transaction SQLite, không tạo trùng mã `code`, trả báo cáo `{ imported, skipped, errors[] }`.
5. **Giới hạn WIP (mặc định 3 dự án "Đang làm"):** Khi vượt giới hạn, hệ thống vẫn cho lưu nhưng trả cảnh báo có cấu trúc (`wipExceeded: true`) ở cả Dashboard và form tạo/sửa dự án, đồng thời tự cập nhật `updated_at` mỗi khi thay đổi.

---

## Cấu trúc thư mục Codebase mục tiêu

```text
src/
├── shared/
│   ├── types/
│   │   ├── project.ts           # Project, Category, TechTag, Launcher, Setting DTOs
│   │   ├── dashboard.ts         # DashboardSummary, ReminderItem
│   │   └── ipc.ts               # IpcResult<T>, IpcErrorCode, ProjectHubApi interface
│   └── schemas/
│       ├── project.schema.ts    # Zod validation cho create/update/filter
│       ├── launcher.schema.ts   # Zod validation cho launcher & args_template
│       └── setting.schema.ts    # Zod validation cho settings
├── main/
│   ├── index.ts                 # Electron app lifecycle, BrowserWindow security config
│   ├── db/
│   │   ├── client.ts            # better-sqlite3 init (WAL, FK ON) + Drizzle instance
│   │   ├── schema.ts            # Bảng SQLite (projects, categories, tech_tags, project_tech, launchers, settings)
│   │   ├── migrate.ts           # Auto-run migrations an toàn khi khởi động
│   │   └── seed.ts              # Danh mục mặc định (Loại, Quy mô, Trạng thái, Ưu tiên) + Launcher mẫu
│   ├── repositories/
│   │   ├── project.repo.ts      # CRUD, filter/search indexed, next code sequence
│   │   ├── category.repo.ts     # CRUD danh mục động
│   │   ├── launcher.repo.ts     # CRUD launcher
│   │   └── setting.repo.ts      # Key-value settings
│   ├── services/
│   │   ├── project.service.ts   # Nghiệp vụ sinh mã PRJ-xxx, soft-archive, WIP check
│   │   ├── dashboard.service.ts # Thống kê tổng quan + bộ máy nhắc nhở (thiếu nextStep, quá N ngày)
│   │   ├── launcher.service.ts  # Kiểm tra tồn tại path, parse args_template, spawn / openPath
│   │   └── excel-import.service.ts # Parse quan_ly_du_an.xlsx (sheet Dự án + Danh mục)
│   └── ipc/
│       └── register-handlers.ts # Đăng ký ipcMain.handle + Zod parse + error boundary
├── preload/
│   └── index.ts                 # contextBridge.exposeInMainWorld('projectHub', api)
└── renderer/                    # Chi tiết trong plan-giao-dien.md
tests/
├── unit/
│   ├── project.service.test.ts
│   ├── dashboard.service.test.ts
│   ├── launcher.service.test.ts
│   └── excel-import.service.test.ts
├── integration/
│   └── sqlite-migrations.test.ts
└── e2e/
    └── mvp-smoke.spec.ts
```

---

## Danh sách Task triển khai (Tuần tự, mỗi Task 1 vòng TDD + Commit)

### Task CB-01: Khởi tạo dự án `electron-vite` + TypeScript Strict + Toolchain
**Skill:** `electron-best-practices`, `ponytail`, `git-workflow-and-versioning`
**Files:**
- Create: `package.json`, `tsconfig.json`, `tsconfig.node.json`, `tsconfig.web.json`, `electron.vite.config.ts`, `vitest.config.ts`, `eslint.config.mjs`, `.prettierrc`, `AGENTS.md`
- Create: `src/main/index.ts`, `src/preload/index.ts`, `src/renderer/index.html`, `src/renderer/src/main.tsx`, `src/renderer/src/App.tsx`

**Interfaces:**
- Produces: scripts `dev`, `build`, `typecheck`, `lint`, `test`, `db:generate`.

**Checklist:**
- [ ] **Step 1:** Khởi tạo `electron-vite` (React + TS), cấu hình `tsconfig` với `strict: true`, `noUncheckedIndexedAccess: true`.
- [ ] **Step 2:** Cấu hình `BrowserWindow` trong `src/main/index.ts` với `contextIsolation: true`, `nodeIntegration: false`, `sandbox: true`, chặn `setWindowOpenHandler`.
- [ ] **Step 3:** Tạo `AGENTS.md` ghi rõ luật kiến trúc, lệnh chạy, quy tắc cấm (tầng bộ nhớ 1).
- [ ] **Step 4:** Verify `npm run typecheck`, `npm run lint`, `npm test` (smoke test), khởi động `npm run dev` kiểm tra cửa sổ mở `< 3s`.
- [ ] **Step 5:** Commit `chore(scaffold): initialize electron-vite react typescript project`.

---

### Task CB-02: Shared Domain Contracts & Zod Schemas
**Skill:** `api-and-interface-design`, `test-driven-development`
**Files:**
- Create: `src/shared/types/project.ts`, `src/shared/types/dashboard.ts`, `src/shared/types/ipc.ts`
- Create: `src/shared/schemas/project.schema.ts`, `src/shared/schemas/launcher.schema.ts`, `src/shared/schemas/setting.schema.ts`
- Test: `tests/unit/schemas.test.ts`

**Interfaces:**
- Produces: `ProjectDto`, `CreateProjectInput`, `UpdateProjectInput`, `ProjectFilter`, `LauncherDto`, `DashboardSummary`, `IpcResult<T>`, `ProjectHubApi`.

**Checklist:**
- [ ] **Step 1 (Red):** Viết unit test kiểm tra Zod schema cho `CreateProjectInput` (bắt buộc `name`, `progress` 0–100, validate `repoUrl` nếu có) và `LauncherInput` (chặn `exePath` rỗng).
- [ ] **Step 2:** Chạy `npx vitest run tests/unit/schemas.test.ts` xác nhận FAIL.
- [ ] **Step 3 (Green):** Implement types và Zod schemas.
- [ ] **Step 4:** Chạy test + `npm run typecheck` xác nhận PASS.
- [ ] **Step 5:** Commit `feat(shared): define domain types, IPC contracts, and zod schemas`.

---

### Task CB-03: SQLite + Drizzle Schema, Migrations & Seed mặc định
**Skill:** `database-schema-designer`, `drizzle-orm-patterns`, `test-driven-development`
**Files:**
- Create: `drizzle.config.ts`, `src/main/db/schema.ts`, `src/main/db/client.ts`, `src/main/db/migrate.ts`, `src/main/db/seed.ts`
- Create: `drizzle/` (thư mục SQL migration sinh bởi `drizzle-kit generate`)
- Test: `tests/integration/sqlite-migrations.test.ts`

**Interfaces:**
- Produces: `createDbClient(dbPath: string)`, `runMigrations(db)`, `seedDefaults(db)` (idempotent).
- Tables MVP: `categories`, `projects`, `tech_tags`, `project_tech`, `launchers`, `settings` + indexes trên `projects(status_id, archived)`, `projects(updated_at)`, `projects(code)` UNIQUE.

**Checklist:**
- [ ] **Step 1 (Red):** Viết integration test trên SQLite in-memory (`:memory:`): chạy migration, chạy `seedDefaults()` 2 lần kiểm tra idempotent, kiểm tra ràng buộc UNIQUE `code` và `FOREIGN KEY ON`.
- [ ] **Step 2:** Chạy test xác nhận FAIL.
- [ ] **Step 3 (Green):** Viết Drizzle schema 3NF, sinh migration, cài đặt `client.ts` (bật `WAL`, `foreign_keys = ON`) và `seed.ts` (7 loại, 4 quy mô, 6 trạng thái, 3 mức ưu tiên từ mục 2.2 SRS + launcher mẫu VS Code / Antigravity / Terminal + settings mặc định `wip_limit=3`, `stale_days=7`).
- [ ] **Step 4:** Chạy test + `npm run typecheck` xác nhận PASS.
- [ ] **Step 5:** Commit `feat(db): add sqlite drizzle schema, migrations, and default seed`.

---

### Task CB-04: Repositories & ProjectService (CRUD, Mã `PRJ-001`, Soft-Archive, Lọc/Tìm kiếm)
**Skill:** `test-driven-development`, `drizzle-orm-patterns`, `ponytail`
**Files:**
- Create: `src/main/repositories/project.repo.ts`, `src/main/repositories/category.repo.ts`, `src/main/repositories/setting.repo.ts`
- Create: `src/main/services/project.service.ts`
- Test: `tests/unit/project.service.test.ts`

**Interfaces:**
- Produces: `ProjectService` (`list(filter)`, `getById(id)`, `create(input)`, `update(id, input)`, `archive(id)`, `hardDelete(id)`), `CategoryRepo`, `SettingRepo`.

**Checklist:**
- [ ] **Step 1 (Red):** Viết unit test bao phủ: sinh mã `PRJ-001` → `PRJ-002` không trùng kể cả khi xóa bản ghi cũ; lọc theo status/type/size/priority/techStack/keyword; benchmark 1.000 bản ghi lọc `< 200ms` (NFR-01); soft-archive mặc định.
- [ ] **Step 2:** Chạy test xác nhận FAIL.
- [ ] **Step 3 (Green):** Implement repo + service với SQLite transaction cho sinh mã và gắn `project_tech`.
- [ ] **Step 4:** Chạy test xác nhận PASS (kể cả ngưỡng `< 200ms` cho 1.000 bản ghi).
- [ ] **Step 5:** Commit `feat(core): implement project repository, service, and fast filtering`.

---

### Task CB-05: DashboardService & Bộ Máy Nhắc Nhở (FR-40, FR-42, FR-43)
**Skill:** `test-driven-development`, `ponytail`
**Files:**
- Create: `src/main/services/dashboard.service.ts`
- Test: `tests/unit/dashboard.service.test.ts`

**Interfaces:**
- Consumes: `ProjectRepo`, `SettingRepo`.
- Produces: `DashboardService.getSummary(now?: Date): DashboardSummary` gồm `{ total, activeCount, completedCount, overdueCount, avgActiveProgress, attentionCount, wipLimit, wipExceeded, reminders[] }`.

**Checklist:**
- [ ] **Step 1 (Red):** Viết test cho: vượt WIP limit (`activeCount > wipLimit`); dự án "Đang làm" thiếu `nextStep`; dự án "Đang làm" quá `N` ngày chưa cập nhật; dự án quá `deadline`; bỏ qua dự án đã `archived` hoặc `Hoàn thành`.
- [ ] **Step 2:** Chạy test xác nhận FAIL.
- [ ] **Step 3 (Green):** Implement `DashboardService` với injected clock `now` để test deterministic 100%.
- [ ] **Step 4:** Chạy test xác nhận PASS.
- [ ] **Step 5:** Commit `feat(dashboard): add metrics aggregation and WIP/staleness reminder engine`.

---

### Task CB-06: LauncherService & An Toàn Thực Thi Ngoài (FR-10..14, NFR-04)
**Skill:** `electron-best-practices`, `security-and-hardening`, `test-driven-development`
**Files:**
- Create: `src/main/repositories/launcher.repo.ts`, `src/main/services/launcher.service.ts`
- Test: `tests/unit/launcher.service.test.ts`

**Interfaces:**
- Produces: `LauncherService` (`list()`, `upsert()`, `remove()`, `openFolder(folderPath)`, `openWithLauncher(launcherId, folderPath)`, `validatePath(targetPath)`).

**Checklist:**
- [ ] **Step 1 (Red):** Viết test với mock `fs` & `spawn`: đường dẫn có khoảng trắng; thay thế placeholder `{path}` thành phần tử mảng `args[]`; từ chối `FOLDER_NOT_FOUND` / `LAUNCHER_NOT_FOUND`; xác nhận `spawn` luôn gọi với `shell: false`.
- [ ] **Step 2:** Chạy test xác nhận FAIL.
- [ ] **Step 3 (Green):** Implement `LauncherService` tách injectable executor để test không mở app thật trên CI.
- [ ] **Step 4:** Chạy test xác nhận PASS.
- [ ] **Step 5:** Commit `feat(launcher): add validated folder opener and safe IDE launcher service`.

---

### Task CB-07: ExcelImportService (FR-70 — Import `quan_ly_du_an.xlsx`)
**Skill:** `test-driven-development`, `security-and-hardening`
**Files:**
- Create: `src/main/services/excel-import.service.ts`
- Test: `tests/unit/excel-import.service.test.ts`

**Interfaces:**
- Produces: `ExcelImportService.preview(filePath)` và `ExcelImportService.importFile(filePath)` trả `{ imported, skipped, errors[] }`.

**Checklist:**
- [ ] **Step 1 (Red):** Tạo fixture Excel giả lập bằng `exceljs` trong test (đủ 2 sheet `Danh mục` và `Dự án`), test import chuẩn, test import lặp (skip trùng `code`), test dòng lỗi thiếu tên/sai ngày.
- [ ] **Step 2:** Chạy test xác nhận FAIL.
- [ ] **Step 3 (Green):** Implement parser map đúng 16 trường mục 2.2 SRS, bọc toàn bộ ghi DB trong 1 SQLite transaction.
- [ ] **Step 4:** Chạy test xác nhận PASS.
- [ ] **Step 5:** Commit `feat(import): add transactional excel importer for project tracking workbook`.

---

### Task CB-08: IPC Layer (`ipcMain` + `preload` `contextBridge`) & Nghiệm Thu Codebase
**Skill:** `api-and-interface-design`, `electron-best-practices`, `code-review-and-quality`, `security-and-hardening`, `verification-before-completion`
**Files:**
- Create: `src/main/ipc/register-handlers.ts`
- Modify: `src/main/index.ts`, `src/preload/index.ts`, `src/renderer/src/env.d.ts`

**Interfaces:**
- Produces: `window.projectHub` với đầy đủ namespace `projects`, `categories`, `launchers`, `dashboard`, `settings`, `importExport`, `dialog` (chọn thư mục/file native).

**Checklist:**
- [ ] **Step 1:** Đăng ký toàn bộ `ipcMain.handle` có validate Zod + wrapper trả `{ ok: true, data } | { ok: false, error: { code, message } }`.
- [ ] **Step 2:** Expose đúng danh sách method qua `contextBridge` (không lộ `ipcRenderer` thô).
- [ ] **Step 3:** Chạy `code-review-and-quality` + `security-and-hardening` rà toàn bộ `src/main/` và `src/preload/`.
- [ ] **Step 4:** Chạy `verification-before-completion`: `npm run typecheck`, `npm run lint`, `npm test` — toàn bộ xanh 100%.
- [ ] **Step 5:** Commit `feat(ipc): wire typed preload bridge and validated main IPC handlers`.

---

## Quy Trình GitHub, CI/CD & Điều Phối Skills Bắt Buộc

Mọi task `CB-01..CB-08` tuân thủ đúng chuỗi sau:

1. **Nhánh (Trunk-based — `git-workflow-and-versioning`):** Tạo nhánh ngắn ngày từ `main` (`feat/cb-01-scaffold`, `fix/...`, `chore/...`), không commit trực tiếp lên `main` khi đã có mã nguồn.
2. **TDD & Tối giản (`test-driven-development` + `ponytail`):** Viết test fail trước (Red) → code tối giản vừa đủ pass (Green) → refactor; không cài thư viện ngoài phạm vi MVP.
3. **Debug (`systematic-debugging`):** Gặp lỗi phải tái hiện và chứng minh root cause trước khi sửa.
4. **Cổng Review & Bảo mật (`code-review-and-quality` + `security-and-hardening`):** Bắt buộc review trước khi merge với mọi thay đổi chạm `ipcMain`, `preload`, `fs`, `child_process.spawn`, hoặc SQLite migration; soi `git diff --staged` chặn lộ `.agents/`, `*.db`, `.env`, đường dẫn máy cá nhân.
5. **Nghiệm thu & CI (`verification-before-completion` + `ci-cd-and-automation`):** Chạy `npm run typecheck`, `npm run lint`, `npm test`; sau `CB-01` bật thêm `npm run build` và `npm audit` trong `.github/workflows/ci.yml` trên `windows-latest`.
6. **Commit & ADR (`git-workflow-and-versioning` + `documentation-and-adrs`):** Commit atomic theo Conventional Commits (`feat(scope):`, `fix(scope):`, `chore(scope):`); ghi ADR vào `docs/adr/` cho quyết định kiến trúc lớn (Electron/SQLite, bảo mật IPC/Launcher).
7. **Release cuối Phase 1:** Cấu hình `electron-builder.yml` + `.github/workflows/release.yml`, cập nhật `CHANGELOG.md`, gắn annotated tag SemVer (`v0.1.0`).
8. **Đóng phiên (`handoff`):** Cập nhật bảng tiến độ và ghi thêm 1 mục vào **Nhật ký phiên làm việc** trong [`progress-codebase.md`](./progress-codebase.md).


