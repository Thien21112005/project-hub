import os from 'os';
import path from 'path';
import fs from 'fs';
import ExcelJS from 'exceljs';
import { describe, expect, it } from 'vitest';
import { createDbClient } from '@main/db/client';
import { runMigrations } from '@main/db/migrate';
import { seedDefaults } from '@main/db/seed';
import { CategoryRepository } from '@main/repositories/category.repo';
import { ProjectRepository } from '@main/repositories/project.repo';
import { ExcelImportService } from '@main/services/excel-import.service';

describe('ExcelImportService', () => {
  it('previews, imports projects transactionally, skips duplicates, and reports invalid rows', async () => {
    const tmpFile = path.join(os.tmpdir(), `projecthub-test-${Date.now()}.xlsx`);
    const workbook = new ExcelJS.Workbook();
    const sheet = workbook.addWorksheet('Dự án');
    sheet.addRow([
      'Mã',
      'Tên dự án',
      'Loại',
      'Quy mô',
      'Trạng thái',
      'Ưu tiên',
      'Tiến độ',
      'Tech stack',
      'Bước tiếp theo',
      'Deadline',
      'Thư mục'
    ]);
    sheet.addRow([
      'PRJ-010',
      'ProjectHub App',
      'Cá nhân',
      'Vừa',
      'Đang làm',
      'Cao',
      '50%',
      'Electron, React, TypeScript',
      'Hoàn thiện MVP',
      '2026-12-31',
      'D:\\Tu-hoc\\project\\ProjectHub'
    ]);
    // Invalid row: missing project name
    sheet.addRow(['PRJ-011', '', 'Cá nhân', 'Nhỏ', 'Ý tưởng', 'Thấp', '0%', '', 'Fix me', '', '']);
    await workbook.xlsx.writeFile(tmpFile);

    const bundle = createDbClient(':memory:');
    try {
      runMigrations(bundle.sqlite);
      seedDefaults(bundle.db);
      const categoryRepo = new CategoryRepository(bundle.db);
      const projectRepo = new ProjectRepository(bundle.db, bundle.sqlite);
      const service = new ExcelImportService(projectRepo, categoryRepo, bundle.sqlite);

      const preview = await service.preview(tmpFile);
      expect(preview.totalRows).toBe(2);
      expect(preview.validRows).toBe(1);
      expect(preview.errors).toHaveLength(1);

      const firstRun = await service.importFile(tmpFile);
      expect(firstRun.imported).toBe(1);
      expect(firstRun.skipped).toBe(0);
      expect(firstRun.errors).toHaveLength(1);

      const importedProject = projectRepo.getByCode('PRJ-010');
      expect(importedProject?.name).toBe('ProjectHub App');
      expect(importedProject?.techStack).toEqual(['Electron', 'React', 'TypeScript']);

      // Re-importing same file should skip PRJ-010
      const secondRun = await service.importFile(tmpFile);
      expect(secondRun.imported).toBe(0);
      expect(secondRun.skipped).toBe(1);

      // Next auto-generated code should continue after PRJ-010 -> PRJ-011
      const next = projectRepo.create({ name: 'After Import' });
      expect(next.code).toBe('PRJ-011');
    } finally {
      bundle.close();
      if (fs.existsSync(tmpFile)) fs.unlinkSync(tmpFile);
    }
  });
});
