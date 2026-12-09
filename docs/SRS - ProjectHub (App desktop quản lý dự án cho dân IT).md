# SRS – ProjectHub (tên tạm)

*Ứng dụng desktop quản lý dự án cá nhân dành cho dân IT · Phiên bản tài liệu 0.1 (bản nháp)*

## 1. Giới thiệu

### 1.1 Mục đích tài liệu

Tài liệu này mô tả yêu cầu phần mềm (SRS) cho **ProjectHub**: app desktop giúp một lập trình viên gom toàn bộ dự án của mình vào một chỗ, biết **đang làm gì – tới đâu – bước tiếp theo là gì**, và mở dự án bằng IDE/công cụ yêu thích chỉ với một cú click.

### 1.2 Vấn đề cần giải quyết

- Có quá nhiều dự án (thực tập, đồ án, cá nhân, học tập, vibe code...) nên dễ quên dự án nào đang ở bước nào.
- Mỗi lần quay lại dự án phải mở thư mục, mở IDE, nhớ lại mình làm tới đâu → tốn thời gian.
- Hiện đang quản lý bằng file Excel `quan_ly_du_an.xlsx` (4 sheet: Hướng dẫn, Dashboard, Dự án, Danh mục). Excel đủ dùng để bắt đầu nhưng không mở được dự án, không quét được thư mục, không đọc được git, không quản lý được skill/tài liệu đi kèm.

### 1.3 Mục tiêu

1. Thay thế file Excel hiện tại bằng một app chạy offline, nhanh, gọn, dành riêng cho dân IT.
2. Mở dự án bằng thư mục / VS Code / Antigravity / terminal / IDE khác chỉ với 1 click.
3. Mỗi dự án luôn có **trạng thái + bước tiếp theo** (đây là thông tin quan trọng nhất).
4. Quản lý được tài liệu (SRS, plan, progress) và skill/thư mục cấu hình AI gắn với từng dự án.
5. Phát triển dần: làm xong lõi trước, thêm tính năng nhỏ lẻ sau.

### 1.4 Ngoài phạm vi (ít nhất ở phiên bản đầu)

- Không làm việc nhóm / không đồng bộ cloud / không có server.
- Không thay thế Jira/Trello cho team; đây là công cụ cá nhân.
- Không tự code hộ hay chạy build thay IDE.

### 1.5 Đối tượng sử dụng

Một người dùng duy nhất (lập trình viên / sinh viên IT) dùng trên máy Windows của mình. Có thể mở rộng macOS/Linux sau.

### 1.6 Thuật ngữ

| Thuật ngữ | Ý nghĩa |
| --- | --- |
| Dự án | Một đơn vị công việc, thường tương ứng một thư mục trên máy |
| Bước tiếp theo | Việc nhỏ, cụ thể, làm được trong 1–2 giờ |
| Launcher | Cấu hình một ứng dụng (VS Code, Antigravity...) để mở dự án |
| Skill | Thư mục/tệp hướng dẫn cho AI coding agent (ví dụ thư mục chứa SKILL.md, prompt, rule) |
| Phiên làm việc | Một lần làm dự án, có ghi chú đã làm gì |

## 2. Tổng quan sản phẩm

### 2.1 Góc nhìn sản phẩm

ProjectHub là app độc lập, lưu dữ liệu local (SQLite), không cần mạng. Giao diện chính gồm: Dashboard, Danh sách dự án, Chi tiết dự án, Cài đặt/Launcher.

### 2.2 Kế thừa từ file Excel hiện tại

Các trường và luật của file Excel được giữ lại để chuyển sang app không mất dữ liệu:

