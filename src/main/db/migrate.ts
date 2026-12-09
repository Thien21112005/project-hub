import type Database from 'better-sqlite3';

interface Migration {
  id: string;
  sql: string;
}

const MIGRATIONS: Migration[] = [
  {
    id: '0001_initial_mvp_schema',
    sql: `
      CREATE TABLE IF NOT EXISTS categories (
        id INTEGER PRIMARY KEY AUTOINCREMENT NOT NULL,
        "group" TEXT NOT NULL CHECK("group" IN ('type', 'size', 'status', 'priority')),
        name TEXT NOT NULL,
        color TEXT NOT NULL DEFAULT '#64748B',
        sort_order INTEGER NOT NULL DEFAULT 0
      );
      CREATE UNIQUE INDEX IF NOT EXISTS uq_categories_group_name ON categories ("group", name);

      CREATE TABLE IF NOT EXISTS launchers (
        id INTEGER PRIMARY KEY AUTOINCREMENT NOT NULL,
        name TEXT NOT NULL,
        exe_path TEXT NOT NULL,
        args_template TEXT NOT NULL DEFAULT '{path}',
        icon TEXT,
        is_default INTEGER NOT NULL DEFAULT 0
      );

      CREATE TABLE IF NOT EXISTS projects (
        id INTEGER PRIMARY KEY AUTOINCREMENT NOT NULL,
        code TEXT NOT NULL,
        name TEXT NOT NULL,
        type_id INTEGER REFERENCES categories(id) ON DELETE SET NULL,
        size_id INTEGER REFERENCES categories(id) ON DELETE SET NULL,
        status_id INTEGER REFERENCES categories(id) ON DELETE SET NULL,
        priority_id INTEGER REFERENCES categories(id) ON DELETE SET NULL,
        progress INTEGER NOT NULL DEFAULT 0 CHECK(progress >= 0 AND progress <= 100),
        description TEXT,
        next_step TEXT,
        start_date TEXT,
        deadline TEXT,
        folder_path TEXT,
        repo_url TEXT,
        default_launcher_id INTEGER REFERENCES launchers(id) ON DELETE SET NULL,
        notes TEXT,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL,
        archived INTEGER NOT NULL DEFAULT 0
      );
      CREATE UNIQUE INDEX IF NOT EXISTS uq_projects_code ON projects (code);
      CREATE INDEX IF NOT EXISTS idx_projects_status_archived ON projects (status_id, archived);
      CREATE INDEX IF NOT EXISTS idx_projects_updated_at ON projects (updated_at);

      CREATE TABLE IF NOT EXISTS tech_tags (
        id INTEGER PRIMARY KEY AUTOINCREMENT NOT NULL,
        name TEXT NOT NULL
      );
      CREATE UNIQUE INDEX IF NOT EXISTS uq_tech_tags_name ON tech_tags (name);

      CREATE TABLE IF NOT EXISTS project_tech (
        project_id INTEGER NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
        tech_tag_id INTEGER NOT NULL REFERENCES tech_tags(id) ON DELETE CASCADE,
        PRIMARY KEY (project_id, tech_tag_id)
      );

      CREATE TABLE IF NOT EXISTS settings (
        key TEXT PRIMARY KEY NOT NULL,
        value TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS sequences (
        key TEXT PRIMARY KEY NOT NULL,
        current_value INTEGER NOT NULL DEFAULT 0
      );
    `
  }
];

export function runMigrations(sqlite: Database.Database): void {
  sqlite.exec(`
    CREATE TABLE IF NOT EXISTS _migrations (
      id TEXT PRIMARY KEY NOT NULL,
      applied_at TEXT NOT NULL
    );
  `);

  const selectApplied = sqlite.prepare('SELECT id FROM _migrations WHERE id = ?');
  const insertApplied = sqlite.prepare('INSERT INTO _migrations (id, applied_at) VALUES (?, ?)');

  const runInTx = sqlite.transaction(() => {
    for (const migration of MIGRATIONS) {
      const existing = selectApplied.get(migration.id);
      if (!existing) {
        sqlite.exec(migration.sql);
        insertApplied.run(migration.id, new Date().toISOString());
      }
    }
  });

  runInTx();
}
