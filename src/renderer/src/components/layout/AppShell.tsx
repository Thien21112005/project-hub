import type { ReactNode } from 'react';
import { LayoutGroup, motion } from 'framer-motion';
import {
  AlertCircle,
  ChevronsLeft,
  FileSpreadsheet,
  FolderKanban,
  LayoutDashboard,
  Moon,
  Plus,
  Search,
  Settings,
  Sun,
  X
} from 'lucide-react';
import { ProjectHubLogo } from '@renderer/components/common/ProjectHubLogo';
import { Button } from '@renderer/components/ui/button';
import { AppTooltip } from '@renderer/components/ui/tooltip';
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
  const sidebarCollapsed = useUiStore((s) => s.sidebarCollapsed);
  const setActivePage = useUiStore((s) => s.setActivePage);
  const toggleSidebar = useUiStore((s) => s.toggleSidebar);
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
      {/* Collapsible Sidebar with sleek floating edge chevron toggle */}
      <motion.aside
        aria-label="Điều hướng chính"
        animate={{ width: sidebarCollapsed ? 68 : 228 }}
        transition={{ type: 'spring', stiffness: 420, damping: 36 }}
        className="relative flex shrink-0 flex-col justify-between border-r border-rail-border bg-rail text-rail-foreground"
      >
        {/* Floating circular collapse/expand handle on the right seam */}
        <AppTooltip
          content={sidebarCollapsed ? 'Mở rộng thanh bên' : 'Thu gọn thanh bên'}
          side="right"
        >
          <motion.button
            type="button"
            aria-label={sidebarCollapsed ? 'Mở rộng thanh bên' : 'Thu gọn thanh bên'}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.92 }}
            onClick={toggleSidebar}
            className="absolute -right-3 top-4 z-30 flex h-6 w-6 items-center justify-center rounded-full border border-border bg-card text-muted-foreground shadow-sm transition-colors hover:border-primary/50 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <motion.span
              animate={{ rotate: sidebarCollapsed ? 180 : 0 }}
              transition={{ type: 'spring', stiffness: 420, damping: 30 }}
              className="flex items-center justify-center"
            >
              <ChevronsLeft className="h-3.5 w-3.5" />
            </motion.span>
          </motion.button>
        </AppTooltip>

        <div className="overflow-hidden">
          <div
            className={cn(
              'flex h-14 items-center border-b border-rail-border px-3',
              sidebarCollapsed ? 'justify-center' : 'justify-start'
            )}
          >
            <AppTooltip content="ProjectHub — Tổng quan" side="right" disabled={!sidebarCollapsed}>
              <button
                type="button"
                onClick={() => setActivePage('dashboard')}
                className="flex items-center gap-2.5 overflow-hidden text-left focus-visible:outline-none"
              >
                <motion.div
                  whileHover={{ rotate: -6, scale: 1.08 }}
                  whileTap={{ scale: 0.94 }}
                  transition={{ type: 'spring', stiffness: 450, damping: 20 }}
                >
                  <ProjectHubLogo className="h-8 w-8" />
                </motion.div>
                {!sidebarCollapsed ? (
                  <div className="min-w-0">
                    <div className="truncate text-sm font-bold tracking-tight text-rail-foreground">
                      ProjectHub
                    </div>
                    <div className="truncate text-[10px] text-rail-muted">
                      Quản lý dự án cá nhân
                    </div>
                  </div>
                ) : null}
              </button>
            </AppTooltip>
          </div>

          <LayoutGroup id="main-sidebar-nav">
            <nav className="space-y-1 p-2.5">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = activePage === item.id;
                const countBadge =
                  item.id === 'dashboard' && summary
                    ? `${summary.activeCount}/${summary.wipLimit}`
                    : item.id === 'projects' && summary
                      ? String(summary.total)
                      : null;

                return (
                  <AppTooltip
                    key={item.id}
                    content={countBadge ? `${item.label} (${countBadge})` : item.label}
                    side="right"
                    disabled={!sidebarCollapsed}
                  >
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.97 }}
                      aria-current={active ? 'page' : undefined}
                      onClick={() => setActivePage(item.id)}
                      className={cn(
                        'relative flex w-full items-center rounded-xl text-sm font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary',
                        sidebarCollapsed ? 'h-10 justify-center px-0' : 'h-10 justify-between px-3',
                        active
                          ? 'text-primary-foreground'
                          : 'text-rail-muted hover:bg-foreground/10 hover:text-rail-foreground'
                      )}
                    >
                      {active ? (
                        <motion.span
                          layoutId="sidebar-active-pill"
                          transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                          className="absolute inset-0 rounded-xl bg-primary shadow-sm"
                        />
                      ) : null}

                      <span className="relative z-10 flex min-w-0 items-center gap-2.5">
                        <Icon className="h-[18px] w-[18px] shrink-0" />
                        {!sidebarCollapsed ? (
                          <span className="whitespace-nowrap">{item.label}</span>
                        ) : null}
                      </span>

                      {!sidebarCollapsed && countBadge ? (
                        <span
                          className={cn(
                            'relative z-10 rounded-full px-2 py-0.5 text-[11px] font-semibold tabular-nums',
                            active
                              ? 'bg-primary-foreground/20 text-primary-foreground'
                              : 'bg-foreground/10 text-rail-foreground'
                          )}
                        >
                          {countBadge}
                        </span>
                      ) : null}
                    </motion.button>
                  </AppTooltip>
                );
              })}
            </nav>
          </LayoutGroup>
        </div>

        <div className="space-y-1 overflow-hidden border-t border-rail-border p-2.5">
          <AppTooltip content="Nhập danh sách dự án từ Excel" side="right" disabled={!sidebarCollapsed}>
            <button
              type="button"
              aria-label="Nhập từ Excel"
              onClick={() => setImportDialogOpen(true)}
              className={cn(
                'flex h-9 w-full items-center rounded-xl text-xs font-medium text-rail-muted transition-colors hover:bg-foreground/10 hover:text-rail-foreground',
                sidebarCollapsed ? 'justify-center px-0' : 'gap-2.5 px-3'
              )}
            >
              <FileSpreadsheet className="h-4 w-4 shrink-0 text-teal" />
              {!sidebarCollapsed ? <span className="whitespace-nowrap">Nhập từ Excel</span> : null}
            </button>
          </AppTooltip>

          <AppTooltip
            content={isDark ? 'Chuyển sang giao diện Sáng' : 'Chuyển sang giao diện Tối'}
            side="right"
            disabled={!sidebarCollapsed}
          >
            <button
              type="button"
              aria-label="Đổi giao diện sáng tối"
              onClick={() => void handleToggleTheme()}
              className={cn(
                'flex h-9 w-full items-center rounded-xl text-xs font-medium text-rail-muted transition-colors hover:bg-foreground/10 hover:text-rail-foreground',
                sidebarCollapsed ? 'justify-center px-0' : 'gap-2.5 px-3'
              )}
            >
              <motion.span
                key={isDark ? 'sun' : 'moon'}
                initial={{ rotate: -45, opacity: 0 }}
                animate={{ rotate: 0, opacity: 1 }}
                transition={{ duration: 0.2 }}
                className="shrink-0"
              >
                {isDark ? (
                  <Sun className="h-4 w-4 text-warning" />
                ) : (
                  <Moon className="h-4 w-4 text-warning" />
                )}
              </motion.span>
              {!sidebarCollapsed ? (
                <span className="whitespace-nowrap">
                  {isDark ? 'Giao diện Sáng' : 'Giao diện Tối'}
                </span>
              ) : null}
            </button>
          </AppTooltip>
        </div>
      </motion.aside>

      {/* Main Workspace */}
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden bg-background">
        <div className="flex h-14 shrink-0 items-center justify-between gap-4 border-b border-border bg-card px-5 sm:px-6">
          <div className="relative flex min-w-0 max-w-xl flex-1 items-center">
            <Search className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-muted-foreground" />
            <input
              type="text"
              value={filter.search ?? ''}
              onChange={(e) => {
                setFilter({ search: e.target.value || undefined });
                if (activePage !== 'projects' && e.target.value.trim()) {
                  setActivePage('projects');
                }
              }}
              placeholder="Tìm dự án theo tên, mã số, công nghệ hoặc bước tiếp theo..."
              aria-label="Tìm nhanh dự án"
              className="h-8 w-full rounded-lg border border-input bg-background pl-9 pr-8 text-xs text-foreground placeholder:text-muted-foreground transition-colors hover:border-muted-foreground/40 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
            {filter.search ? (
              <AppTooltip content="Xóa từ khóa tìm kiếm" side="bottom">
                <button
                  type="button"
                  aria-label="Xóa từ khóa tìm kiếm"
                  onClick={() => setFilter({ search: undefined })}
                  className="absolute right-2 flex h-5 w-5 items-center justify-center rounded text-muted-foreground hover:bg-accent hover:text-foreground"
                >
                  <X className="h-3 w-3" />
                </button>
              </AppTooltip>
            ) : null}
          </div>

          <div className="flex shrink-0 items-center gap-2">
            {summary?.wipExceeded ? (
              <button
                type="button"
                onClick={() => setActivePage('dashboard')}
                className="hidden items-center gap-1.5 rounded-lg bg-destructive px-2.5 py-1.5 text-xs font-semibold tabular-nums text-destructive-foreground shadow-sm transition-opacity hover:opacity-90 lg:inline-flex"
              >
                <AlertCircle className="h-3.5 w-3.5" />
                <span>
                  Vượt giới hạn ({summary.activeCount}/{summary.wipLimit})
                </span>
              </button>
            ) : null}

            <Button
              type="button"
              variant="outline"
              size="sm"
              className="h-8 rounded-lg px-3 text-xs"
              onClick={() => setImportDialogOpen(true)}
            >
              <FileSpreadsheet className="h-3.5 w-3.5 text-muted-foreground" />
              <span className="hidden sm:inline">Nhập Excel</span>
            </Button>

            <AppTooltip content="Tạo dự án mới (Ctrl+N)" side="bottom">
              <Button
                type="button"
                size="sm"
                className="h-8 rounded-lg px-3.5 text-xs font-semibold"
                onClick={() => setCreateDialogOpen(true)}
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Dự án mới</span>
              </Button>
            </AppTooltip>
          </div>
        </div>

        <div className="flex min-h-0 flex-1 flex-col overflow-hidden">{children}</div>
      </div>
    </div>
  );
}