| Trường Excel | Trong app | Ghi chú |
| --- | --- | --- |
| Mã (PRJ-001) | `code` | Tự sinh, không đổi khi sắp xếp |
| Tên dự án | `name` | Bắt buộc |
| Loại | `type` | Học tập, Cá nhân, Thực tập/Công ty, Đồ án/Khóa luận, Freelance, Open source, Vibe code/Thử nghiệm |
| Quy mô | `size` | Nhỏ, Vừa, Lớn, Siêu lớn |
| Trạng thái | `status` | Ý tưởng, Lên kế hoạch, Đang làm, Tạm dừng, Hoàn thành, Đã bỏ |
| Ưu tiên | `priority` | Cao, Trung bình, Thấp |
| Tiến độ | `progress` | 0–100% |
| Tech stack | `techStack` | Nhiều tag |
| Mô tả ngắn | `description` |  |
| Bước tiếp theo | `nextStep` | Trường quan trọng nhất |
| Ngày bắt đầu / Deadline | `startDate` / `deadline` |  |
| Còn lại (ngày) | tính tự động | Từ deadline |
| Link / Repo / Thư mục | `folderPath`, `repoUrl` |  |
| Ghi chú | `notes` |  |
| Cập nhật lần cuối | `updatedAt` | Tự cập nhật |
| Nhắc nhở | tính tự động | Xem mục 3.5 |

Các luật nghiệp vụ từ Excel được giữ nguyên: giới hạn số dự án "Đang làm" cùng lúc (mặc định 3), cảnh báo khi dự án "Đang làm" thiếu bước tiếp theo hoặc lâu chưa cập nhật, nên chuyển sang "Đã bỏ"/"Tạm dừng" thay vì xóa.

### 2.3 Ràng buộc và giả định

- Chạy offline, dữ liệu nằm trên máy người dùng.
- Người dùng đã cài sẵn các ứng dụng muốn mở dự án (VS Code, Antigravity...).
- Hệ điều hành ưu tiên: Windows 10/11.

## 3. Yêu cầu chức năng

Ký hiệu độ ưu tiên: **M** = Must (bắt buộc cho bản đầu), **S** = Should (nên có), **C** = Could (có thì tốt). Cột Giai đoạn tham chiếu Roadmap ở mục 7.

### 3.1 Quản lý dự án (lõi)

| ID | Yêu cầu | Ưu tiên | Giai đoạn |
| --- | --- | --- | --- |
| FR-01 | Tạo, sửa, xem, lưu trữ (archive) dự án với đầy đủ các trường ở mục 2.2 | M | 1 |
| FR-02 | Mã dự án tự sinh dạng PRJ-001, tăng dần, không đổi khi sắp xếp | M | 1 |
| FR-03 | Không xóa cứng mặc định; đổi trạng thái Đã bỏ/Tạm dừng. Xóa hẳn cần xác nhận | M | 1 |
| FR-04 | Danh sách dự án dạng bảng và dạng thẻ (card), chuyển qua lại | M | 1 |
| FR-05 | Lọc theo Trạng thái, Loại, Quy mô, Ưu tiên, Tech stack; tìm kiếm theo tên/mô tả | M | 1 |
| FR-06 | Sắp xếp theo mọi cột; lưu lại bộ lọc hay dùng (saved view) | S | 2 |
| FR-07 | Bảng Kanban kéo-thả theo trạng thái | S | 3 |
| FR-08 | Danh mục (loại, trạng thái, quy mô, ưu tiên) cấu hình được, thêm giá trị mới không cần sửa code | M | 1 |
| FR-09 | Gắn tag tự do cho dự án | C | 3 |

### 3.2 Mở dự án nhanh (tính năng khác biệt)

| ID | Yêu cầu | Ưu tiên | Giai đoạn |
| --- | --- | --- | --- |
| FR-10 | Mỗi dự án có đường dẫn thư mục; nút "Mở thư mục" mở bằng File Explorer | M | 1 |
| FR-11 | Cấu hình danh sách Launcher: tên, đường dẫn file thực thi (exe), tham số mở. Mặc định có mẫu cho VS Code, Antigravity, terminal, IntelliJ/IDE khác | M | 1 |
| FR-12 | Nút "Mở bằng..." cho từng dự án; mở dự án bằng launcher đã chọn với tham số chứa đường dẫn dự án | M | 1 |
| FR-13 | Mỗi dự án chọn được launcher mặc định riêng (ví dụ dự án Java mở bằng IntelliJ, dự án web mở bằng VS Code) | S | 2 |
| FR-14 | Kiểm tra đường dẫn còn tồn tại; nếu thư mục bị đổi/xóa thì báo và cho chọn lại | M | 1 |
| FR-15 | Mở terminal tại thư mục dự án; chạy lệnh tuỳ biến (ví dụ `npm run dev`, `docker compose up`) | S | 3 |
| FR-16 | Mở repo trên trình duyệt (GitHub/GitLab) từ link | S | 2 |
| FR-17 | Phím tắt toàn cục / command palette (Ctrl+K): gõ tên dự án rồi Enter để mở ngay | S | 3 |

