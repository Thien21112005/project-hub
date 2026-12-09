import { create } from 'zustand';
import type { DashboardSummary } from '@shared/types/dashboard';
import type {
  CategoryDto,
  LauncherDto,
  ProjectDto,
  ProjectFilter,
  SettingMap
} from '@shared/types/project';

interface ProjectStoreState {
  projects: ProjectDto[];
  categories: CategoryDto[];
  launchers: LauncherDto[];
  summary: DashboardSummary | null;
  settings: SettingMap;
  filter: ProjectFilter;
  loading: boolean;
  initialized: boolean;
  setFilter: (patch: Partial<ProjectFilter>) => void;
  resetFilter: () => void;
  refreshAll: () => Promise<void>;
  refreshProjects: (overrideFilter?: ProjectFilter) => Promise<void>;
  refreshDashboard: () => Promise<void>;
  refreshCategories: () => Promise<void>;
  refreshLaunchers: () => Promise<void>;
  refreshSettings: () => Promise<void>;
}

const DEFAULT_SETTINGS: SettingMap = {
  wipLimit: 3,
  staleDays: 7,
  theme: 'system',
  dataDir: ''
};

export const useProjectStore = create<ProjectStoreState>((set, get) => ({
  projects: [],
  categories: [],
  launchers: [],
  summary: null,
  settings: DEFAULT_SETTINGS,
  filter: {},
  loading: false,
  initialized: false,

  setFilter: (patch) => {
    const next = { ...get().filter, ...patch };
    set({ filter: next });
    void get().refreshProjects(next);
  },

  resetFilter: () => {
    set({ filter: {} });
    void get().refreshProjects({});
  },

  refreshProjects: async (overrideFilter) => {
    const res = await window.projectHub.projects.list(overrideFilter ?? get().filter);
    if (res.ok) {
      set({ projects: res.data });
    }
  },

  refreshDashboard: async () => {
    const res = await window.projectHub.dashboard.getSummary();
    if (res.ok) {
      set({ summary: res.data });
    }
  },

  refreshCategories: async () => {
    const res = await window.projectHub.categories.list();
    if (res.ok) {
      set({ categories: res.data });
    }
  },

  refreshLaunchers: async () => {
    const res = await window.projectHub.launchers.list();
    if (res.ok) {
      set({ launchers: res.data });
    }
  },

  refreshSettings: async () => {
    const res = await window.projectHub.settings.getAll();
    if (res.ok) {
      set({ settings: res.data });
    }
  },

  refreshAll: async () => {
    set({ loading: true });
    try {
      await Promise.all([
        get().refreshCategories(),
        get().refreshLaunchers(),
        get().refreshSettings(),
        get().refreshProjects(),
        get().refreshDashboard()
      ]);
    } finally {
      set({ loading: false, initialized: true });
    }
  }
}));

