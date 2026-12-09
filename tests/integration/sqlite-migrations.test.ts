import { describe, expect, it } from 'vitest';
import { createDbClient } from '@main/db/client';
import { runMigrations } from '@main/db/migrate';
import { seedDefaults } from '@main/db/seed';
import { categories, launchers, projects } from '@main/db/schema';

describe('SQLite Migrations & Default Seed', () => {
  it('applies migrations and seeds default categories, launchers, and settings idempotently', () => {
    const bundle = createDbClient(':memory:');
    try {
      runMigrations(bundle.sqlite);
      seedDefaults(bundle.db);
      seedDefaults(bundle.db); // idempotent second call

      const allCategories = bundle.db.select().from(categories).all();
      expect(allCategories).toHaveLength(20); // 7 type + 4 size + 6 status + 3 priority

      const allLaunchers = bundle.db.select().from(launchers).all();
      expect(allLaunchers).toHaveLength(3);

      // Enforce UNIQUE project code
      const now = new Date().toISOString();
      bundle.db
        .insert(projects)
        .values({ code: 'PRJ-001', name: 'First', createdAt: now, updatedAt: now })
        .run();

      expect(() =>
        bundle.db
          .insert(projects)
          .values({ code: 'PRJ-001', name: 'Duplicate', createdAt: now, updatedAt: now })
          .run()
      ).toThrow();
    } finally {
      bundle.close();
    }
  });
});
