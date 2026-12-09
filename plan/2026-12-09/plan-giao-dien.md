# Plan Giao Diện (UI/UX & Design System) — ProjectHub (MVP Phase 1)

> **Điều phối:** `/projecthub-orchestrator`
> **Skill thực thi bắt buộc:** `impeccable` + `shadcn` + `tailwind-design-system` + `web-design-guidelines` + `vercel-react-best-practices` + `emil-design-eng` + `accessibility-engineering` + `playwright-best-practices` + `verification-before-completion`
> **Tiến độ song hành:** [`progress-giao-dien.md`](./progress-giao-dien.md)

**Goal:** Xây dựng hệ thống thiết kế (`DESIGN.md` + design tokens) và toàn bộ màn hình giao diện MVP cho ProjectHub theo phong cách công cụ desktop dành cho lập trình viên: mật độ thông tin rõ nét, tốc độ cao, thao tác tối đa 2 click để mở dự án, không AI-slop, chuẩn keyboard-first và WCAG 2.2 AA.

**Architecture:** `src/renderer/src/` tổ chức theo feature-sliced gọn nhẹ:
- `styles/` + `DESIGN.md` — Design tokens CSS variables (Light/Dark), typography scale, spacing 4/8px.
- `components/ui/` — Primitive components từ `shadcn/ui` (Radix UI + Tailwind, không viết lại dropdown/dialog từ đầu).
- `components/layout/` — AppShell desktop (Sidebar thu gọn được, Topbar tìm kiếm nhanh, Main viewport cuộn độc lập).
- `features/` — Tách từng màn hình chính (`dashboard/`, `projects/`, `settings/`, `import-export/`), chỉ gọi dữ liệu qua `window.projectHub.*` và Zustand store mỏng.

**Tech Stack:** React 18, TypeScript (strict), Tailwind CSS, `shadcn/ui` (Radix UI), `lucide-react`, Framer Motion, Zustand, TanStack Table.

**Spec:** [`docs/SRS - ProjectHub (App desktop quản lý dự án cho dân IT).md`](../../docs/SRS%20-%20ProjectHub%20(App%20desktop%20qu%E1%BA%A3n%20l%C3%BD%20d%E1%BB%B1%20%C3%A1n%20cho%20d%C3%A2n%20IT).md) (Mục 3.1, 3.2, 3.3, 3.5, 3.8, 4, 6)

---

## Global Constraints (Khóa cứng từ SRS & Anti-AI-Slop)

- **NFR-06 Tốc độ thao tác:** Thêm dự án mới `< 30 giây`; mở dự án bằng thư mục hoặc IDE trong **tối đa 2 click**.
- **NFR-09 Phong cách desktop dev tool:** Gọn, phím tắt đầy đủ, hỗ trợ chế độ Sáng/Tối đồng bộ ngay từ tầng token.
- **Anti-AI-Slop (`impeccable`):**
  - Cấm gradient tím-hồng trang trí, cấm glassmorphism mờ đục vô cớ, cấm card lồng card nhiều tầng.
  - Phân cấp thị giác bằng typography weight, màu neutral có độ tương phản đạt WCAG AA (`>= 4.5:1`), viền 1px sắc nét (`border-border`), và 1 màu accent duy nhất cho hành động chính.
  - **Bước tiếp theo (`nextStep`)** là thông tin quan trọng nhất: luôn có vị trí thị giác ưu tiên trên cả Dashboard lẫn dòng/thẻ dự án.
- **Chuyển động có kỷ luật (`emil-design-eng`):** Thời lượng micro-interaction `150–220ms`, spring vừa phải cho modal/drawer/popover, tôn trọng `prefers-reduced-motion`, không làm chậm phản hồi dưới ngưỡng `INP < 200ms`.

---

## Review Focus (5 Failure Modes giao diện bắt buộc kiểm thử)

