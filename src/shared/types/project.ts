export type CategoryGroup = 'type' | 'size' | 'status' | 'priority';

export interface CategoryDto {
  id: number;
  group: CategoryGroup;
  name: string;
  color: string;
  sortOrder: number;
}

export interface CreateCategoryInput {
  group: CategoryGroup;
  name: string;
  color: string;
  sortOrder?: number;
}

export interface UpdateCategoryInput {
  name?: string;
  color?: string;
  sortOrder?: number;
}

export interface LauncherDto {
  id: number;
  name: string;
  exePath: string;
  argsTemplate: string;
  icon: string | null;
  isDefault: boolean;
  pathExists?: boolean;
}

export interface UpsertLauncherInput {
  id?: number;
  name: string;
  exePath: string;
  argsTemplate: string;
  icon?: string | null;
  isDefault?: boolean;
}

export interface ProjectDto {
  id: number;
  code: string;
  name: string;
  typeId: number | null;
  sizeId: number | null;
  statusId: number | null;
  priorityId: number | null;
  progress: number;
  description: string | null;
  nextStep: string | null;
  startDate: string | null;
  deadline: string | null;
  folderPath: string | null;
  repoUrl: string | null;
  defaultLauncherId: number | null;
  notes: string | null;
  techStack: string[];
  createdAt: string;
  updatedAt: string;
  archived: boolean;
}

export interface CreateProjectInput {
  name: string;
  typeId?: number | null;
  sizeId?: number | null;
  statusId?: number | null;
  priorityId?: number | null;
  progress?: number;
  description?: string | null;
  nextStep?: string | null;
  startDate?: string | null;
  deadline?: string | null;
  folderPath?: string | null;
  repoUrl?: string | null;
  defaultLauncherId?: number | null;
  notes?: string | null;
  techStack?: string[];
}

export type UpdateProjectInput = Partial<CreateProjectInput> & {
  archived?: boolean;
};

export interface ProjectFilter {
  search?: string;
  statusId?: number;
  typeId?: number;
  sizeId?: number;
  priorityId?: number;
  tech?: string;
  includeArchived?: boolean;
}

export interface SettingMap {
  wipLimit: number;
  staleDays: number;
  theme: 'light' | 'dark' | 'system';
  dataDir: string;
}

export interface ExcelImportRowError {
  row: number;
  reason: string;
}

export interface ExcelImportPreview {
  totalRows: number;
  validRows: number;
  duplicateCodes: string[];
  errors: ExcelImportRowError[];
}

export interface ExcelImportResult {
  imported: number;
  skipped: number;
  errors: ExcelImportRowError[];
}
