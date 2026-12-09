import { describe, expect, it, vi } from 'vitest';
import { createDbClient } from '@main/db/client';
import { runMigrations } from '@main/db/migrate';
import { seedDefaults } from '@main/db/seed';
import { LauncherRepository } from '@main/repositories/launcher.repo';
import {
  buildLauncherArgs,
  LauncherError,
  LauncherService,
  type LauncherExecutor
} from '@main/services/launcher.service';

describe('LauncherService', () => {
  it('preserves Windows paths containing spaces as a single argument token', () => {
    const args = buildLauncherArgs('--reuse-window {path}', 'C:\\Users\\My Name\\My Project');
    expect(args).toEqual(['--reuse-window', 'C:\\Users\\My Name\\My Project']);
  });

  it('validates folder and launcher existence and spawns safely without shell', async () => {
    const bundle = createDbClient(':memory:');
    try {
      runMigrations(bundle.sqlite);
      seedDefaults(bundle.db);
      const repo = new LauncherRepository(bundle.db);
      const existing = new Set([
        'C:\\Tools\\Code.exe',
        'D:\\Work\\My Project'
      ]);

      const spawnSpy = vi.fn();
      const openSpy = vi.fn(async () => undefined);
      const executor: LauncherExecutor = {
        exists: (p) => existing.has(p),
        openFolder: openSpy,
        spawnProcess: spawnSpy
      };

      const service = new LauncherService(repo, executor);
      const vscode = service.upsert({
        name: 'VS Code Custom',
        exePath: 'C:\\Tools\\Code.exe',
        argsTemplate: '{path}'
      });

      await service.openFolder('D:\\Work\\My Project');
      expect(openSpy).toHaveBeenCalledWith('D:\\Work\\My Project');

      service.openWithLauncher(vscode.id, 'D:\\Work\\My Project');
      expect(spawnSpy).toHaveBeenCalledWith('C:\\Tools\\Code.exe', ['D:\\Work\\My Project']);

      await expect(service.openFolder('D:\\Missing\\Path')).rejects.toThrow(LauncherError);
      expect(() => service.openWithLauncher(vscode.id, 'D:\\Missing\\Path')).toThrow(
        /không tồn tại/
      );
    } finally {
      bundle.close();
    }
  });
});
