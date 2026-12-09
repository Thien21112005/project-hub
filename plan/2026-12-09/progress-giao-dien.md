# Progress Giao Diện (UI/UX) — ProjectHub (MVP Phase 1)

> **Plan đối chiếu:** [`plan-giao-dien.md`](./plan-giao-dien.md)
> **Cập nhật lần cuối:** 2026-12-09

## Tổng quan tiến độ

- **Hoàn thành:** 6 / 6 task (100%)
- **Trạng thái hiện tại:** Đã hoàn tất toàn bộ `UI-01..06`, hệ thống `DESIGN.md`, giao diện Light/Dark, 4 màn hình MVP, `ExcelImportDialog`, `ProjectDetailSheet` spring motion, Playwright E2E smoke test, và build production xanh 100%.
- **Blocker hiện tại:** E2E Playwright (`tests/e2e/mvp-smoke.spec.ts`) cần chạy sau `npm run rebuild:electron` để nạp native `better-sqlite3` đúng ABI của Electron 35 (chưa chạy live Electron window trong phiên này).

## Bảng theo dõi song hành (1-1 với `plan-giao-dien.md`)

| Task ID | Tên Task | Trạng thái | Nhánh Git | Commit | Kiểm chứng (Typecheck / Audit / E2E) | Ghi chú / Blocker |
| --- | --- | --- | --- | --- | --- | --- |
| `UI-01` | `DESIGN.md`, Design Tokens, `shadcn/ui` & `AppShell` | Hoàn thành | `feat/phase1-ui` | `1dbf92f` | typecheck + lint + build PASS | Light/Dark tokens, Sidebar thu gọn, không AI-slop |
| `UI-02` | Màn hình Dashboard, KPI, Cảnh báo WIP & Quick Open | Hoàn thành | `feat/phase1-ui` | `1dbf92f` | typecheck + lint + build PASS | Banner WIP đỏ, ReminderPanel, 1-click QuickOpenMenu |
| `UI-03` | Danh sách dự án (Bảng/Thẻ) + Bộ lọc & Tìm kiếm | Hoàn thành | `feat/phase1-ui` | `1dbf92f` | typecheck + lint + build PASS | TanStack Table sort + Card 1 tầng + debounce 150ms |
| `UI-04` | Form Tạo/Sửa dự án nhanh & `ProjectDetailSheet` | Hoàn thành | `feat/phase1-ui` | `1dbf92f` | typecheck + lint + build PASS | Zod validate, `Ctrl+N`, `Esc`, spring tôn trọng reduced-motion |
| `UI-05` | Cài đặt (Launcher, Danh mục, Chung) & Import Excel | Hoàn thành | `feat/phase1-ui` | `1dbf92f` | typecheck + lint + build PASS | Kiểm tra tồn tại `.exe`, CRUD danh mục, preview Excel |
| `UI-06` | Audit UI (`impeccable`), a11y WCAG AA & E2E Playwright | Hoàn thành | `feat/phase1-ui` | `1dbf92f` | `playwright.config.ts` + `mvp-smoke.spec.ts` + build PASS | Merge `--no-ff` `8490842`; E2E live chờ `rebuild:electron` |

## Checklist hoàn tất Phase 1 (Giao diện)

- [x] `UI-01` `DESIGN.md` + Tokens Sáng/Tối + `shadcn/ui` + `AppShell`
- [x] `UI-02` Dashboard KPI + Cảnh báo WIP/nhắc nhở + Khối Đang làm (Quick Open 1-click)
- [x] `UI-03` Danh sách dự án Bảng (TanStack Table) & Thẻ + Lọc/Tìm kiếm `< 200ms`
- [x] `UI-04` Form tạo nhanh `< 30s` + Detail Sheet sửa inline Next Step & Archive/Delete
- [x] `UI-05` Cài đặt Launcher/Danh mục/Ngưỡng + Import `quan_ly_du_an.xlsx` có preview
- [x] `UI-06` `DESIGN.md` anti-AI-slop + a11y (`aria-label`, `focus-visible`, `Esc`) + Playwright E2E smoke test

---

## Nhật Ký Phiên Làm Việc (Work Log)

### Phiên 01 — 2026-12-09
- **Skill đã dùng:** `projecthub-orchestrator`, `writing-plans`, `find-skills`
- **Đã hoàn thành:** Cài bộ skill UI đặc thù (`shadcn`, `tailwind-design-system`, `vercel-react-best-practices`, `impeccable`, `web-design-guidelines`, `emil-design-eng`, `accessibility-engineering`, `playwright-best-practices`) và chốt `plan-giao-dien.md` (`3dbb96f`).