### 3.3 Bước tiếp theo và nhật ký làm việc

| ID | Yêu cầu | Ưu tiên | Giai đoạn |
| --- | --- | --- | --- |
| FR-20 | Mỗi dự án có 1 trường "Bước tiếp theo" nổi bật; hiển thị ở danh sách và dashboard | M | 1 |
| FR-21 | Checklist task nhỏ cho dự án (thêm, tick, sắp xếp); tiến độ có thể tính tự động từ checklist | S | 2 |
| FR-22 | Nhật ký phiên làm việc: ngày, làm gì, vướng gì, bước tiếp theo. Cuối phiên cập nhật nhanh | S | 2 |
| FR-23 | Mốc (milestone) có ngày dự kiến cho dự án lớn | C | 3 |
| FR-24 | Dòng thời gian (timeline) lịch sử thay đổi trạng thái/tiến độ | C | 4 |

### 3.4 Tài liệu dự án

| ID | Yêu cầu | Ưu tiên | Giai đoạn |
| --- | --- | --- | --- |
| FR-30 | Gắn danh sách tài liệu vào dự án (SRS, plan, progress, ghi chú) bằng đường dẫn tệp markdown | S | 2 |
| FR-31 | Xem trước tệp markdown ngay trong app (chỉ đọc) | S | 3 |
| FR-32 | Tự nhận diện các tệp thường gặp trong thư mục dự án (README.md, docs/, SRS.md, PLAN.md) | C | 3 |
| FR-33 | Sinh bộ tài liệu mẫu (SRS, plan, progress) vào thư mục dự án mới | C | 4 |

### 3.5 Dashboard và nhắc nhở

| ID | Yêu cầu | Ưu tiên | Giai đoạn |
| --- | --- | --- | --- |
| FR-40 | Dashboard hiển thị: tổng dự án, đang làm, hoàn thành, trễ hạn, tiến độ trung bình của dự án đang làm, số dự án cần chú ý | M | 1 |
| FR-41 | Biểu đồ thống kê theo trạng thái, quy mô, loại, ưu tiên (như sheet Dashboard hiện tại) | S | 2 |
| FR-42 | Cảnh báo đỏ khi số dự án "Đang làm" vượt giới hạn cài đặt | M | 1 |
| FR-43 | Nhắc nhở khi dự án "Đang làm" thiếu bước tiếp theo hoặc quá N ngày chưa cập nhật (N chỉnh được) | M | 1 |
| FR-44 | Widget "Hôm nay làm gì": liệt kê dự án đang làm kèm bước tiếp theo và nút Mở nhanh | S | 2 |
| FR-45 | Thông báo desktop (notification) cho deadline sắp tới và dự án bị bỏ quên | C | 4 |
| FR-46 | Review hàng tuần: màn hình xem lại các dự án đang làm theo thói quen mỗi tuần 1 lần | C | 4 |

### 3.6 Quản lý skill / thư mục cấu hình AI

Giả định: "skill" là các thư mục/tệp hướng dẫn cho AI coding agent (ví dụ thư mục chứa SKILL.md, rule, prompt, agent config) dùng chung hoặc riêng cho từng dự án. Cần xác nhận lại ở mục 9.

