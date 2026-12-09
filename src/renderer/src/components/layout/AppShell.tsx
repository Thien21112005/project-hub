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
          'flex shrink-0 flex-col border-r border-border bg-card transition-[width] duration-150',
          sidebarCollapsed ? 'w-[60px]' : 'w-[224px]'
        )}
      >
        <div className="flex h-14 items-center justify-between border-b border-border px-3">
          {!sidebarCollapsed ? (
            <div className="flex items-center gap-2 overflow-hidden">
              <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-primary text-xs font-bold text-primary-foreground">
                PH
              </div>
              <span className="truncate text-sm font-semibold tracking-tight">ProjectHub</span>
            </div>
          ) : null}
          <Button
            type="button"
            variant="ghost"
            size="icon"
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

        <div className="p-2">
          <Button
            type="button"
            className={cn('w-full', sidebarCollapsed ? 'px-0' : 'justify-start')}
            size={sidebarCollapsed ? 'icon' : 'default'}
            aria-label="Tạo dự án mới (Ctrl+N)"
            title="Tạo dự án mới (Ctrl+N)"
            onClick={() => setCreateDialogOpen(true)}
          >
            <Plus className="h-4 w-4 shrink-0" />
            {!sidebarCollapsed ? <span>Dự án mới</span> : null}
          </Button>
        </div>

        <nav className="flex-1 space-y-1 px-2 py-1">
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
                  'flex w-full items-center gap-2.5 rounded-md px-2.5 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                  active
                    ? 'bg-accent text-foreground'
                    : 'text-muted-foreground hover:bg-accent/60 hover:text-foreground',
                  sidebarCollapsed && 'justify-center px-0'
                )}
              >
                <Icon className="h-4 w-4 shrink-0" />
                {!sidebarCollapsed ? <span className="truncate">{item.label}</span> : null}
              </button>
            );
          })}
        </nav>

        <div className="space-y-1 border-t border-border p-2">
          <Button
            type="button"
            variant="ghost"
            size={sidebarCollapsed ? 'icon' : 'sm'}
            className={cn('w-full', !sidebarCollapsed && 'justify-start')}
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
            className={cn('w-full', !sidebarCollapsed && 'justify-start')}
            aria-label="Đổi chế độ sáng tối"
            title={isDark ? 'Chuyển sang giao diện Sáng' : 'Chuyển sang giao diện Tối'}
            onClick={() => void handleToggleTheme()}
          >
            {isDark ? (
              <Sun className="h-4 w-4 shrink-0" />
            ) : (
              <Moon className="h-4 w-4 shrink-0" />
            )}
            {!sidebarCollapsed ? <span>{isDark ? 'Chế độ Sáng' : 'Chế độ Tối'}</span> : null}
          </Button>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">{children}</div>
    </div>
  );
}

