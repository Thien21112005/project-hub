# AGENTS.md — ProjectHub System Blueprint

## Stack & Commands
- **Stack:** Electron + `electron-vite` + React 18 + TypeScript (strict) + Tailwind CSS + shadcn/ui (Radix) + Framer Motion + Zustand + TanStack Table + SQLite (`better-sqlite3`) + Drizzle ORM + Zod + ExcelJS + Vitest + Playwright.
- **Commands:**
  - `npm run dev` — start Electron in development mode
  - `npm run build` — typecheck + production bundle
  - `npm run typecheck` — strict TypeScript check (node + web)
  - `npm run lint` — ESLint check
  - `npm test` — Vitest unit & integration tests
  - `npm run test:e2e` — Playwright E2E tests
  - `npm run db:generate` — generate Drizzle SQL migrations

## Architectural Rules (Non-Negotiable)
1. **Strict Process Isolation:** `src/renderer/` NEVER imports Node APIs, Electron `ipcRenderer`, `better-sqlite3`, or `child_process`. All IPC passes through `window.projectHub` exposed via `contextBridge` (`contextIsolation: true`, `nodeIntegration: false`, `sandbox: true`).
2. **Testable Domain Layer:** Business logic lives in `src/main/services/` and `src/main/repositories/` as pure TypeScript depending on injected DB/executors, tested via Vitest without Electron/React.
3. **Security (NFR-04):** Always validate `folderPath` and `exePath` before `shell.openPath` / `child_process.spawn`. NEVER pass `shell: true` to `spawn`. Zero network/telemetry calls.
4. **Data Integrity (NFR-03):** SQLite runs with `WAL` + `foreign_keys = ON` + versioned Drizzle migrations. Default delete is soft-archive (`archived = true`); hard delete requires explicit confirmation.
5. **Code Quality:** No `any`, no skipped tests, no unrequested dependencies (`ponytail`), Conventional Commits (`git-workflow-and-versioning`). Never commit `.agents/`, `*.db`, `.env`, or `RECOMMENDED_SKILLS.md`.
