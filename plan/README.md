# Quy Ước Quản Lý Plan & Progress — ProjectHub

Thư mục `plan/` lưu trữ kế hoạch theo ngày `YYYY-MM-DD/`. Mỗi mục đích chỉ gồm đúng **1 cặp file song hành**:
- `plan-<muc-dich>.md` — Kế hoạch kỹ thuật, micro-task, tiêu chí PASS và quy trình Git/GitHub + Skills bắt buộc.
- `progress-<muc-dich>.md` — Bảng tiến độ 1-1 theo Task ID và **Nhật ký phiên làm việc (Work Log)** ngay cuối file.

## 1. Cấu trúc thư mục

```text
plan/
├── README.md
└── YYYY-MM-DD/
    ├── plan-codebase.md
    ├── progress-codebase.md
    ├── plan-giao-dien.md
    └── progress-giao-dien.md
```

## 2. Luật vận hành song hành

1. **Trước khi code:** Đọc `plan-<muc-dich>.md` + `progress-<muc-dich>.md` (kèm mục Nhật ký ở cuối file).
2. **Không sửa đề bài trong file progress:** Thay đổi phạm vi/kiến trúc cập nhật vào `plan-*.md`; `progress-*.md` chỉ ghi trạng thái, nhánh git, commit hash, bằng chứng test, blocker và nhật ký phiên.
3. **Mỗi Task hoàn thành bắt buộc đủ 4 điều kiện:**
   - Chạy xanh `typecheck`, `lint`, `test` (`verification-before-completion`).
   - Commit atomic chuẩn Conventional Commits, không dính `.agents/`, `*.db`, `.env` (`git-workflow-and-versioning`).
   - Tick `[x]` + điền commit hash vào bảng trong `progress-<muc-dich>.md`.
   - Thêm 1 mục mới vào phần **Nhật ký phiên làm việc** cuối `progress-<muc-dich>.md` (`handoff`).

## 3. Chỉ mục theo ngày

- [`2026-12-09/`](./2026-12-09/) — Kế hoạch & tiến độ MVP Phase 1: Codebase (`plan-codebase.md` ↔ `progress-codebase.md`) và Giao diện (`plan-giao-dien.md` ↔ `progress-giao-dien.md`).
