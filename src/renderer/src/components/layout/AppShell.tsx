import type { ReactNode } from 'react';
import {
  FileSpreadsheet,
  FolderKanban,
  LayoutDashboard,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  Plus,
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
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'projects', label: 'Dự án', icon: FolderKanban },
  { id: 'settings', label: 'Cài đặt', icon: Settings }
];

export function AppShell({ children }: AppShellProps): JSX.Element {
  const activePage = useUiStore((s) => s.activePage);
  const sidebarCollapsed = useUiStore((s) => s.sidebarCollapsed);
  const setActivePage = useUiStore((s) => s.setActivePage);
  const toggleSidebar = useUiStore((s) => s.toggleSidebar);
  const setCreateDialogOpen = useUiStore((s) => s.setCreateDialogOpen);
  const setImportDialogOpen = useUiStore((s) => s.setImportDialogOpen);

  const settings = useProjectStore((s) => s.settings);
  const summary = useProjectStore((s) => s.summary);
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
      <aside
        aria-label="Điều hướng chính"
        className={cn(
          'flex shrink-0 flex-col border-r border-border bg-sidebar transition-[width] duration-150',
          sidebarCollapsed ? 'w-[56px]' : 'w-[232px]'
        )}
      >
        <div className="flex h-12 items-center justify-between border-b border-border/80 px-3">
          {!sidebarCollapsed ? (
            <div className="flex items-center gap-2 overflow-hidden">
              <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-primary text-[11px] font-bold tracking-tight text-primary-foreground">
                PH
              </div>
              <span className="truncate text-sm font-semibold tracking-tight text-foreground">
                ProjectHub
              </span>
            </div>
          ) : null}
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="h-7 w-7 text-muted-foreground hover:text-foreground"
            aria-label={sidebarCollapsed ? 'Mở rộng thanh bên' : 'Thu gọn thanh bên'}
            onClick={toggleSidebar}
          >
            {sidebarCollapsed ? (
              <PanelLeftOpen className="h-4 w-4" />
            ) : (
              <PanelLeftClose className="h-4 w-4" />
            )}
          </Button>
        </div>

        <div className="p-2.5">
          <Button
            type="button"
            size={sidebarCollapsed ? 'icon' : 'sm'}
            className={cn('h-8 w-full', sidebarCollapsed ? 'px-0' : 'justify-between px-2.5')}
            aria-label="Tạo dự án mới (Ctrl+N)"
            title="Tạo dự án mới (Ctrl+N)"
            onClick={() => setCreateDialogOpen(true)}
          >
            <span className="inline-flex items-center gap-1.5">
              <Plus className="h-3.5 w-3.5 shrink-0" />
              {!sidebarCollapsed ? <span>Dự án mới</span> : null}
            </span>
            {!sidebarCollapsed ? (
              <kbd className="rounded bg-primary-foreground/15 px-1.5 py-0.5 font-mono text-[10px] font-medium text-primary-foreground/90">
                Ctrl N
              </kbd>
            ) : null}
          </Button>
        </div>

        <nav className="flex-1 space-y-0.5 px-2 py-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activePage === item.id;
            const badgeText =
              item.id === 'dashboard' && summary
                ? `${summary.activeCount}/${summary.wipLimit}`
                : item.id === 'projects' && summary
                  ? String(summary.total)
                  : null;
            const isWipWarn = item.id === 'dashboard' && Boolean(summary?.wipExceeded);

            return (
              <button
                key={item.id}
                type="button"
                aria-current={active ? 'page' : undefined}
                title={item.label}
                onClick={() => setActivePage(item.id)}
                className={cn(
                  'flex h-8 w-full items-center justify-between gap-2 rounded-md px-2.5 text-[13px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                  active
                    ? 'bg-accent text-foreground'
                    : 'text-muted-foreground hover:bg-accent/60 hover:text-foreground',
                  sidebarCollapsed && 'justify-center px-0'
                )}
              >
                <span className="flex min-w-0 items-center gap-2.5">
                  <Icon className="h-4 w-4 shrink-0" />
                  {!sidebarCollapsed ? <span className="truncate">{item.label}</span> : null}
                </span>
                {!sidebarCollapsed && badgeText ? (
                  <span
                    className={cn(
                      'rounded px-1.5 py-0.5 font-mono text-[10px] tabular-nums',
                      isWipWarn
                        ? 'bg-destructive/15 text-destructive'
                        : active
                          ? 'bg-background text-foreground'
                          : 'bg-muted text-muted-foreground'
                    )}
                  >
                    {badgeText}
                  </span>
                ) : null}
              </button>
            );
          })}
        </nav>

        <div className="space-y-0.5 border-t border-border/80 p-2">
          <Button
            type="button"
            variant="ghost"
            size={sidebarCollapsed ? 'icon' : 'sm'}
            className={cn(
              'h-8 w-full text-[13px] text-muted-foreground hover:text-foreground',
              !sidebarCollapsed && 'justify-start px-2.5'
            )}
            aria-label="Import từ Excel"
            title="Import từ file Excel (.xlsx)"
            onClick={() => setImportDialogOpen(true)}
          >
            <FileSpreadsheet className="h-4 w-4 shrink-0" />
            {!sidebarCollapsed ? <span>Import Excel</span> : null}
          </Button>

          <Button
            type="button"
            variant="ghost"
            size={sidebarCollapsed ? 'icon' : 'sm'}
            className={cn(
              'h-8 w-full text-[13px] text-muted-foreground hover:text-foreground',
              !sidebarCollapsed && 'justify-start px-2.5'
            )}
            aria-label="Đổi chế độ sáng tối"
            title={isDark ? 'Chuyển sang giao diện Sáng' : 'Chuyển sang giao diện Tối'}
            onClick={() => void handleToggleTheme()}
          >
            {isDark ? (
              <Sun className="h-4 w-4 shrink-0" />
            ) : (
              <Moon className="h-4 w-4 shrink-0" />
            )}
            {!sidebarCollapsed ? <span>{isDark ? 'Giao diện Sáng' : 'Giao diện Tối'}</span> : null}
          </Button>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col overflow-hidden bg-background">{children}</div>
    </div>
  );
}
