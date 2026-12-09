import { describe, expect, it } from 'vitest';
import { createDbClient } from '@main/db/client';
import { runMigrations } from '@main/db/migrate';
import { seedDefaults } from '@main/db/seed';
import { CategoryRepository } from '@main/repositories/category.repo';
import { ProjectRepository } from '@main/repositories/project.repo';
import { SettingRepository } from '@main/repositories/setting.repo';
import { DashboardService } from '@main/services/dashboard.service';

describe('DashboardService', () => {
  it('computes KPIs, WIP exceeded, missing nextStep, stale and overdue reminders', () => {
    const bundle = createDbClient(':memory:');
    try {
      runMigrations(bundle.sqlite);
      seedDefaults(bundle.db);
      const categoryRepo = new CategoryRepository(bundle.db);
      const projectRepo = new ProjectRepository(bundle.db, bundle.sqlite);
      const settingRepo = new SettingRepository(bundle.db);
      const service = new DashboardService(projectRepo, categoryRepo, settingRepo);

      const active = categoryRepo.findByGroupAndName('status', 'Đang làm')!;
      const done = categoryRepo.findByGroupAndName('status', 'Hoàn thành')!;
      settingRepo.update({ wipLimit: 2, staleDays: 7 });

      const now = new Date('2026-12-10T10:00:00.000Z');
      const oldDate = '2026-12-01T10:00:00.000Z';
      const freshDate = '2026-12-09T10:00:00.000Z';

      // Active 1: missing nextStep + stale + overdue
      projectRepo.create(
        { name: 'Stale App', statusId: active.id, progress: 40, deadline: '2026-12-05' },
        undefined,
        oldDate
      );
      // Active 2: healthy
      projectRepo.create(
        { name: 'Healthy App', statusId: active.id, progress: 80, nextStep: 'Ship v1' },
        undefined,
        freshDate
      );
      // Active 3: pushes over wipLimit = 2
      projectRepo.create(
        { name: 'Extra Active', statusId: active.id, progress: 60, nextStep: 'Write docs' },
        undefined,
        freshDate
      );
      // Completed with past deadline -> should NOT be flagged overdue
      projectRepo.create(
        { name: 'Done App', statusId: done.id, progress: 100, deadline: '2026-11-01' },
        undefined,
        oldDate
      );

      const summary = service.getSummary(now);
      expect(summary.total).toBe(4);
      expect(summary.activeCount).toBe(3);
      expect(summary.completedCount).toBe(1);
      expect(summary.avgActiveProgress).toBe(60);
      expect(summary.wipExceeded).toBe(true);
      expect(summary.overdueCount).toBe(1);
      expect(summary.attentionCount).toBe(1);
      expect(summary.reminders.map((r) => r.kind).sort()).toEqual([
        'missing_next_step',
        'overdue_deadline',
        'stale_project'
      ]);
    } finally {
      bundle.close();
    }
  });
});