1. **Đường dẫn thư mục hoặc `nextStep` quá dài (150+ ký tự):** Phải truncate gọn kèm tooltip/title xem đầy đủ, không vỡ cột bảng hay tràn ngang cửa sổ `1024x700`.
2. **Trạng thái rỗng (Empty State) & Trạng thái chưa tìm thấy kết quả lọc:** Phân biệt rõ "chưa có dự án nào" (CTA Tạo dự án + Import Excel) với "không khớp bộ lọc" (nút Xóa bộ lọc).
3. **Thư mục dự án bị đổi tên / không tồn tại (FR-14):** Khi bấm Mở thư mục / Mở bằng mà IPC báo `FOLDER_NOT_FOUND`, hiện banner/toast hành động ngay có nút **"Chọn lại thư mục"** mở dialog chọn path mới.
4. **Cảnh báo vượt WIP limit (FR-42) & thiếu Next Step (FR-43):** Hiển thị rõ nhưng không chặn thao tác lưu; người dùng nhấn vào cảnh báo trên Dashboard sẽ lọc/mở thẳng tới các dự án cần chú ý.
5. **Điều hướng bàn phím & Focus Trap (`accessibility-engineering`):** Mọi modal/dialog/popover đóng bằng `Esc`, giữ focus đúng, nút icon-only bắt buộc có `aria-label` và tooltip rõ phím tắt.

---

## Kiến trúc màn hình & Cấu trúc `src/renderer/src/`

```text
DESIGN.md                              # Tầng bộ nhớ 2: tokens, palette, typography, spacing, anti-patterns
src/renderer/src/
├── styles/
│   └── globals.css                    # Tailwind + CSS variables (Light / Dark)
├── stores/
│   ├── use-project-store.ts           # Danh sách, filter, viewMode (table/card), selectedProjectId
│   └── use-ui-store.ts                # Theme, sidebarCollapsed, activeModal
├── components/
│   ├── ui/                            # shadcn/ui: button, input, badge, dialog, sheet, dropdown-menu, table, tabs, toast, tooltip, select, separator
│   ├── layout/
│   │   ├── AppShell.tsx               # Sidebar trái (220px / 60px collapsed) + Content panel
│   │   └── PageHeader.tsx             # Tiêu đề trang + thanh action cố định
│   └── common/
│       ├── StatusBadge.tsx            # Badge màu theo Category.color (đạt tương phản AA)
│       ├── QuickOpenMenu.tsx          # Nút 1-click Mở thư mục + dropdown Mở bằng Launcher
│       └── EmptyState.tsx             # Component trạng thái rỗng dùng chung
└── features/
    ├── dashboard/
    │   ├── DashboardPage.tsx          # 4 KPI cards + Cảnh báo WIP/nhắc nhở + Dự án đang làm + Next Step
    │   ├── KpiCard.tsx
    │   └── ReminderPanel.tsx
    ├── projects/
    │   ├── ProjectsPage.tsx           # Filter bar + chuyển đổi Bảng / Thẻ + nút Tạo dự án
    │   ├── ProjectFilterBar.tsx       # Tìm kiếm debounce + lọc Trạng thái/Loại/Quy mô/Ưu tiên/Tech
    │   ├── ProjectTable.tsx           # TanStack Table (sort, cột Next Step nổi bật, nút Mở nhanh trên từng dòng)
    │   ├── ProjectCardGrid.tsx        # Lưới thẻ (card view) gọn 1 tầng
    │   ├── ProjectFormDialog.tsx      # Form tạo/sửa nhanh < 30s (validate Zod, chọn thư mục native)
    │   └── ProjectDetailSheet.tsx     # Panel chi tiết dự án: thông tin, Next Step sửa nhanh inline, Archive/Delete xác nhận
    ├── settings/
    │   ├── SettingsPage.tsx           # Tab: Launcher | Danh mục | Chung (WIP limit, ngày nhắc, theme)
    │   ├── LauncherSettingsTab.tsx    # CRUD Launcher + mẫu VS Code / Antigravity / Terminal + test đường dẫn
    │   └── CategorySettingsTab.tsx    # CRUD danh mục động (Loại, Trạng thái, Quy mô, Ưu tiên)
    └── import-export/
        └── ExcelImportDialog.tsx      # Chọn file .xlsx → Preview số dòng/lỗi → Xác nhận Import
```