| ID | Yêu cầu | Ưu tiên | Giai đoạn |
| --- | --- | --- | --- |
| FR-50 | Khai báo thư mục "kho skill" chung (ví dụ một thư mục chứa nhiều skill) và quét tự động | S | 3 |
| FR-51 | Danh sách skill: tên, mô tả (đọc từ tệp), đường dẫn, tag | S | 3 |
| FR-52 | Gắn skill vào dự án (liên kết), xem dự án nào đang dùng skill nào | S | 3 |
| FR-53 | Mở nhanh thư mục skill / tệp skill bằng editor | S | 3 |
| FR-54 | Quét thư mục cấu hình AI trong dự án (ví dụ thư mục ẩn của agent) và hiển thị | C | 4 |
| FR-55 | Sao chép/đồng bộ skill từ kho chung vào dự án | C | 5 |

### 3.7 Tích hợp git và thư mục (tuỳ chọn, giai đoạn sau)

| ID | Yêu cầu | Ưu tiên | Giai đoạn |
| --- | --- | --- | --- |
| FR-60 | Đọc thông tin git của dự án: branch hiện tại, số thay đổi chưa commit, commit gần nhất | C | 4 |
| FR-61 | Tự đoán tech stack từ tệp trong thư mục (pom.xml, package.json, go.mod...) | C | 4 |
| FR-62 | Import hàng loạt dự án: chọn thư mục cha, app quét các thư mục con có `.git` | S | 3 |
| FR-63 | Dung lượng thư mục, số tệp, ngày sửa gần nhất | C | 5 |

### 3.8 Dữ liệu, nhập/xuất, cài đặt

| ID | Yêu cầu | Ưu tiên | Giai đoạn |
| --- | --- | --- | --- |
| FR-70 | Import từ file Excel `quan_ly_du_an.xlsx` hiện tại (sheet Dự án + Danh mục), không mất dữ liệu | M | 1 |
| FR-71 | Xuất ra Excel/CSV/JSON để sao lưu hoặc dùng ở nơi khác | S | 2 |
| FR-72 | Sao lưu và khôi phục toàn bộ dữ liệu (một tệp .db hoặc .zip) | S | 2 |
| FR-73 | Chế độ sáng/tối | S | 2 |
| FR-74 | Cài đặt: giới hạn dự án đang làm, số ngày nhắc nhở, launcher, thư mục dữ liệu | M | 1 |
| FR-75 | Hỗ trợ tiếng Việt và tiếng Anh cho giao diện | C | 5 |

## 4. Yêu cầu phi chức năng

| ID | Nhóm | Yêu cầu |
| --- | --- | --- |
| NFR-01 | Hiệu năng | Khởi động dưới 3 giây; danh sách 1.000 dự án lọc/tìm kiếm dưới 200 ms |
| NFR-02 | Offline | Hoạt động hoàn toàn không cần mạng |
| NFR-03 | Dữ liệu | Lưu local bằng SQLite; có migration schema khi nâng cấp phiên bản; không mất dữ liệu khi app tắt đột ngột |
| NFR-04 | Bảo mật | Chỉ mở ứng dụng/đường dẫn người dùng đã cấu hình; không thực thi lệnh lạ; không gửi dữ liệu ra ngoài |
| NFR-05 | Tương thích | Windows 10/11 (bản đầu); thiết kế để thêm macOS/Linux sau |
| NFR-06 | Dễ dùng | Thêm một dự án mới trong dưới 30 giây; mở dự án trong tối đa 2 click |
| NFR-07 | Đóng gói | Có installer (.exe/.msi) hoặc bản portable |
| NFR-08 | Bảo trì | Code chia lớp rõ ràng, có test cho phần logic nghiệp vụ, commit theo conventional commits |
| NFR-09 | Giao diện | Gọn, phím tắt đầy đủ, hỗ trợ sáng/tối |

## 5. Mô hình dữ liệu (SQLite)

**Project**: id, code, name, type\_id, size\_id, status\_id, priority\_id, progress, description, next\_step, start\_date, deadline, folder\_path, repo\_url, default\_launcher\_id, notes, created\_at, updated\_at, archived

**Category** (loại/trạng thái/quy mô/ưu tiên): id, group, name, color, sort\_order

