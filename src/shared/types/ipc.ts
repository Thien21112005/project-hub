import type { DashboardSummary } from './dashboard';
import type {
  CategoryDto,
  CategoryGroup,
  CreateCategoryInput,
  CreateProjectInput,
  ExcelImportPreview,
  ExcelImportResult,
  LauncherDto,
  ProjectDto,
  ProjectFilter,
  SettingMap,
  UpdateCategoryInput,
  UpdateProjectInput,
  UpsertLauncherInput
} from './project';

export type IpcErrorCode =
  | 'VALIDATION_ERROR'
  | 'NOT_FOUND'
  | 'CONFLICT'
  | 'FOLDER_NOT_FOUND'
  | 'LAUNCHER_NOT_FOUND'
  | 'LAUNCH_FAILED'
  | 'IMPORT_FAILED'
  | 'INTERNAL_ERROR';

export interface IpcError {
  code: IpcErrorCode;
  message: string;
}

export type IpcResult<T> = { ok: true; data: T } | { ok: false; error: IpcError };

export interface ProjectHubApi {
  projects: {
    list: (filter?: ProjectFilter) => Promise<IpcResult<ProjectDto[]>>;
    getById: (id: number) => Promise<IpcResult<ProjectDto>>;
    create: (input: CreateProjectInput) => Promise<IpcResult<{ project: ProjectDto; wipExceeded: boolean }>>;
    update: (
      id: number,
      input: UpdateProjectInput
    ) => Promise<IpcResult<{ project: ProjectDto; wipExceeded: boolean }>>;
    archive: (id: number) => Promise<IpcResult<ProjectDto>>;
    hardDelete: (id: number) => Promise<IpcResult<{ deleted: boolean }>>;
  };
  categories: {
    list: (group?: CategoryGroup) => Promise<IpcResult<CategoryDto[]>>;
    create: (input: CreateCategoryInput) => Promise<IpcResult<CategoryDto>>;
    update: (id: number, input: UpdateCategoryInput) => Promise<IpcResult<CategoryDto>>;
    remove: (id: number) => Promise<IpcResult<{ deleted: boolean }>>;
  };
  launchers: {
    list: () => Promise<IpcResult<LauncherDto[]>>;
    upsert: (input: UpsertLauncherInput) => Promise<IpcResult<LauncherDto>>;
    remove: (id: number) => Promise<IpcResult<{ deleted: boolean }>>;
    openFolder: (folderPath: string) => Promise<IpcResult<{ opened: boolean }>>;
    openWithLauncher: (
      launcherId: number,
      folderPath: string
    ) => Promise<IpcResult<{ launched: boolean }>>;
    validatePath: (targetPath: string) => Promise<IpcResult<{ exists: boolean }>>;
  };
  dashboard: {
    getSummary: () => Promise<IpcResult<DashboardSummary>>;
  };
  settings: {
    getAll: () => Promise<IpcResult<SettingMap>>;
    update: (partial: Partial<SettingMap>) => Promise<IpcResult<SettingMap>>;
  };
  importExport: {
    previewExcel: (filePath: string) => Promise<IpcResult<ExcelImportPreview>>;
    importExcel: (filePath: string) => Promise<IpcResult<ExcelImportResult>>;
  };
  dialog: {
    selectFolder: () => Promise<IpcResult<string | null>>;
    selectFile: (filters?: { name: string; extensions: string[] }[]) => Promise<IpcResult<string | null>>;
  };
}