---

## Danh sách Task triển khai (Tuần tự, có cổng Audit UI & E2E)

### Task UI-01: Thiết kế `DESIGN.md`, Design Tokens & Cài `shadcn/ui` + AppShell
**Skill:** `impeccable`, `tailwind-design-system`, `shadcn`, `web-design-guidelines`
**Files:**
- Create: `DESIGN.md`, `components.json`, `src/renderer/src/styles/globals.css`
- Create: `src/renderer/src/components/ui/*` (chỉ các primitive cần cho MVP)
- Create: `src/renderer/src/components/layout/AppShell.tsx`, `src/renderer/src/components/layout/PageHeader.tsx`, `src/renderer/src/stores/use-ui-store.ts`

**Checklist:**
- [ ] **Step 1:** Dùng `impeccable` chốt `DESIGN.md`: bảng màu neutral sắc nét (Light + Dark), font UI (`Inter`/`Geist`) + mono (`JetBrains Mono` cho mã `PRJ-001` và đường dẫn), lưới spacing 4/8px, quy tắc density cho desktop Windows.
- [ ] **Step 2:** Cấu hình Tailwind + `shadcn/ui`, cài đúng bộ primitive MVP (`button`, `input`, `badge`, `dialog`, `sheet`, `dropdown-menu`, `select`, `table`, `tabs`, `tooltip`, `sonner`/`toast`).
- [ ] **Step 3:** Dựng `AppShell` gồm Sidebar cố định (Dashboard, Dự án, Cài đặt, nút Import Excel nhanh) + chuyển đổi Light/Dark mode mượt.
- [ ] **Step 4:** Chạy `impeccable` audit bước đầu + `npm run typecheck` + kiểm tra hiển thị ở 2 kích thước cửa sổ (`1024x700` và `1440x900`).
- [ ] **Step 5:** Commit `feat(ui): establish design system tokens, shadcn primitives, and desktop AppShell`.

---

### Task UI-02: Màn hình Dashboard & Khu Vực Cảnh Báo (FR-40, FR-42, FR-43)
**Skill:** `impeccable`, `web-design-guidelines`, `vercel-react-best-practices`
**Files:**
- Create: `src/renderer/src/features/dashboard/DashboardPage.tsx`, `KpiCard.tsx`, `ReminderPanel.tsx`
- Create: `src/renderer/src/components/common/QuickOpenMenu.tsx`, `StatusBadge.tsx`

**Checklist:**
- [ ] **Step 1:** Dựng hàng thẻ KPI (Tổng dự án, Đang làm + tỷ lệ WIP limit, Hoàn thành, Trễ hạn, Tiến độ TB, Cần chú ý).
- [ ] **Step 2:** Dựng banner cảnh báo đỏ khi `wipExceeded === true` và danh sách nhắc nhở (thiếu `nextStep`, quá `N` ngày chưa cập nhật, sắp/quá deadline).
- [ ] **Step 3:** Dựng khối **"Đang làm lúc này"** hiển thị từng dự án Active kèm `nextStep` nổi bật và `QuickOpenMenu` (1 click mở thư mục / mở IDE).
- [ ] **Step 4:** Xử lý đầy đủ loading skeleton, empty state (CTA Tạo dự án / Import Excel), và xử lý lỗi `FOLDER_NOT_FOUND` (nút chọn lại thư mục ngay trên toast).
- [ ] **Step 5:** Commit `feat(ui): build MVP dashboard with KPIs, WIP alerts, and quick-open active list`.

---

### Task UI-03: Danh Sách Dự Án (Bảng & Thẻ) + Bộ Lọc & Tìm Kiếm Nhanh (FR-04, FR-05)
**Skill:** `vercel-react-best-practices`, `web-design-guidelines`, `shadcn`
**Files:**
- Create: `src/renderer/src/stores/use-project-store.ts`
- Create: `src/renderer/src/features/projects/ProjectsPage.tsx`, `ProjectFilterBar.tsx`, `ProjectTable.tsx`, `ProjectCardGrid.tsx`

