import { describe, expect, it } from 'vitest';
import { createDbClient } from '@main/db/client';
import { runMigrations } from '@main/db/migrate';
import { seedDefaults } from '@main/db/seed';
import { CategoryRepository } from '@main/repositories/category.repo';
import { ProjectRepository } from '@main/repositories/project.repo';
import { SettingRepository } from '@main/repositories/setting.repo';
import { ProjectService } from '@main/services/project.service';

function setup() {
  const bundle = createDbClient(':memory:');
  runMigrations(bundle.sqlite);
  seedDefaults(bundle.db);
  const categoryRepo = new CategoryRepository(bundle.db);
  const projectRepo = new ProjectRepository(bundle.db, bundle.sqlite);
  const settingRepo = new SettingRepository(bundle.db);
  const service = new ProjectService(projectRepo, categoryRepo, settingRepo);
  return { bundle, categoryRepo, projectRepo, settingRepo, service };
}

describe('ProjectService', () => {
  it('generates monotonic PRJ-001 codes and never reuses codes after hard delete', () => {
    const { bundle, service } = setup();
    try {
      const p1 = service.create({ name: 'Alpha' }).project;
      const p2 = service.create({ name: 'Beta' }).project;
      expect(p1.code).toBe('PRJ-001');
      expect(p2.code).toBe('PRJ-002');

      expect(service.hardDelete(p2.id)).toBe(true);
      const p3 = service.create({ name: 'Gamma' }).project;
      expect(p3.code).toBe('PRJ-003');
    } finally {
      bundle.close();
    }
  });

  it('flags wipExceeded when active projects surpass configured wipLimit', () => {
    const { bundle, categoryRepo, service } = setup();
    try {
      const active = categoryRepo.findByGroupAndName('status', 'Đang làm')!;
      expect(service.create({ name: 'P1', statusId: active.id }).wipExceeded).toBe(false);
      expect(service.create({ name: 'P2', statusId: active.id }).wipExceeded).toBe(false);
      expect(service.create({ name: 'P3', statusId: active.id }).wipExceeded).toBe(false);
      expect(service.create({ name: 'P4', statusId: active.id }).wipExceeded).toBe(true);
    } finally {
      bundle.close();
    }
  });

  it('archives project softly and hides it from default list', () => {
    const { bundle, service } = setup();
    try {
      const created = service.create({ name: 'Archive Me', techStack: ['TypeScript', 'React'] }).project;
      const archived = service.archive(created.id);
      expect(archived?.archived).toBe(true);
      expect(service.list()).toHaveLength(0);
      expect(service.list({ includeArchived: true })).toHaveLength(1);
    } finally {
      bundle.close();
    }
  });

  it('filters and searches 1,000 projects under 200ms (NFR-01)', () => {
    const { bundle, categoryRepo, service } = setup();
    try {
      const active = categoryRepo.findByGroupAndName('status', 'Đang làm')!;
      const done = categoryRepo.findByGroupAndName('status', 'Hoàn thành')!;

      const bulkInsert = bundle.sqlite.transaction(() => {
        for (let i = 0; i < 1000; i++) {
          service.create({
            name: i === 777 ? 'ProjectHub Special Needle' : `Demo Project ${i}`,
            statusId: i % 2 === 0 ? active.id : done.id,
            nextStep: `Implement step ${i}`,
            techStack: i % 5 === 0 ? ['Electron', 'TypeScript'] : ['Java']
          });
        }
      });
      bulkInsert();

      const start = performance.now();
      const found = service.list({ search: 'Special Needle', tech: 'TypeScript' });
      const elapsed = performance.now() - start;

      expect(found).toHaveLength(0); // 777 % 5 !== 0
      const foundByName = service.list({ search: 'Special Needle' });
      expect(foundByName).toHaveLength(1);
      expect(elapsed).toBeLessThan(200);
    } finally {
      bundle.close();
    }
  });
});
