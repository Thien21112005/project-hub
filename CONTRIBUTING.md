# Contributing to ProjectHub

## Development Workflow

1. Fork or branch from `main` using a descriptive branch name:
   - `feat/<scope>` for new features
   - `fix/<scope>` for bug fixes
   - `chore/<scope>` for tooling, docs, or maintenance
2. Follow the architecture boundaries defined in the SRS:
   - Keep business logic inside `main` process services and repositories, independent of React.
   - Communicate between renderer and main processes strictly through typed `preload` / `contextBridge` APIs with `contextIsolation: true`.
3. Write tests for business logic (Vitest) before or alongside implementation.

## Commit Convention

This repository uses [Conventional Commits](https://www.conventionalcommits.org/):

```text
<type>(<scope>): <short description>
```

Allowed types: `feat`, `fix`, `docs`, `style`, `refactor`, `perf`, `test`, `build`, `ci`, `chore`.

## Pull Request Checklist

- All unit tests, lint checks, and TypeScript type-checks pass locally.
- Database schema changes include reversible migrations.
- No local databases (`.db`), secrets (`.env`), or local agent configs (`.agents/`) are committed.

