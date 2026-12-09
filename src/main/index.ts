import { app, BrowserWindow, shell } from 'electron';
import fs from 'fs';
import { join } from 'path';
import { createDbClient, type DatabaseBundle } from '@main/db/client';
import { runMigrations } from '@main/db/migrate';
import { seedDefaults } from '@main/db/seed';
import { registerIpcHandlers } from '@main/ipc/register-handlers';
import { CategoryRepository } from '@main/repositories/category.repo';
import { LauncherRepository } from '@main/repositories/launcher.repo';
import { ProjectRepository } from '@main/repositories/project.repo';
import { SettingRepository } from '@main/repositories/setting.repo';
import { DashboardService } from '@main/services/dashboard.service';
import { ExcelImportService } from '@main/services/excel-import.service';
import { createDefaultExecutor, LauncherService } from '@main/services/launcher.service';
import { ProjectService } from '@main/services/project.service';

let mainWindow: BrowserWindow | null = null;
let dbBundle: DatabaseBundle | null = null;

function initBackend(): void {
  const userDataDir = app.getPath('userData');
  fs.mkdirSync(userDataDir, { recursive: true });
  const dbPath = join(userDataDir, 'projecthub.db');

  dbBundle = createDbClient(dbPath);
  runMigrations(dbBundle.sqlite);
  seedDefaults(dbBundle.db);

  const categoryRepo = new CategoryRepository(dbBundle.db);
  const projectRepo = new ProjectRepository(dbBundle.db, dbBundle.sqlite);
  const launcherRepo = new LauncherRepository(dbBundle.db);
  const settingRepo = new SettingRepository(dbBundle.db);

  const projectService = new ProjectService(projectRepo, categoryRepo, settingRepo);
  const dashboardService = new DashboardService(projectRepo, categoryRepo, settingRepo);
  const launcherService = new LauncherService(
    launcherRepo,
    createDefaultExecutor((target) => shell.openPath(target))
  );
  const excelImportService = new ExcelImportService(projectRepo, categoryRepo, dbBundle.sqlite);

  registerIpcHandlers({
    projectService,
    categoryRepo,
    settingRepo,
    dashboardService,
    launcherService,
    excelImportService,
    getMainWindow: () => mainWindow
  });
}

function createMainWindow(): BrowserWindow {
  const win = new BrowserWindow({
    width: 1280,
    height: 800,
    minWidth: 1024,
    minHeight: 700,
    show: false,
    autoHideMenuBar: true,
    title: 'ProjectHub',
    webPreferences: {
      preload: join(__dirname, '../preload/index.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true
    }
  });

  win.removeMenu();

  if (process.env['ELECTRON_RENDERER_URL']) {
    win.webContents.on('before-input-event', (event, input) => {
      if (input.type !== 'keyDown') return;
      if (input.key === 'F12' || (input.control && input.shift && input.key.toLowerCase() === 'i')) {
        win.webContents.toggleDevTools();
        event.preventDefault();
      } else if (input.control && input.key.toLowerCase() === 'r') {
        win.webContents.reload();
        event.preventDefault();
      }
    });
  }

  win.on('ready-to-show', () => {
    win.show();
  });

  win.on('closed', () => {
    mainWindow = null;
  });

  win.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));

  const rendererUrl = process.env['ELECTRON_RENDERER_URL'];
  if (rendererUrl) {
    void win.loadURL(rendererUrl);
  } else {
    void win.loadFile(join(__dirname, '../renderer/index.html'));
  }

  return win;
}

app.whenReady().then(() => {
  initBackend();
  mainWindow = createMainWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      mainWindow = createMainWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('will-quit', () => {
  dbBundle?.close();
  dbBundle = null;
});