**TechTag** và **ProjectTech**: gắn nhiều tech stack cho một dự án

**Launcher**: id, name, exe\_path, args\_template (ví dụ `{path}`), icon, is\_default

**Task** (checklist): id, project\_id, title, done, sort\_order

**WorkLog** (nhật ký): id, project\_id, date, summary, blockers, next\_step

**Document**: id, project\_id, title, file\_path, kind (SRS, PLAN, PROGRESS, OTHER)

**Skill** và **ProjectSkill**: id, name, description, path, tags; liên kết nhiều-nhiều với dự án

**Setting**: key, value (giới hạn đang làm, số ngày nhắc nhở, thư mục kho skill...)

Quan hệ chính: Project 1–n Task, WorkLog, Document; Project n–n TechTag, Skill.

## 6. Giao diện (các màn hình)

1. **Dashboard**: các thẻ số liệu, biểu đồ, danh sách "Hôm nay làm gì", khu vực cảnh báo.
2. **Danh sách dự án**: bảng/thẻ/kanban, bộ lọc, tìm kiếm, nút Mở nhanh ngay trên mỗi dòng.
3. **Chi tiết dự án**: thông tin chung, bước tiếp theo nổi bật, checklist, nhật ký, tài liệu, skill, nút Mở thư mục / Mở bằng.
4. **Kho skill**: danh sách skill, dự án đang dùng.
5. **Cài đặt**: launcher, danh mục, giới hạn, nhắc nhở, sao lưu, giao diện.
6. **Import/Export**: nhập từ Excel, xuất dữ liệu.
7. **Command palette** (Ctrl+K): tìm và mở dự án nhanh.

## 7. Tech stack đề xuất

### 7.1 So sánh các hướng

| Tiêu chí | **JavaFX (Java)** | **Electron + React + TypeScript** | **Tauri (Rust + web UI)** |
| --- | --- | --- | --- |
| Hợp với kỹ năng hiện tại | Rất hợp (Java là ngôn ngữ mạnh nhất) | Cần học TypeScript/React | Cần học Rust + web |
| Giao diện đẹp, hiện đại | Làm được nhưng tốn công CSS/FXML | Dễ nhất, nhiều thư viện UI | Dễ như Electron |
| Gọi app ngoài / thao tác file | Tốt (ProcessBuilder, java.nio) | Tốt (child\_process) | Tốt |
| Dung lượng, RAM | Trung bình (cần JRE đóng gói) | Nặng | Nhẹ |
| Đóng gói installer | jpackage (khá ổn) | electron-builder (rất dễ) | Có sẵn |
| Độ khó tổng thể | Thấp | Trung bình | Cao |

### 7.2 Lựa chọn: Electron + React + TypeScript

Chọn **Electron + React + TypeScript** vì ưu tiên giao diện đẹp và làm nhanh bằng vibe coding: React + Tailwind + shadcn/ui là bộ stack AI sinh code tốt nhất, có hot reload, và có sẵn kho component đẹp. Đổi lại app nặng hơn JavaFX (vài trăm MB RAM khi chạy), chấp nhận được với công cụ cá nhân. Java vẫn là ngôn ngữ chính của bạn nhưng không dùng cho app này; nếu sau này muốn app nhẹ hơn thì có thể chuyển sang Tauri vì phần giao diện React dùng lại được.

| Lớp | Công nghệ |
| --- | --- |
| Ngôn ngữ | TypeScript (strict) |
| Khung desktop | Electron + electron-vite (Vite, hot reload) |
| UI | React 18, Tailwind CSS, shadcn/ui (Radix), icon lucide-react |
| Hiệu ứng | Framer Motion |
| State | Zustand (hoặc TanStack Query cho dữ liệu từ DB) |
| Bảng, kanban, command palette | TanStack Table, dnd-kit, cmdk |
| Biểu đồ | Recharts |
| CSDL | SQLite qua better-sqlite3 + Drizzle ORM (có migration) |
| Kiểm tra dữ liệu | Zod |
| Chạy ứng dụng ngoài | `child_process.spawn` với `args_template`, `shell.openPath` để mở thư mục; kiểm tra tệp tồn tại trước khi chạy |
| Import/Export Excel | ExcelJS hoặc SheetJS |
| Đọc git (giai đoạn 4) | simple-git |
| Xem markdown | react-markdown |
| Test | Vitest cho logic, Playwright cho UI cơ bản |
| Đóng gói | electron-builder (installer Windows) |
| Chất lượng code | ESLint, Prettier, conventional commits |

