# ADR-001: Electron + React + TypeScript + SQLite (Drizzle ORM) Architecture

- **Status:** Accepted
- **Date:** 2026-12-09

## Context
ProjectHub is a personal offline-first Windows desktop application for software developers. It needs rapid UI iteration with modern desktop-grade components, local persistent storage with schema migrations, and reliable OS integration (launching File Explorer and external IDEs).

## Decision
- Use **Electron + `electron-vite` + React 18 + TypeScript (strict) + Tailwind CSS + shadcn/ui** for the desktop runtime and UI.
- Use **SQLite (`better-sqlite3`) + Drizzle ORM** with `WAL` mode and `foreign_keys = ON` for local persistence.
- Isolate all business logic in `src/main/services/` and `src/main/repositories/` as pure TypeScript modules independent of React/Electron, enabling fast Vitest unit/integration tests and future portability (e.g., to Tauri if needed).

## Consequences
- Higher RAM footprint than native/Tauri builds, acceptable for a single-user developer workstation.
- Fast development velocity, deterministic automated tests, and zero cloud dependency.
