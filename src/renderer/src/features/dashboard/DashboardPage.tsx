import {
  AlertOctagon,
  ArrowRight,
  CornerDownRight,
  FileSpreadsheet,
  FolderKanban,
  Plus
} from 'lucide-react';
import { EmptyState } from '@renderer/components/common/EmptyState';
import { QuickOpenMenu } from '@renderer/components/common/QuickOpenMenu';
import { StatusBadge } from '@renderer/components/common/StatusBadge';
import { PageHeader } from '@renderer/components/layout/PageHeader';
import { Button } from '@renderer/components/ui/button';
import { ReminderPanel } from '@renderer/features/dashboard/ReminderPanel';
import { cn, formatRelativeDate } from '@renderer/lib/utils';
import { useProjectStore } from '@renderer/stores/use-project-store';
import { useUiStore } from '@renderer/stores/use-ui-store';

export function DashboardPage(): JSX.Element {
  const projects = useProjectStore((s) => s.projects);
  const categories = useProjectStore((s) => s.categories);
  const summary = useProjectStore((s) => s.summary);
  const setFilter = useProjectStore((s) => s.setFilter);
  const setCreateDialogOpen = useUiStore((s) => s.setCreateDialogOpen);
  const setImportDialogOpen = useUiStore((s) => s.setImportDialogOpen);
  const setSelectedProjectId = useUiStore((s) => s.setSelectedProjectId);
  const setActivePage = useUiStore((s) => s.setActivePage);

  const catById = new Map(categories.map((c) => [c.id, c]));
  const activeStatusId = categories.find((c) => c.group === 'status' && c.name === 'Đang làm')?.id;
  const completedStatusId = categories.find(
    (c) => c.group === 'status' && c.name === 'Hoàn thành'
  )?.id;
  const activeProjects = projects.filter((p) => !p.archived && p.statusId === activeStatusId);

  const jumpToProjects = (statusId?: number): void => {
    setFilter({ statusId, search: undefined, includeArchived: false });
    setActivePage('projects');
  };

  const metrics = [
    {
      label: 'Tổng dự án',
      value: summary?.total ?? 0,
      tone: 'default' as const,
      onClick: () => jumpToProjects(undefined)
    },
    {
      label: 'Đang làm (WIP)',
      value: `${summary?.activeCount ?? 0} / ${summary?.wipLimit ?? 3}`,
      tone: summary?.wipExceeded ? ('danger' as const) : ('default' as const),
      onClick: () => jumpToProjects(activeStatusId)
    },
    {
      label: 'Hoàn thành',
      value: summary?.completedCount ?? 0,
      tone: 'success' as const,
      onClick: () => jumpToProjects(completedStatusId)
    },
    {
      label: 'Trễ hạn',
      value: summary?.overdueCount ?? 0,
      tone: (summary?.overdueCount ?? 0) > 0 ? ('danger' as const) : ('default' as const),
      onClick: () => jumpToProjects(undefined)
    },
    {
      label: 'Tiến độ TB',
      value: `${summary?.avgActiveProgress ?? 0}%`,
      tone: 'default' as const,
      onClick: () => jumpToProjects(activeStatusId)
    },
    {
      label: 'Cần chú ý',
      value: summary?.attentionCount ?? 0,
      tone: (summary?.attentionCount ?? 0) > 0 ? ('warning' as const) : ('default' as const),
      onClick: () => jumpToProjects(activeStatusId)
    }
  ];

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <PageHeader
        title="Dashboard"
        description="Theo dõi giới hạn WIP, cảnh báo và bước tiếp theo của các dự án đang làm."
        actions={
          <>
            <Button variant="outline" size="sm" className="h-8 text-xs" onClick={() => setImportDialogOpen(true)}>
              <FileSpreadsheet className="h-3.5 w-3.5" />
              <span>Import Excel</span>
            </Button>
            <Button size="sm" className="h-8 text-xs" onClick={() => setCreateDialogOpen(true)}>
              <Plus className="h-3.5 w-3.5" />
              <span>Dự án mới</span>
            </Button>
          </>
        }
      />

      <main className="flex-1 space-y-5 overflow-y-auto p-6">
        {summary?.wipExceeded ? (
          <div
            role="alert"
            className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-destructive/40 bg-destructive/10 px-4 py-2.5 text-xs text-destructive"
          >
            <div className="flex items-center gap-2">
              <AlertOctagon className="h-4 w-4 shrink-0" />
              <span>
                Đang làm <strong>{summary.activeCount}</strong> dự án, vượt ngưỡng WIP{' '}
                <strong>{summary.wipLimit}</strong>. Nên tạm dừng hoặc khép bớt để giữ tập trung.
              </span>
            </div>
            <Button
              size="sm"
              variant="outline"
              className="h-7 border-destructive/40 text-xs text-destructive hover:bg-destructive/10"
              onClick={() => jumpToProjects(activeStatusId)}
            >
              Rà dự án đang làm
            </Button>
          </div>
        ) : null}

        {/* Unified hairline metrics strip (Operate mode — no generic 6-card grid) */}
        <section
          aria-label="Chỉ số tổng quan"
          className="grid grid-cols-2 divide-y divide-border overflow-hidden rounded-lg border border-border bg-card sm:grid-cols-3 sm:divide-x sm:divide-y-0 lg:grid-cols-6"
        >
          {metrics.map((m) => (
            <button
              key={m.label}
              type="button"
              onClick={m.onClick}
              className="flex flex-col items-start px-4 py-3 text-left transition-colors hover:bg-accent/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
            >
              <span className="text-[11px] font-medium text-muted-foreground">{m.label}</span>
              <span
                className={cn(
                  'mt-1 font-mono text-xl font-semibold tabular-nums tracking-tight text-foreground',
                  m.tone === 'danger' && 'text-destructive',
                  m.tone === 'warning' && 'text-warning',
                  m.tone === 'success' && 'text-emerald-600 dark:text-emerald-400'
                )}
              >
                {m.value}
              </span>
            </button>
          ))}
        </section>

        <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
          <section className="space-y-2.5 xl:col-span-2">
            <div className="flex items-center justify-between">
              <h2 className="text-[13px] font-semibold tracking-tight text-foreground">
                Đang làm lúc này ({activeProjects.length})
              </h2>
              <button
                type="button"
                onClick={() => jumpToProjects(undefined)}
                className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
              >
                <span>Tất cả dự án</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>

            {activeProjects.length === 0 ? (
              <EmptyState
                icon={<FolderKanban className="h-5 w-5" />}
                title="Chưa có dự án nào đang làm"
                description="Tạo dự án mới hoặc import từ file Excel quan_ly_du_an.xlsx để theo dõi bước tiếp theo."
                action={
                  <>
                    <Button size="sm" onClick={() => setCreateDialogOpen(true)}>
                      <Plus className="h-3.5 w-3.5" />
                      <span>Tạo dự án mới</span>
                    </Button>
                    <Button size="sm" variant="outline" onClick={() => setImportDialogOpen(true)}>
                      <FileSpreadsheet className="h-3.5 w-3.5" />
                      <span>Import Excel</span>
                    </Button>
                  </>
                }
              />
            ) : (
              <div className="divide-y divide-border rounded-lg border border-border bg-card">
                {activeProjects.map((project) => (
                  <div
                    key={project.id}
                    onClick={() => setSelectedProjectId(project.id)}
                    className="group flex cursor-pointer flex-col gap-3 px-4 py-3.5 transition-colors hover:bg-accent/40 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0 flex-1 space-y-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-[11px] text-muted-foreground">
                          {project.code}
                        </span>
                        <span className="truncate text-sm font-semibold text-foreground">
                          {project.name}
                        </span>
                        <StatusBadge
                          category={
                            project.priorityId ? catById.get(project.priorityId) : undefined
                          }
                        />
                        <span className="font-mono text-[11px] tabular-nums text-muted-foreground">
                          {project.progress}% · {formatRelativeDate(project.updatedAt)}
                        </span>
                      </div>

                      <div className="flex items-start gap-2 rounded-md bg-muted/60 px-2.5 py-1.5 text-xs">
                        <CornerDownRight className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />
                        <span
                          className={cn(
                            'line-clamp-1',
                            project.nextStep
                              ? 'font-medium text-foreground'
                              : 'italic text-warning'
                          )}
                          title={project.nextStep ?? undefined}
                        >
                          {project.nextStep || 'Chưa đặt bước tiếp theo — bấm để cập nhật'}
                        </span>
                      </div>
                    </div>

                    <div className="shrink-0">
                      <QuickOpenMenu project={project} />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="space-y-2.5">
            <h2 className="text-[13px] font-semibold tracking-tight text-foreground">
              Nhắc nhở ({summary?.reminders.length ?? 0})
            </h2>
            <ReminderPanel
              reminders={summary?.reminders ?? []}
              onSelectProject={(id) => setSelectedProjectId(id)}
            />
          </section>
        </div>
      </main>
    </div>
  );
}