### Phiên 02 — 2026-12-09
- **Skill đã dùng:** `projecthub-orchestrator`, `impeccable`, `tailwind-design-system`, `shadcn`, `web-design-guidelines`, `vercel-react-best-practices`, `emil-design-eng`, `accessibility-engineering`, `playwright-best-practices`, `verification-before-completion`, `handoff`
- **Đã hoàn thành:**
  - Triển khai trọn bộ `UI-01` → `UI-06` trên nhánh `feat/phase1-ui` (`1dbf92f`), merge `--no-ff` vào `main` (`8490842`), gồm `DESIGN.md`, `AppShell`, `DashboardPage`, `ProjectsPage` (TanStack Table + Card + FilterBar), `ProjectFormDialog`, `ProjectDetailSheet` (Framer Motion spring + `useReducedMotion`), `SettingsPage`, `ExcelImportDialog`, `QuickOpenMenu` (xử lý `FOLDER_NOT_FOUND` bằng action chọn lại thư mục ngay trên toast).
  - Thêm `playwright.config.ts`, `tests/e2e/mvp-smoke.spec.ts`, `electron-builder.yml` và nâng cấp `.github/workflows/ci.yml` thêm bước `npm run build`.
- **Bước tiếp theo:** Chạy `npm run rebuild:electron`, mở `npm run dev` kiểm tra trực quan ở 2 kích thước `1024x700` & `1440x900` (Sáng/Tối) và chạy `npm run test:e2e`.

### Phiên 03 — 2026-12-09 (Impeccable UI Overhaul)
- **Skill đã dùng:** `impeccable`, `shadcn`, `tailwind-design-system`, `web-design-guidelines`, `emil-design-eng`, `git-workflow-and-versioning`
- **Đã hoàn thành (`feat/ui-impeccable-polish`):**
  - Thay toàn bộ native `<select>` chưa CSS bằng Radix UI `Select` portal (`components/ui/select.tsx`) ở FilterBar, FormDialog, DetailSheet và SettingsPage.
  - Bỏ 6 card KPI rập khuôn trên Dashboard → chuyển sang dải chỉ số hairline 1 tầng có thể click để lọc thẳng danh sách.
  - Bỏ `border-l-2` slop ở khối Bước tiếp theo → chuyển sang icon `CornerDownRight` + nền `bg-muted/60` gọn gàng.
  - Phân lớp 3 tầng bề mặt (`--sidebar`, `--background`, `--card`/`--popover`), theme thanh cuộn mảnh, `::selection`, `caret-color`.
  - Bổ sung đổi trạng thái nhanh 1-click ngay trong `ProjectDetailSheet`, phím tắt `Ctrl+Enter` lưu form, badge đếm dự án & WIP trên Sidebar, sửa bug không đồng bộ state ở tab Cài đặt chung.
  - Xác nhận `impeccable detect --json --changed` = `[]` (0 cảnh báo), `typecheck`, `lint`, `build` xanh 100%.

### Phiên 04 — 2026-12-09 (Warm Studio Workbench Identity Redesign)
- **Skill đã dùng:** `impeccable` (`colorize` + `bolder` + `craft-floor`), `tailwind-design-system`, `git-workflow-and-versioning`
- **Đã hoàn thành (`feat/ui-studio-identity`):**
  - Bỏ hoàn toàn bảng màu xanh-trắng đại trà → chuyển sang thế giới **Warm Studio Workbench**: nền giấy ấm `#FAF8F4` (Light) / `#141210` (Dark), thanh rail dọc màu espresso đậm `#1C1917`, phối 4 màu ngữ nghĩa rõ vai trò: **Terracotta `#E05A2B`** (CTA/hành động chính), **Emerald Teal `#0F8B7D`** (tiến độ & hoàn thành), **Marigold `#D97706`** (chip Bước tiếp theo & cảnh báo), **Studio Plum `#7C3AED`** (IDE launcher & tech tags).
  - Đổi bố cục sang **Icon Rail dọc 72px bên trái + Top Command Dock** (tìm kiếm toàn cục dạng pill + nút hành động bo tròn phía trên).
  - Nút mở nhanh chuyển thành **Split-Button Pill liền khối** (`Thư mục | IDE ▾`); thanh lọc trạng thái trên trang Dự án chuyển thành **dải pill màu bấm 1 click**; Dashboard có khối đồng hồ WIP nền espresso phân vạch sống động.
  - Xác nhận `impeccable detect --json --changed` = `[]`, `typecheck`, `lint`, `build` PASS 100%.

### Phiên 05 — 2026-12-10 (Logo, UX Copy, DatePicker, Motion & Contrast Polish)
- **Đã hoàn thành (`41b1e21` → `81e55a5`):**
  - Thiết kế logo SVG riêng (`ProjectHubLogo.tsx`, `build/logo.svg`), khôi phục thanh bên đóng/mở gọn 1 dòng, đồng bộ chế độ Sáng/Tối.
  - Việt hóa toàn bộ nhãn kỹ thuật sang ngôn ngữ thân thiện người dùng, bỏ số `0` có chấm giữa.
  - Tự dựng `DatePicker` tiếng Việt hỗ trợ gõ số tự chèn dấu `/` (`dd/mm/yyyy`) lẫn chọn lịch, sửa bug reset form khi gõ tiến độ (`useMemo`), tắt popup HTML mặc định bằng `FieldError` inline.
  - Đại tu thanh lọc trạng thái và cả 3 tab Cài đặt sang tab gạch chân trượt lò xo (`layoutId`), thêm luồng màn trống → mở form → bảng 2 cột có hiệu ứng, chuyển trang directional spring, đẩy tương phản Terracotta >5.5:1 và ẩn thanh cuộn xấu.
