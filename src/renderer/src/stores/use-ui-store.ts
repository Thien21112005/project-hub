import { create } from 'zustand';

export type NavPage = 'dashboard' | 'projects' | 'settings';
export type ProjectViewMode = 'table' | 'card';

interface UiState {
  activePage: NavPage;
  sidebarCollapsed: boolean;
  viewMode: ProjectViewMode;
  createDialogOpen: boolean;
  importDialogOpen: boolean;
  selectedProjectId: number | null;
  setActivePage: (page: NavPage) => void;
  toggleSidebar: () => void;
  setViewMode: (mode: ProjectViewMode) => void;
  setCreateDialogOpen: (open: boolean) => void;
  setImportDialogOpen: (open: boolean) => void;
  setSelectedProjectId: (id: number | null) => void;
}

export const useUiStore = create<UiState>((set) => ({
  activePage: 'dashboard',
  sidebarCollapsed: false,
  viewMode: 'table',
  createDialogOpen: false,
  importDialogOpen: false,
  selectedProjectId: null,
  setActivePage: (activePage) => set({ activePage }),
  toggleSidebar: () => set((s) => ({ sidebarCollapsed: !s.sidebarCollapsed })),
  setViewMode: (viewMode) => set({ viewMode }),
  setCreateDialogOpen: (createDialogOpen) => set({ createDialogOpen }),
  setImportDialogOpen: (importDialogOpen) => set({ importDialogOpen }),
  setSelectedProjectId: (selectedProjectId) => set({ selectedProjectId })
}));