**Checklist:**
- [ ] **Step 1:** Dựng `ProjectFilterBar`: ô tìm kiếm có debounce (`150ms`), bộ lọc đa tiêu chí (Trạng thái, Loại, Quy mô, Ưu tiên, Tech stack), nút xóa nhanh bộ lọc, toggle **Bảng / Thẻ**.
- [ ] **Step 2:** Dựng `ProjectTable` bằng TanStack Table: cột Mã (`PRJ-001` mono), Tên + Tech tags, Trạng thái, Ưu tiên, Tiến độ (thanh mảnh + %), **Bước tiếp theo** (ưu tiên độ rộng), Cập nhật lần cuối, nút Mở nhanh ngay trên mỗi dòng.
- [ ] **Step 3:** Dựng `ProjectCardGrid` 1 tầng gọn gàng (không lồng card), cùng bộ action mở nhanh.
- [ ] **Step 4:** Kiểm tra render mượt với 1.000 bản ghi mock (`< 200ms` khi gõ tìm kiếm/lọc).
- [ ] **Step 5:** Commit `feat(ui): implement project list table/card views and multi-criteria filtering`.

---

### Task UI-04: Form Tạo/Sửa Dự Án Nhanh & Chi Tiết Dự Án (FR-01, FR-03, FR-10..14, FR-20)
**Skill:** `emil-design-eng`, `shadcn`, `accessibility-engineering`
**Files:**
- Create: `src/renderer/src/features/projects/ProjectFormDialog.tsx`, `ProjectDetailSheet.tsx`

**Checklist:**
- [ ] **Step 1:** Dựng `ProjectFormDialog` tối ưu nhập dưới 30 giây: chỉ yêu cầu `Tên dự án` + gợi ý `Bước tiếp theo`, các trường phụ nhóm gọn, nút chọn thư mục bằng dialog native Electron, validate trực tiếp bằng Zod schema dùng chung từ `src/shared/`.
- [ ] **Step 2:** Dựng `ProjectDetailSheet` (slide-over bên phải với spring physics từ `emil-design-eng`): xem đủ thông tin, sửa nhanh `Bước tiếp theo` & `Tiến độ` inline, nút Mở thư mục / Mở bằng / Archive / Xóa hẳn (có hộp thoại xác nhận nhập tên hoặc bấm xác nhận 2 bước).
- [ ] **Step 3:** Verify phím tắt (`N` hoặc `Ctrl+N` mở form tạo mới, `Esc` đóng, `Ctrl+Enter` lưu).
- [ ] **Step 4:** Commit `feat(ui): add fast project create/edit dialog and detail slide-over`.

---

### Task UI-05: Màn Hình Cài Đặt (Launcher, Danh Mục, Ngưỡng Nhắc) & Import Excel (FR-08, FR-11, FR-70, FR-74)
**Skill:** `shadcn`, `web-design-guidelines`, `emil-design-eng`
**Files:**
- Create: `src/renderer/src/features/settings/SettingsPage.tsx`, `LauncherSettingsTab.tsx`, `CategorySettingsTab.tsx`
- Create: `src/renderer/src/features/import-export/ExcelImportDialog.tsx`

**Checklist:**
- [ ] **Step 1:** Dựng tab **Launcher**: danh sách launcher (VS Code, Antigravity, Terminal...), thêm/sửa/xóa, chọn file `.exe` qua dialog native, nhập `args_template` (gợi ý `{path}`), badge xanh/đỏ báo file `.exe` có tồn tại trên máy không.
- [ ] **Step 2:** Dựng tab **Danh mục**: thêm/sửa/sắp xếp/đổi màu cho 4 nhóm (Loại, Trạng thái, Quy mô, Ưu tiên) không cần sửa code.
- [ ] **Step 3:** Dựng tab **Chung**: chỉnh giới hạn dự án "Đang làm" (mặc định 3), số ngày nhắc bỏ quên (mặc định 7), chọn theme Sáng/Tối/Theo hệ thống.
- [ ] **Step 4:** Dựng `ExcelImportDialog`: chọn `quan_ly_du_an.xlsx` → hiển thị preview (tổng dòng, số dòng hợp lệ, cảnh báo lỗi) → bấm Import → hiện báo cáo kết quả và reload danh sách.
- [ ] **Step 5:** Commit `feat(ui): add settings tabs (launchers, categories, preferences) and excel import dialog`.

