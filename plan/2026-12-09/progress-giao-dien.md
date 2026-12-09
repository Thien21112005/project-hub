# Progress Giao Diện (UI/UX) — ProjectHub (MVP Phase 1)

> **Plan đối chiếu:** [`plan-giao-dien.md`](./plan-giao-dien.md)
> **Cập nhật lần cuối:** 2026-12-09

## Tổng quan tiến độ

- **Hoàn thành:** 0 / 6 task (0%)
- **Trạng thái hiện tại:** Đã chốt kế hoạch hệ thống thiết kế & màn hình MVP; chờ `CB-01` (scaffold) và `CB-08` (IPC) để nối dữ liệu thật (có thể dựng trước `UI-01` ngay sau `CB-01`).
- **Blocker hiện tại:** Chưa có.

## Bảng theo dõi song hành (1-1 với `plan-giao-dien.md`)

| Task ID | Tên Task | Trạng thái | Nhánh Git | Commit | Kiểm chứng (Typecheck / Audit / E2E) | Ghi chú / Blocker |
| --- | --- | --- | --- | --- | --- | --- |
| `UI-01` | `DESIGN.md`, Design Tokens, `shadcn/ui` & `AppShell` | Chưa làm | `feat/ui-01-design-system` | — | Chưa chạy | Chạy ngay sau `CB-01` |
| `UI-02` | Màn hình Dashboard, KPI, Cảnh báo WIP & Quick Open | Chưa làm | `feat/ui-02-dashboard` | — | Chưa chạy | Cần `UI-01` + `CB-08` |
| `UI-03` | Danh sách dự án (Bảng/Thẻ) + Bộ lọc & Tìm kiếm | Chưa làm | `feat/ui-03-project-list` | — | Chưa chạy | Cần `UI-01` + `CB-08` |
| `UI-04` | Form Tạo/Sửa dự án nhanh & `ProjectDetailSheet` | Chưa làm | `feat/ui-04-project-crud` | — | Chưa chạy | Cần `UI-03` |
| `UI-05` | Cài đặt (Launcher, Danh mục, Chung) & Import Excel | Chưa làm | `feat/ui-05-settings-import` | — | Chưa chạy | Cần `UI-01` + `CB-08` |
| `UI-06` | Audit UI (`impeccable`), a11y WCAG AA & E2E Playwright | Chưa làm | `test/ui-06-e2e-polish` | — | Chưa chạy | Cổng nghiệm thu cuối Phase 1 |

## Checklist hoàn tất Phase 1 (Giao diện)

- [ ] `UI-01` `DESIGN.md` + Tokens Sáng/Tối + `shadcn/ui` + `AppShell`
- [ ] `UI-02` Dashboard KPI + Cảnh báo WIP/nhắc nhở + Khối Đang làm (Quick Open 1-click)
- [ ] `UI-03` Danh sách dự án Bảng (TanStack Table) & Thẻ + Lọc/Tìm kiếm `< 200ms`
- [ ] `UI-04` Form tạo nhanh `< 30s` + Detail Sheet sửa inline Next Step & Archive/Delete
- [ ] `UI-05` Cài đặt Launcher/Danh mục/Ngưỡng + Import `quan_ly_du_an.xlsx` có preview
- [ ] `UI-06` `impeccable` audit + `accessibility-engineering` WCAG AA + Playwright E2E xanh 100%


---

## Nhật Ký Phiên Làm Việc (Work Log)

### Phiên 01 — 2026-12-09
- **Skill đã dùng:** `projecthub-orchestrator`, `writing-plans`, `find-skills`
- **Đã hoàn thành:**
  - Bổ sung 3 skill giao diện đặc thù stack (`shadcn`, `tailwind-design-system`, `vercel-react-best-practices`) ghép cùng `impeccable`, `web-design-guidelines`, `emil-design-eng`, `accessibility-engineering`, `playwright-best-practices`.
  - Chốt `plan-giao-dien.md` gồm 6 task (`UI-01..06`), kiến trúc `src/renderer/src/`, 5 Review Focus failure modes (truncate đường dẫn dài, empty vs no-result, `FOLDER_NOT_FOUND` chọn lại thư mục, cảnh báo WIP, focus trap/keyboard), và quy trình GitHub/Audit/E2E.
- **Quyết định thiết kế:** Phong cách desktop dev tool mật độ rõ nét, hỗ trợ Light/Dark ngay từ tầng token, ưu tiên hiển thị `Bước tiếp theo` trên cả Dashboard lẫn danh sách, tối đa 2 click để mở dự án.
- **Blocker:** Chờ `CB-01` (scaffold) để bắt đầu `UI-01`, và `CB-08` (IPC) để nối dữ liệu thật cho `UI-02..05`.
- **Bước tiếp theo:** Ngay sau khi xong `CB-01`, tạo nhánh `feat/ui-01-design-system` chạy `impeccable` chốt `DESIGN.md` và dựng `AppShell`.