### 7.3 Kiến trúc tổng quát

- **Renderer (React)**: chỉ lo giao diện, gọi xuống main process qua một lớp API có kiểu (preload + `contextBridge`, bật `contextIsolation`).
- **Main process**: chứa Service (nhắc nhở, giới hạn đang làm, sinh mã) → Repository (SQLite) và LauncherService (mở thư mục/ứng dụng). Logic nghiệp vụ không phụ thuộc React để dễ test.

## 8. Lộ trình phát triển (làm tới đâu tới đó)

| Giai đoạn | Nội dung | Kết quả |
| --- | --- | --- |
| **1. MVP** | CRUD dự án, danh mục, bộ lọc/tìm kiếm cơ bản, mở thư mục + mở bằng launcher, dashboard số liệu, nhắc nhở, import Excel, cài đặt | Thay thế được file Excel; dùng hằng ngày |
| **2. Tiện dụng** | Checklist, nhật ký, tài liệu gắn dự án, biểu đồ, widget Hôm nay làm gì, saved view, export, backup, dark mode, launcher mặc định theo dự án | Dùng thoải mái, không cần mở Excel nữa |
| **3. Mở rộng** | Kanban, command palette, mở terminal/chạy lệnh, xem markdown, kho skill + liên kết dự án, quét thư mục import hàng loạt, milestone, tag | Quản lý được cả skill và tài liệu |
| **4. Thông minh** | Đọc git, đoán tech stack, thông báo desktop, review hàng tuần, timeline, sinh tài liệu mẫu | App tự hỗ trợ nhiều hơn |
| **5. Hoàn thiện** | Đồng bộ skill, đa ngôn ngữ, macOS/Linux, thống kê dung lượng | Bản ổn định lâu dài |

Mỗi giai đoạn nên chia thành các task nhỏ (1–2 giờ), ghi tiến độ vào chính app này (dogfooding) và dùng conventional commits.

## 9. Rủi ro và câu hỏi còn mở

### 9.1 Rủi ro

| Rủi ro | Giảm thiểu |
| --- | --- |
| Làm quá nhiều tính năng, không bao giờ xong | Chốt MVP ở giai đoạn 1; các tính năng khác chỉ làm sau khi MVP dùng được |
| Đường dẫn ứng dụng khác nhau giữa các máy | Cho cấu hình launcher tự do, kiểm tra tồn tại, có nút "Tự tìm" |
| Mất dữ liệu | Backup tự động và export định kỳ |
| Chọn công nghệ giao diện không hợp | Tách lớp nghiệp vụ khỏi UI từ đầu |

### 9.2 Câu hỏi cần bạn quyết định

1. "Skill" mà bạn nói là loại nào: skill/rule/prompt cho AI coding agent (như thư mục chứa SKILL.md), hay kỹ năng cá nhân bạn đang học? Mình đang giả định là loại thứ nhất.
2. Stack đã chọn là Electron + React + TypeScript (giao diện đẹp, vibe code nhanh). Sau này có muốn chuyển sang Tauri cho nhẹ hơn không?
3. Có cần chạy trên macOS/Linux không, hay chỉ Windows?
4. Tên thật của app là gì? (ProjectHub chỉ là tên tạm)
5. Antigravity trên máy bạn mở bằng lệnh nào / đường dẫn exe nào? Cần kiểm tra tham số mở thư mục để điền vào launcher mặc định.
6. Có muốn nhật ký làm việc và checklist ngay từ MVP không, hay để giai đoạn 2?