---

### Task UI-06: Audit UI/UX Toàn Diện, Accessibility & E2E Playwright Smoke Suite
**Skill:** `impeccable`, `accessibility-engineering`, `playwright-best-practices`, `performance-optimization`, `verification-before-completion`
**Files:**
- Create: `tests/e2e/mvp-smoke.spec.ts`
- Modify: Các component cần polish sau audit

**Checklist:**
- [ ] **Step 1:** Chạy `impeccable` critique + polish trên toàn bộ 4 màn hình (Dashboard, Projects, Detail, Settings) ở cả Light & Dark mode.
- [ ] **Step 2:** Chạy `accessibility-engineering` audit WCAG 2.2 AA (contrast, focus ring, tab order, `aria-label`, `Esc`).
- [ ] **Step 3:** Viết E2E test Playwright cho Electron (`tests/e2e/mvp-smoke.spec.ts`): khởi động app → tạo dự án mới → kiểm tra mã `PRJ-001` & hiển thị ở Dashboard → lọc & tìm kiếm → archive dự án.
- [ ] **Step 4:** Chạy `verification-before-completion`: typecheck + lint + unit test + E2E test xanh 100%.
- [ ] **Step 5:** Commit `test(e2e): add MVP Playwright smoke tests and complete UI/a11y polish`.

---

## Quy Trình GitHub, CI/CD & Điều Phối Skills Bắt Buộc

Mọi task `UI-01..UI-06` tuân thủ đúng chuỗi sau:

1. **Nhánh (Trunk-based — `git-workflow-and-versioning`):** Tạo nhánh ngắn ngày từ `main` (`feat/ui-01-design-system`, `feat/ui-02-dashboard`...), không commit trực tiếp lên `main`.
2. **Thiết kế & Chống AI-Slop (`impeccable` + `tailwind-design-system` + `shadcn` + `web-design-guidelines`):** Mọi màn hình mới tuân thủ `DESIGN.md`; ưu tiên primitive từ `shadcn/ui`, giữ nhất quán tokens Light/Dark và density desktop.
3. **Hiệu năng & Tương tác (`vercel-react-best-practices` + `emil-design-eng` + `performance-optimization`):** Không re-render thừa trên bảng 1.000 dòng (`< 200ms`); micro-interaction `150–220ms`, tôn trọng `prefers-reduced-motion`.
4. **Accessibility & E2E (`accessibility-engineering` + `playwright-best-practices`):** Kiểm tra contrast WCAG 2.2 AA, focus ring, `Esc`, `aria-label` cho nút icon-only; chốt E2E Playwright trước khi đóng Phase 1.
5. **Review & Nghiệm thu (`code-review-and-quality` + `verification-before-completion`):** Chạy `npm run typecheck`, `npm run lint`, `npm test` và kiểm tra 2 kích thước cửa sổ (`1024x700`, `1440x900`) trước khi commit; soi `git diff --staged` chặn rác/secret.
6. **Commit & CI (`git-workflow-and-versioning` + `ci-cd-and-automation`):** Commit atomic chuẩn Conventional Commits (`feat(ui):`, `fix(ui):`, `test(e2e):`), push nhánh và xác nhận GitHub Actions CI xanh trước khi merge `main`.
7. **Đóng phiên (`handoff`):** Cập nhật bảng tiến độ và ghi thêm 1 mục vào **Nhật ký phiên làm việc** trong [`progress-giao-dien.md`](./progress-giao-dien.md).


