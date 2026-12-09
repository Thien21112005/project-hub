# Progress Codebase — ProjectHub (MVP Phase 1)

> **Plan đối chiếu:** [`plan-codebase.md`](./plan-codebase.md)
> **Cập nhật lần cuối:** 2026-12-09

## Tổng quan tiến độ

- **Hoàn thành:** 0 / 8 task (0%)
- **Trạng thái hiện tại:** Đã chốt kế hoạch kiến trúc & chia task; sẵn sàng bắt đầu `Task CB-01`.
- **Blocker hiện tại:** Chưa có (nên chốt 6 câu hỏi mở ở mục 9.2 SRS bằng `grill-me` trước khi vào `CB-03`/`CB-06` nếu muốn khóa sẵn đường dẫn Antigravity và tên app chính thức).

## Bảng theo dõi song hành (1-1 với `plan-codebase.md`)

| Task ID | Tên Task | Trạng thái | Nhánh Git | Commit | Kiểm chứng (Typecheck / Lint / Test) | Ghi chú / Blocker |
| --- | --- | --- | --- | --- | --- | --- |
| `CB-01` | Khởi tạo `electron-vite` + TS Strict + Toolchain | Chưa làm | `feat/cb-01-scaffold` | — | Chưa chạy | Bắt đầu đầu tiên |
| `CB-02` | Shared Domain Contracts & Zod Schemas | Chưa làm | `feat/cb-02-shared-contracts` | — | Chưa chạy | Phụ thuộc `CB-01` |
| `CB-03` | SQLite + Drizzle Schema, Migrations & Seed | Chưa làm | `feat/cb-03-sqlite-drizzle` | — | Chưa chạy | Phụ thuộc `CB-02` |
| `CB-04` | Repositories & ProjectService (CRUD, `PRJ-001`, Filter) | Chưa làm | `feat/cb-04-project-service` | — | Chưa chạy | Phụ thuộc `CB-03`; test `< 200ms` / 1.000 dòng |
| `CB-05` | DashboardService & Bộ Máy Nhắc Nhở | Chưa làm | `feat/cb-05-dashboard-service` | — | Chưa chạy | Phụ thuộc `CB-04` |
| `CB-06` | LauncherService & An Toàn Thực Thi Ngoài | Chưa làm | `feat/cb-06-launcher-service` | — | Chưa chạy | Phụ thuộc `CB-03`; cần xác nhận lệnh mở Antigravity trên máy |
| `CB-07` | ExcelImportService (`quan_ly_du_an.xlsx`) | Chưa làm | `feat/cb-07-excel-import` | — | Chưa chạy | Phụ thuộc `CB-04` |
| `CB-08` | IPC Layer (`ipcMain` + `preload`) & Nghiệm Thu | Chưa làm | `feat/cb-08-ipc-bridge` | — | Chưa chạy | Phụ thuộc `CB-04..07` |

## Checklist hoàn tất Phase 1 (Codebase)

- [ ] `CB-01` Khởi tạo `electron-vite` + TS Strict + `AGENTS.md`
- [ ] `CB-02` Shared Domain Contracts & Zod Schemas
- [ ] `CB-03` SQLite + Drizzle Schema, Migrations & Seed mặc định
- [ ] `CB-04` Repositories & `ProjectService` (đạt benchmark `< 200ms` cho 1.000 dự án)
- [ ] `CB-05` `DashboardService` & cảnh báo WIP / bỏ quên / thiếu Next Step
- [ ] `CB-06` `LauncherService` (validate path + `spawn` với `shell: false`)
- [ ] `CB-07` `ExcelImportService` (transactional, báo cáo chi tiết)
- [ ] `CB-08` Typed IPC Bridge + Security/Code Review + Full Verification xanh 100%


---

## Nhật Ký Phiên Làm Việc (Work Log)

### Phiên 01 — 2026-12-09
- **Skill đã dùng:** `projecthub-orchestrator`, `writing-plans`, `git-workflow-and-versioning`, `ci-cd-and-automation`, `find-skills`
- **Đã hoàn thành:**
  - Cài local 29 skill con + tạo skill mẹ `/projecthub-orchestrator` trong `.agents/skills/` (đã đưa vào `.gitignore`).
  - Khởi tạo repo GitHub (`README.md` song ngữ, `LICENSE`, `CHANGELOG.md`, `CONTRIBUTING.md`, `.github/` templates & CI, chuyển SRS vào `docs/`, set Description + 12 Topics) và push bản đầu `6cacacc` lên `origin/main`.
  - Chốt `plan-codebase.md` (8 task `CB-01..08`, kiến trúc 3 lớp `shared`/`main`/`preload`, 5 Review Focus failure modes, quy trình GitHub/CI/Skills).
- **Quyết định kỹ thuật:** Tách hoàn toàn logic nghiệp vụ khỏi React để test bằng Vitest; khóa `contextIsolation: true`, `nodeIntegration: false`, `sandbox: true`, `spawn(..., { shell: false })`; không kéo thư viện Phase 2–5 vào MVP.
- **Blocker / Cần chốt:** Đường dẫn/lệnh mở `Antigravity` trên Windows (cho `CB-06`) và xác nhận giữ tên `ProjectHub`.
- **Bước tiếp theo:** Chốt nhanh câu hỏi mở mục 9.2 SRS (`grill-me`) hoặc tạo nhánh `feat/cb-01-scaffold` bắt đầu `Task CB-01`.
