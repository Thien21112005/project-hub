import { _electron as electron, expect, test } from '@playwright/test';
import path from 'path';

test.describe('ProjectHub MVP E2E Smoke', () => {
  test('launches desktop app, creates a project, verifies PRJ-001, and filters list', async () => {
    const app = await electron.launch({
      args: [path.resolve(__dirname, '../../out/main/index.js')]
    });

    try {
      const window = await app.firstWindow();
      await window.waitForLoadState('domcontentloaded');

      await expect(window.getByRole('heading', { name: 'Dashboard' })).toBeVisible();

      // Open create dialog
      await window.getByRole('button', { name: /Dự án mới/i }).first().click();
      await window.getByLabel(/Tên dự án/i).fill('ProjectHub E2E Smoke');
      await window.getByLabel(/Bước tiếp theo/i).fill('Verify E2E flow');
      await window.getByRole('button', { name: 'Tạo dự án' }).click();

      // Switch to Projects list
      await window.getByRole('button', { name: 'Dự án', exact: true }).click();
      await expect(window.getByText('ProjectHub E2E Smoke')).toBeVisible();
      await expect(window.getByText('PRJ-001')).toBeVisible();

      // Search filter
      await window.getByLabel('Tìm kiếm dự án').fill('E2E Smoke');
      await expect(window.getByText('ProjectHub E2E Smoke')).toBeVisible();
    } finally {
      await app.close();
    }
  });
});

