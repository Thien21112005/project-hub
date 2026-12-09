import { describe, expect, it } from 'vitest';
import { createProjectSchema, createCategorySchema } from '@shared/schemas/project.schema';
import { upsertLauncherSchema } from '@shared/schemas/launcher.schema';
import { updateSettingsSchema } from '@shared/schemas/setting.schema';

describe('Shared Zod Schemas', () => {
  it('validates a minimal valid project input', () => {
    const parsed = createProjectSchema.parse({ name: 'ProjectHub' });
    expect(parsed.name).toBe('ProjectHub');
    expect(parsed.progress).toBe(0);
    expect(parsed.techStack).toEqual([]);
  });

  it('rejects empty project name and out-of-range progress', () => {
    expect(() => createProjectSchema.parse({ name: '   ' })).toThrow();
    expect(() => createProjectSchema.parse({ name: 'Demo', progress: 120 })).toThrow();
    expect(() => createProjectSchema.parse({ name: 'Demo', progress: -1 })).toThrow();
  });

  it('validates optional repoUrl and normalizes empty strings to null', () => {
    const empty = createProjectSchema.parse({ name: 'Demo', repoUrl: '' });
    expect(empty.repoUrl).toBeNull();
    expect(() => createProjectSchema.parse({ name: 'Demo', repoUrl: 'not-a-url' })).toThrow();
    const valid = createProjectSchema.parse({
      name: 'Demo',
      repoUrl: 'https://github.com/Thien21112005/project-hub'
    });
    expect(valid.repoUrl).toBe('https://github.com/Thien21112005/project-hub');
  });

  it('validates launcher and rejects empty exePath', () => {
    const parsed = upsertLauncherSchema.parse({
      name: 'VS Code',
      exePath: 'C:\\Program Files\\Microsoft VS Code\\Code.exe'
    });
    expect(parsed.argsTemplate).toBe('{path}');
    expect(() => upsertLauncherSchema.parse({ name: 'VS Code', exePath: '' })).toThrow();
  });

  it('validates hex colors on categories and bounds on settings', () => {
    expect(() =>
      createCategorySchema.parse({ group: 'status', name: 'Đang làm', color: 'blue' })
    ).toThrow();
    const cat = createCategorySchema.parse({
      group: 'status',
      name: 'Đang làm',
      color: '#2563EB'
    });
    expect(cat.color).toBe('#2563EB');

    expect(() => updateSettingsSchema.parse({ wipLimit: 0 })).toThrow();
    expect(updateSettingsSchema.parse({ wipLimit: 3, staleDays: 7, theme: 'dark' })).toEqual({
      wipLimit: 3,
      staleDays: 7,
      theme: 'dark'
    });
  });
});
