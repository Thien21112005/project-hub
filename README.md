# ProjectHub

> Offline-first personal project management desktop application for software developers.
>
> Ứng dụng desktop quản lý dự án cá nhân chạy hoàn toàn offline dành cho lập trình viên.

[English](#english) | [Tiếng Việt](#tiếng-việt)

---

<a id="english"></a>

## English

### Overview

**ProjectHub** is a standalone, offline-first desktop application designed for individual software engineers and IT students who juggle multiple concurrent projects (internships, academic capstones, personal builds, freelance work, open-source contributions, and prototypes).

Instead of tracking projects in spreadsheets and manually navigating folders to remember where work left off, ProjectHub centralizes project metadata, enforces focus limits, highlights the exact **Next Step** for every project, manages attached documentation and AI coding agent skills, and opens any project directly in your preferred IDE or terminal in a single click.

### Core Capabilities

- **Project Lifecycle Management**: Create, edit, filter, search, and archive projects with auto-generated immutable codes (`PRJ-001`), configurable categories (type, size, status, priority), tech-stack tags, and progress tracking.
- **One-Click Launchers**: Open a project folder in File Explorer or launch it directly in VS Code, Antigravity, IntelliJ IDEA, terminal, or any custom executable via parameterized `args_template` with path validation.
- **Next Step & Work Tracking**: Prominent `Next Step` field on every project, task checklists with automatic progress calculation, per-session work logs, milestones, and status timelines.
- **Dashboard & Smart Guardrails**: Real-time summary metrics, charts by status/type/size/priority, configurable Work-In-Progress (WIP) limit warnings (default: 3 active projects), and stale-project or missing-next-step alerts.
- **Documentation & AI Skill Registry**: Attach and preview project markdown files (`SRS.md`, `PLAN.md`, `PROGRESS.md`), scan shared AI agent skill repositories (`SKILL.md`, rules, prompts), and map skills to projects.
- **Data Portability & Offline Safety**: Import existing tracking data from Excel (`.xlsx`), export to Excel/CSV/JSON, and back up/restore the entire local SQLite database without cloud dependency.
- **Keyboard-First UX**: Global command palette (`Ctrl+K`), table/card/Kanban views, and light/dark themes.

### Architecture & Tech Stack

ProjectHub follows a strict process-isolated Electron architecture where business logic is decoupled from the UI layer for testability and long-term portability.

| Layer | Technology |
| --- | --- |
| Language | TypeScript (strict mode) |
| Desktop Runtime | Electron + `electron-vite` |
| UI Framework | React 18, Tailwind CSS, shadcn/ui (Radix UI), `lucide-react` |
| Motion & Interactions | Framer Motion, `@dnd-kit`, `cmdk` |
| State & Data Views | Zustand, TanStack Table, Recharts |
| Local Database | SQLite (`better-sqlite3`) + Drizzle ORM (versioned migrations) |
| Validation | Zod |
| OS & File Integration | `child_process.spawn`, Electron `shell.openPath`, `simple-git` |
| Import / Export | ExcelJS / SheetJS, `react-markdown` |
| Testing | Vitest (unit/service), Playwright (E2E) |
| Packaging | `electron-builder` (Windows `.exe` / `.msi` / portable) |

**Process Boundaries:**
- **Renderer Process (React)**: Pure presentation and interaction layer communicating with the main process strictly through typed `preload` / `contextBridge` APIs (`contextIsolation: true`).
- **Main Process (Node/Electron)**: Houses domain services (WIP limit enforcement, reminder engine, sequential code generator), SQLite repositories, and `LauncherService` (validated process spawning).

### Data Model Overview

Stored locally in SQLite with schema migrations:
- `Project` (1:N with `Task`, `WorkLog`, `Document`; N:M with `TechTag`, `Skill`)
- `Category` (configurable groups: type, status, size, priority)
- `Launcher` (executable path, argument template, default flag)
- `Setting` (WIP limit, staleness threshold, skill registry path, preferences)

### Development Roadmap

| Phase | Scope | Outcome |
| --- | --- | --- |
| **1. MVP** | Project CRUD, configurable categories, search/filter, folder & IDE launchers, dashboard metrics, WIP/stale alerts, Excel import, settings | Replaces spreadsheet workflow for daily use |
| **2. Usability** | Task checklists, work logs, attached docs, dashboard charts, "Today's Focus" widget, saved views, export/backup, dark mode, per-project default launcher | Full daily driver without external trackers |
| **3. Expansion** | Kanban board, `Ctrl+K` command palette, embedded terminal commands, markdown preview, AI skill registry & project linking, batch `.git` folder import, milestones, tags | Unified project, docs, and AI skill hub |
| **4. Intelligence** | Git status inspection, automatic tech-stack detection, desktop notifications, weekly review workflow, change timeline, doc template generator | Proactive developer workspace assistant |
| **5. Polish** | Skill sync across projects, Vietnamese/English UI localization, macOS/Linux support, folder size metrics | Long-term cross-platform stability |

### Specifications & Documentation

- Software Requirements Specification: [`docs/SRS - ProjectHub (App desktop quản lý dự án cho dân IT).md`](./docs/SRS%20-%20ProjectHub%20(App%20desktop%20qu%E1%BA%A3n%20l%C3%BD%20d%E1%BB%B1%20%C3%A1n%20cho%20d%C3%A2n%20IT).md)
- Changelog: [`CHANGELOG.md`](./CHANGELOG.md)
- Contributing Guide: [`CONTRIBUTING.md`](./CONTRIBUTING.md)

### Getting Started

> **Project Status:** Specification & Architecture Phase (Phase 0). Application scaffolding (`electron-vite` + Drizzle + shadcn/ui) is scheduled in Phase 1 (MVP).

Once Phase 1 is initialized:

```bash
# 1. Clone the repository
git clone https://github.com/Thien21112005/project-hub.git
cd project-hub

# 2. Install dependencies
npm install

# 3. Start Electron in development mode
npm run dev

# 4. Run checks and tests
npm run typecheck
npm run lint
npm test
```

### License

Distributed under the [MIT License](./LICENSE).

---

<a id="tiếng-việt"></a>

## Tiếng Việt

### Tổng quan

**ProjectHub** là ứng dụng desktop độc lập, chạy hoàn toàn offline, được xây dựng riêng cho lập trình viên và sinh viên IT thường xuyên làm nhiều dự án song song (thực tập, đồ án, dự án cá nhân, freelance, mã nguồn mở, thử nghiệm).

Thay vì theo dõi thủ công bằng file Excel và mất thời gian tìm thư mục, mở IDE, nhớ lại tiến độ cũ mỗi lần quay lại dự án, ProjectHub gom toàn bộ dự án vào một nơi duy nhất: hiển thị rõ **trạng thái hiện tại**, nổi bật **Bước tiếp theo (Next Step)**, quản lý tài liệu cùng kho skill AI đi kèm, và mở dự án bằng công cụ yêu thích chỉ với một cú click.

### Tính năng chính

- **Quản lý vòng đời dự án**: Tạo, sửa, lọc, tìm kiếm và lưu trữ (archive) dự án với mã tự sinh cố định (`PRJ-001`), danh mục cấu hình động (loại, quy mô, trạng thái, ưu tiên), tag tech stack và tiến độ 0–100%.
- **Mở dự án nhanh 1-click**: Mở thư mục trong File Explorer hoặc mở trực tiếp bằng VS Code, Antigravity, IntelliJ IDEA, terminal hoặc ứng dụng tùy biến qua `args_template`, có kiểm tra tồn tại đường dẫn trước khi chạy.
- **Bước tiếp theo & Nhật ký làm việc**: Trường `Bước tiếp theo` nổi bật trên danh sách và dashboard, checklist đầu việc tự tính tiến độ, nhật ký từng phiên làm việc, mốc milestone và lịch sử thay đổi.
- **Dashboard & Cảnh báo kỷ luật**: Thẻ số liệu tổng quan, biểu đồ thống kê, cảnh báo khi vượt giới hạn số dự án đang làm song song (mặc định 3), nhắc nhở dự án thiếu bước tiếp theo hoặc lâu chưa cập nhật.
- **Tài liệu dự án & Kho Skill AI**: Gắn và xem trước tài liệu markdown (`SRS.md`, `PLAN.md`, `PROGRESS.md`), quét kho skill cho AI coding agent (`SKILL.md`, rules, prompts) và liên kết skill với từng dự án.
- **Dữ liệu độc lập, an toàn offline**: Nhập dữ liệu trực tiếp từ file Excel (`.xlsx`), xuất ra Excel/CSV/JSON, sao lưu và khôi phục toàn bộ cơ sở dữ liệu SQLite cục bộ.
- **Tối ưu thao tác bàn phím**: Command palette (`Ctrl+K`), chuyển đổi linh hoạt giữa bảng/thẻ/Kanban, hỗ trợ chế độ sáng/tối.

### Kiến trúc & Công nghệ

ProjectHub áp dụng kiến trúc Electron tách biệt tiến trình rõ ràng, giữ phần nghiệp vụ độc lập hoàn toàn với giao diện React để dễ kiểm thử và thuận tiện nâng cấp lâu dài.

| Lớp | Công nghệ |
| --- | --- |
| Ngôn ngữ | TypeScript (chế độ strict) |
| Nền tảng Desktop | Electron + `electron-vite` |
| Giao diện (UI) | React 18, Tailwind CSS, shadcn/ui (Radix UI), `lucide-react` |
| Hiệu ứng & Tương tác | Framer Motion, `@dnd-kit`, `cmdk` |
| Quản lý trạng thái & Bảng | Zustand, TanStack Table, Recharts |
| Cơ sở dữ liệu cục bộ | SQLite (`better-sqlite3`) + Drizzle ORM (có migration) |
| Kiểm tra dữ liệu | Zod |
| Tích hợp hệ thống & Git | `child_process.spawn`, Electron `shell.openPath`, `simple-git` |
| Nhập / Xuất & Markdown | ExcelJS / SheetJS, `react-markdown` |
| Kiểm thử | Vitest (unit/service), Playwright (E2E) |
| Đóng gói | `electron-builder` (bản cài Windows `.exe` / `.msi` / portable) |

**Phân tách tiến trình:**
- **Renderer Process (React)**: Chỉ phụ trách hiển thị và tương tác người dùng, giao tiếp với main process thông qua lớp API có định kiểu qua `preload` và `contextBridge` (bật `contextIsolation`).
- **Main Process (Node/Electron)**: Chứa tầng Service (kiểm soát giới hạn WIP, bộ máy nhắc nhở, sinh mã dự án), tầng Repository (SQLite) và `LauncherService` (kiểm tra đường dẫn và khởi chạy ứng dụng ngoài an toàn).

### Mô hình dữ liệu tổng quát

Lưu cục bộ trên SQLite với cơ chế migration theo phiên bản:
- `Project` (quan hệ 1–n với `Task`, `WorkLog`, `Document`; n–n với `TechTag`, `Skill`)
- `Category` (nhóm cấu hình động: loại, trạng thái, quy mô, ưu tiên)
- `Launcher` (đường dẫn file thực thi, mẫu tham số `{path}`, cờ mặc định)
- `Setting` (giới hạn dự án đang làm, số ngày nhắc nhở, đường dẫn kho skill, tùy chọn giao diện)

### Lộ trình phát triển

| Giai đoạn | Phạm vi | Mục tiêu đạt được |
| --- | --- | --- |
| **1. MVP** | CRUD dự án, danh mục động, lọc/tìm kiếm, mở thư mục & launcher, dashboard số liệu, cảnh báo WIP/bỏ quên, import Excel, cài đặt | Thay thế hoàn toàn file Excel trong công việc hằng ngày |
| **2. Tiện dụng** | Checklist, nhật ký phiên, gắn tài liệu, biểu đồ, widget Hôm nay làm gì, saved view, export/backup, dark mode, launcher mặc định từng dự án | Trải nghiệm mượt mà, không cần công cụ theo dõi phụ |
| **3. Mở rộng** | Bảng Kanban, command palette `Ctrl+K`, mở terminal/chạy lệnh, xem trước markdown, kho skill AI & liên kết dự án, quét thư mục `.git` hàng loạt, milestone, tag | Trung tâm hợp nhất cho dự án, tài liệu và AI skill |
| **4. Thông minh** | Đọc trạng thái git, tự nhận diện tech stack, thông báo desktop, review hàng tuần, timeline lịch sử, sinh bộ tài liệu mẫu | Trợ lý không gian làm việc chủ động |
| **5. Hoàn thiện** | Đồng bộ skill sang dự án, giao diện song ngữ Việt/Anh, hỗ trợ macOS/Linux, thống kê dung lượng thư mục | Phiên bản ổn định dài hạn, đa nền tảng |

### Tài liệu đặc tả

- Đặc tả yêu cầu phần mềm (SRS): [`docs/SRS - ProjectHub (App desktop quản lý dự án cho dân IT).md`](./docs/SRS%20-%20ProjectHub%20(App%20desktop%20qu%E1%BA%A3n%20l%C3%BD%20d%E1%BB%B1%20%C3%A1n%20cho%20d%C3%A2n%20IT).md)
- Lịch sử thay đổi: [`CHANGELOG.md`](./CHANGELOG.md)
- Quy chuẩn đóng góp: [`CONTRIBUTING.md`](./CONTRIBUTING.md)

### Cài đặt và phát triển

> **Trạng thái hiện tại:** Giai đoạn Đặc tả & Thiết kế kiến trúc (Giai đoạn 0). Khởi tạo mã nguồn ứng dụng (`electron-vite` + Drizzle + shadcn/ui) bắt đầu ở Giai đoạn 1 (MVP).

Khi mã nguồn Giai đoạn 1 được khởi tạo:

```bash
# 1. Clone kho mã nguồn
git clone https://github.com/Thien21112005/project-hub.git
cd project-hub

# 2. Cài đặt thư viện
npm install

# 3. Chạy Electron ở chế độ phát triển
npm run dev

# 4. Kiểm tra kiểu dữ liệu, lint và chạy test
npm run typecheck
npm run lint
npm test
```

### Giấy phép

Phát hành theo giấy phép [MIT License](./LICENSE).

