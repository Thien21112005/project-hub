import { dialog, ipcMain, type BrowserWindow } from 'electron';
import { ZodError } from 'zod';
import type { CategoryRepository } from '@main/repositories/category.repo';
import type { SettingRepository } from '@main/repositories/setting.repo';
import type { DashboardService } from '@main/services/dashboard.service';
import type { ExcelImportService } from '@main/services/excel-import.service';
import { LauncherError, type LauncherService } from '@main/services/launcher.service';
import type { ProjectService } from '@main/services/project.service';
import {
  categoryGroupSchema,
  createCategorySchema,
  createProjectSchema,
  projectFilterSchema,
  updateCategorySchema,
  updateProjectSchema
} from '@shared/schemas/project.schema';
import {
  openFolderSchema,
  openWithLauncherSchema,
  upsertLauncherSchema
} from '@shared/schemas/launcher.schema';
import { updateSettingsSchema } from '@shared/schemas/setting.schema';
import type { IpcErrorCode, IpcResult } from '@shared/types/ipc';

export interface AppServices {
  projectService: ProjectService;
  categoryRepo: CategoryRepository;
  settingRepo: SettingRepository;
  dashboardService: DashboardService;
  launcherService: LauncherService;
  excelImportService: ExcelImportService;
  getMainWindow: () => BrowserWindow | null;
}

function ok<T>(data: T): IpcResult<T> {
  return { ok: true, data };
}

function fail(code: IpcErrorCode, message: string): IpcResult<never> {
  return { ok: false, error: { code, message } };
}

async function handleSafely<T>(fn: () => T | Promise<T>): Promise<IpcResult<T>> {
  try {
    const data = await fn();
    return ok(data);
  } catch (err: unknown) {
    if (err instanceof ZodError) {
      return fail('VALIDATION_ERROR', err.issues.map((i) => i.message).join('; '));
    }
    if (err instanceof LauncherError) {
      return fail(err.code, err.message);
    }
    const message = err instanceof Error ? err.message : 'Lỗi không xác định';
    return fail('INTERNAL_ERROR', message);
  }
}

export function registerIpcHandlers(services: AppServices): void {
  // Projects
  ipcMain.handle('projects:list', (_e, rawFilter) =>
    handleSafely(() => {
      const filter = rawFilter ? projectFilterSchema.parse(rawFilter) : undefined;
      return services.projectService.list(filter);
    })
  );

  ipcMain.handle('projects:getById', (_e, id: number) =>
    handleSafely(() => {
      const project = services.projectService.getById(id);
      if (!project) throw new LauncherError('NOT_FOUND', `Không tìm thấy dự án #${id}`);
      return project;
    })
  );

  ipcMain.handle('projects:create', (_e, rawInput) =>
    handleSafely(() => {
      const parsed = createProjectSchema.parse(rawInput);
      return services.projectService.create(parsed);
    })
  );

  ipcMain.handle('projects:update', (_e, id: number, rawInput) =>
    handleSafely(() => {
      const parsed = updateProjectSchema.parse(rawInput);
      const updated = services.projectService.update(id, parsed);
      if (!updated) throw new LauncherError('NOT_FOUND', `Không tìm thấy dự án #${id}`);
      return updated;
    })
  );

  ipcMain.handle('projects:archive', (_e, id: number) =>
    handleSafely(() => {
      const archived = services.projectService.archive(id);
      if (!archived) throw new LauncherError('NOT_FOUND', `Không tìm thấy dự án #${id}`);
      return archived;
    })
  );

  ipcMain.handle('projects:hardDelete', (_e, id: number) =>
    handleSafely(() => ({ deleted: services.projectService.hardDelete(id) }))
  );

  // Categories
  ipcMain.handle('categories:list', (_e, rawGroup) =>
    handleSafely(() => {
      const group = rawGroup ? categoryGroupSchema.parse(rawGroup) : undefined;
      return services.categoryRepo.list(group);
    })
  );

  ipcMain.handle('categories:create', (_e, rawInput) =>
    handleSafely(() => {
      const parsed = createCategorySchema.parse(rawInput);
      return services.categoryRepo.create(parsed);
    })
  );

  ipcMain.handle('categories:update', (_e, id: number, rawInput) =>
    handleSafely(() => {
      const parsed = updateCategorySchema.parse(rawInput);
      const updated = services.categoryRepo.update(id, parsed);
      if (!updated) throw new LauncherError('NOT_FOUND', `Không tìm thấy danh mục #${id}`);
      return updated;
    })
  );

  ipcMain.handle('categories:remove', (_e, id: number) =>
    handleSafely(() => ({ deleted: services.categoryRepo.remove(id) }))
  );

  // Launchers
  ipcMain.handle('launchers:list', () => handleSafely(() => services.launcherService.list()));

  ipcMain.handle('launchers:upsert', (_e, rawInput) =>
    handleSafely(() => {
      const parsed = upsertLauncherSchema.parse(rawInput);
      return services.launcherService.upsert(parsed);
    })
  );

  ipcMain.handle('launchers:remove', (_e, id: number) =>
    handleSafely(() => ({ deleted: services.launcherService.remove(id) }))
  );

  ipcMain.handle('launchers:openFolder', (_e, folderPath: string) =>
    handleSafely(async () => {
      const parsed = openFolderSchema.parse({ folderPath });
      await services.launcherService.openFolder(parsed.folderPath);
      return { opened: true };
    })
  );

  ipcMain.handle('launchers:openWithLauncher', (_e, launcherId: number, folderPath: string) =>
    handleSafely(() => {
      const parsed = openWithLauncherSchema.parse({ launcherId, folderPath });
      services.launcherService.openWithLauncher(parsed.launcherId, parsed.folderPath);
      return { launched: true };
    })
  );

  ipcMain.handle('launchers:validatePath', (_e, targetPath: string) =>
    handleSafely(() => ({ exists: services.launcherService.validatePath(targetPath) }))
  );

  // Dashboard
  ipcMain.handle('dashboard:getSummary', () =>
    handleSafely(() => services.dashboardService.getSummary())
  );

  // Settings
  ipcMain.handle('settings:getAll', () => handleSafely(() => services.settingRepo.getAll()));

  ipcMain.handle('settings:update', (_e, rawPartial) =>
    handleSafely(() => {
      const parsed = updateSettingsSchema.parse(rawPartial);
      return services.settingRepo.update(parsed);
    })
  );

  // Import/Export
  ipcMain.handle('importExport:previewExcel', (_e, filePath: string) =>
    handleSafely(() => services.excelImportService.preview(filePath))
  );

  ipcMain.handle('importExport:importExcel', (_e, filePath: string) =>
    handleSafely(() => services.excelImportService.importFile(filePath))
  );

  // Native Dialogs
  ipcMain.handle('dialog:selectFolder', () =>
    handleSafely(async () => {
      const win = services.getMainWindow();
      const opts = { properties: ['openDirectory' as const] };
      const res = win ? await dialog.showOpenDialog(win, opts) : await dialog.showOpenDialog(opts);
      return res.canceled ? null : (res.filePaths[0] ?? null);
    })
  );

  ipcMain.handle(
    'dialog:selectFile',
    (_e, filters?: { name: string; extensions: string[] }[]) =>
      handleSafely(async () => {
        const win = services.getMainWindow();
        const opts = {
          properties: ['openFile' as const],
          ...(filters && filters.length > 0 ? { filters } : {})
        };
        const res = win
          ? await dialog.showOpenDialog(win, opts)
          : await dialog.showOpenDialog(opts);
        return res.canceled ? null : (res.filePaths[0] ?? null);
      })
  );
}

