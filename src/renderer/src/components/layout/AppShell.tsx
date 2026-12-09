import type { ReactNode } from 'react';
import {
  FileSpreadsheet,
  FolderKanban,
  LayoutDashboard,
  Moon,
  Plus,
  Search,
  Settings,
  Sun
} from 'lucide-react';
import { Button } from '@renderer/components/ui/button';
import { cn } from '@renderer/lib/utils';
import { useProjectStore } from '@renderer/stores/use-project-store';
import { useUiStore, type NavPage } from '@renderer/stores/use-ui-store';

interface AppShellProps {
  children: ReactNode;
}

const NAV_ITEMS: { id: NavPage; label: string; icon: typeof LayoutDashboard }[] = [
  { id: 'dashboard', label: 'Tổng quan', icon: LayoutDashboard },
  { id: 'projects', label: 'Dự án', icon: FolderKanban },
  { id: 'settings', label: 'Cài đặt', icon: Settings }
];

export function AppShell({ children }: AppShellProps): JSX.Element {
  const activePage = useUiStore((s) => s.activePage);
  const setActivePage = useUiStore((s) => s.setActivePage);
  const setCreateDialogOpen = useUiStore((s) => s.setCreateDialogOpen);
  const setImportDialogOpen = useUiStore((s) => s.setImportDialogOpen);

  const settings = useProjectStore((s) => s.settings);
  const summary = useProjectStore((s) => s.summary);
  const filter = useProjectStore((s) => s.filter);
  const setFilter = useProjectStore((s) => s.setFilter);
  const refreshSettings = useProjectStore((s) => s.refreshSettings);

  const isDark =
    settings.theme === 'dark' ||
    (settings.theme === 'system' &&
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-color-scheme: dark)').matches);

  const handleToggleTheme = async (): Promise<void> => {
    const nextTheme = isDark ? 'light' : 'dark';
    await window.projectHub.settings.update({ theme: nextTheme });
    await refreshSettings();
  };

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-background text-foreground">
      {/* Signature Espresso Architectural Navigation Rail */}
      <aside
        aria-label="Điều hướng chính"
        className="flex w-[72px] shrink-0 flex-col items-center justify-between border-r border-rail-border bg-rail py-3.5 text-rail-foreground"
      >
        <div className="flex flex-col items-center gap-5">
          {/* Terracotta Studio Monogram */}
          <button
            type="button"
            title="ProjectHub Studio"
            onClick={() => setActivePage('dashboard')}
            className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary font-mono text-sm font-bold tracking-tight text-primary-foreground shadow-md transition-transform hover:scale-105 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            PH
          </button>

          {/* Vertical Icon Nav */}
          <nav className="flex flex-col items-center gap-2">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = activePage === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-current={active ? 'page' : undefined}
                  title={item.label}
                  onClick={() => setActivePage(item.id)}
                  className={cn(
                    'group relative flex h-11 w-11 flex-col items-center justify-center rounded-xl transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary',
                    active
                      ? 'bg-primary text-primary-foreground shadow-sm'
                      : 'text-rail-muted hover:bg-white/10 hover:text-rail-foreground'
                  )}
                >
                  <Icon className="h-[18px] w-[18px]" />
                  <span className="mt-0.5 text-[9px] font-medium leading-none">{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom Utility Dock */}
        <div className="flex flex-col items-center gap-2">
          {summary ? (
            <button
              type="button"
              title={`Giới hạn WIP: ${summary.activeCount}/${summary.wipLimit} dự án đang làm`}
              onClick={() => setActivePage('dashboard')}
              className={cn(
                'flex h-8 w-11 items-center justify-center rounded-lg border font-mono text-[11px] font-semibold tabular-nums transition-colors',
                summary.wipExceeded
                  ? 'border-destructive/60 bg-destructive/20 text-red-300'
                  : 'border-rail-border bg-white/5 text-teal'
              )}
            >
              {summary.activeCount}/{summary.wipLimit}
            </button>
          ) : null}

          <button
            type="button"
            aria-label="Import từ Excel"
            title="Import từ file Excel (.xlsx)"
            onClick={() => setImportDialogOpen(true)}
            className="flex h-9 w-9 items-center justify-center rounded-xl text-rail-muted transition-colors hover:bg-white/10 hover:text-rail-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <FileSpreadsheet className="h-[18px] w-[18px]" />
          </button>

          <button
            type="button"
            aria-label="Đổi chế độ sáng tối"
            title={isDark ? 'Chuyển sang Warm Light' : 'Chuyển sang Obsidian Dark'}
            onClick={() => void handleToggleTheme()}
            className="flex h-9 w-9 items-center justify-center rounded-xl text-rail-muted transition-colors hover:bg-white/10 hover:text-warning focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            {isDark ? <Sun className="h-[18px] w-[18px]" /> : <Moon className="h-[18px] w-[18px]" />}
          </button>
        </div>
      </aside>

      {/* Main Studio Workspace */}
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden bg-background">
        {/* Top Command Dock */}
        <div className="flex h-13 shrink-0 items-center justify-between gap-4 border-b border-border bg-card/80 px-6 py-2.5">
          <div className="relative flex max-w-md flex-1 items-center">
            <Search className="pointer-events-none absolute left-3 h-4 w-4 text-muted-foreground" />
            <input
              type="text"
              value={filter.search ?? ''}
              onChange={(e) => {
                setFilter({ search: e.target.value || undefined });
                if (activePage !== 'projects' && e.target.value.trim()) {
                  setActivePage('projects');
                }
              }}
              placeholder="Tìm nhanh dự án, mã PRJ, tech stack hoặc bước tiếp theo..."
              aria-label="Tìm nhanh toàn cục"
              className="h-9 w-full rounded-full border border-border bg-background pl-9 pr-4 text-xs text-foreground placeholder:text-muted-foreground transition-colors focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="h-8 rounded-full px-3 text-xs"
              onClick={() => setImportDialogOpen(true)}
            >
              <FileSpreadsheet className="h-3.5 w-3.5 text-teal" />
              <span>Import Excel</span>
            </Button>
            <Button
              type="button"
              size="sm"
              className="h-8 rounded-full px-3.5 text-xs"
              onClick={() => setCreateDialogOpen(true)}
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Dự án mới</span>
              <kbd className="ml-1 rounded-full bg-primary-foreground/20 px-1.5 py-0.5 font-mono text-[10px]">
                Ctrl N
              </kbd>
            </Button>
          </div>
        </div>

        <div className="flex min-h-0 flex-1 flex-col overflow-hidden">{children}</div>
      </div>
    </div>
  );
}
