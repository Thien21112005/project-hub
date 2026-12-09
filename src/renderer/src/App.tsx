import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Toaster } from 'sonner';
import { AppShell } from '@renderer/components/layout/AppShell';
import { TooltipProvider } from '@renderer/components/ui/tooltip';
import { DashboardPage } from '@renderer/features/dashboard/DashboardPage';
import { ExcelImportDialog } from '@renderer/features/import-export/ExcelImportDialog';
import { ProjectDetailSheet } from '@renderer/features/projects/ProjectDetailSheet';
import { ProjectFormDialog } from '@renderer/features/projects/ProjectFormDialog';
import { ProjectsPage } from '@renderer/features/projects/ProjectsPage';
import { SettingsPage } from '@renderer/features/settings/SettingsPage';
import { useProjectStore } from '@renderer/stores/use-project-store';
import { useUiStore } from '@renderer/stores/use-ui-store';
import type { ProjectDto } from '@shared/types/project';

export function App(): JSX.Element {
  const activePage = useUiStore((s) => s.activePage);
  const createDialogOpen = useUiStore((s) => s.createDialogOpen);
  const importDialogOpen = useUiStore((s) => s.importDialogOpen);
  const selectedProjectId = useUiStore((s) => s.selectedProjectId);
  const setCreateDialogOpen = useUiStore((s) => s.setCreateDialogOpen);
  const setImportDialogOpen = useUiStore((s) => s.setImportDialogOpen);
  const setSelectedProjectId = useUiStore((s) => s.setSelectedProjectId);

  const settings = useProjectStore((s) => s.settings);
  const refreshAll = useProjectStore((s) => s.refreshAll);

  const [editingProject, setEditingProject] = useState<ProjectDto | null>(null);
  const pageOrder: Record<string, number> = { dashboard: 0, projects: 1, settings: 2 };
  const prevPageRef = useRef(activePage);
  const direction = (pageOrder[activePage] ?? 0) >= (pageOrder[prevPageRef.current] ?? 0) ? 1 : -1;

  useEffect(() => {
    prevPageRef.current = activePage;
  }, [activePage]);

  useEffect(() => {
    void refreshAll();
  }, [refreshAll]);

  useEffect(() => {
    const root = document.documentElement;
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const isDark = settings.theme === 'dark' || (settings.theme === 'system' && prefersDark);
    root.classList.toggle('dark', isDark);
  }, [settings.theme]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent): void => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'n') {
        e.preventDefault();
        setEditingProject(null);
        setCreateDialogOpen(true);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [setCreateDialogOpen]);

  return (
    <TooltipProvider delayDuration={200}>
      <AppShell>
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={activePage}
            initial={{ opacity: 0, y: direction * 16, scale: 0.99 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: direction * -12, scale: 0.99 }}
            transition={{ type: 'spring', stiffness: 360, damping: 30, mass: 0.8 }}
            className="flex min-h-0 flex-1 flex-col"
          >
            {activePage === 'dashboard' ? <DashboardPage /> : null}
            {activePage === 'projects' ? <ProjectsPage /> : null}
            {activePage === 'settings' ? <SettingsPage /> : null}
          </motion.div>
        </AnimatePresence>
      </AppShell>

      <ProjectFormDialog
        open={createDialogOpen || editingProject !== null}
        editingProject={editingProject}
        onOpenChange={(open) => {
          if (!open) {
            setCreateDialogOpen(false);
            setEditingProject(null);
          }
        }}
      />

      <ProjectDetailSheet
        projectId={selectedProjectId}
        onClose={() => setSelectedProjectId(null)}
        onEdit={(project) => {
          setSelectedProjectId(null);
          setEditingProject(project);
        }}
      />

      <ExcelImportDialog open={importDialogOpen} onOpenChange={setImportDialogOpen} />

      <Toaster position="bottom-right" richColors closeButton />
    </TooltipProvider>
  );
}
