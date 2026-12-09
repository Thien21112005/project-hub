# ADR-002: Strict IPC Isolation & Safe External Launcher Execution

- **Status:** Accepted
- **Date:** 2026-12-09

## Context
ProjectHub opens local directories and spawns external executables (VS Code, Antigravity, Terminal, IDEs) configured by the user (FR-10..FR-14, NFR-04). Improper Electron IPC or shell invocation can expose command injection or privilege escalation risks.

## Decision
1. Configure `BrowserWindow` with `contextIsolation: true`, `nodeIntegration: false`, `sandbox: true`, and deny all `setWindowOpenHandler` calls.
2. Expose only typed methods on `window.projectHub` via `contextBridge` — never expose raw `ipcRenderer`.
3. Validate every IPC payload in `src/main/ipc/register-handlers.ts` using shared Zod schemas (`src/shared/schemas/`).
4. Validate `exePath` and `folderPath` existence before execution; tokenize `argsTemplate` without invoking a shell and always spawn with `shell: false`.

## Consequences
- Windows paths containing spaces are preserved cleanly as single argv tokens.
- Missing directories return structured `FOLDER_NOT_FOUND` errors so the UI offers immediate relocation.
