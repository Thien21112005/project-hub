import {
  AlertOctagon,
  ArrowRight,
  CheckCircle2,
  FileSpreadsheet,
  FolderKanban,
  Flame,
  Plus
} from 'lucide-react';
import { EmptyState } from '@renderer/components/common/EmptyState';
import { QuickOpenMenu } from '@renderer/components/common/QuickOpenMenu';
import { StatusBadge } from '@renderer/components/common/StatusBadge';
import { PageHeader } from '@renderer/components/layout/PageHeader';
import { Button } from '@renderer/components/ui/button';
import { KpiCard } from '@renderer/features/dashboard/KpiCard';
import { ReminderPanel } from '@renderer/features/dashboard/ReminderPanel';
import { formatRelativeDate } from '@renderer/lib/utils';
import { useProjectStore } from '@renderer/stores/use-project-store';
import { useUiStore } from '@renderer/stores/use-ui-store';

export function DashboardPage(): JSX.Element {
  const projects = useProjectStore((s) => s.projects);
  const categories = useProjectStore((s) => s.categories);
  const summary = useProjectStore((s) => s.summary);
  const setCreateDialogOpen = useUiStore((s) => s.setCreateDialogOpen);
  const setImportDialogOpen = useUiStore((s) => s.setImportDialogOpen);
  const setSelectedProjectId = useUiStore((s) => s.setSelectedProjectId);
  const setActivePage = useUiStore((s) => s.setActivePage);

  const catById = new Map(categories.map((c) => [c.id, c]));
  const activeStatusId = categories.find((c) => c.group === 'status' && c.name === 'Đang làm')?.id;
  const activeProjects = projects.filter((p) => !p.archived && p.statusId === activeStatusId);

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <PageHeader
        title="Dashboard"
        description="Tổng quan tiến độ, giới hạn WIP và bước tiếp theo của các dự án đang làm."
        actions={
          <>
            <Button variant="outline" size="sm" onClick={() => setImportDialogOpen(true)}>
              <FileSpreadsheet className="h-4 w-4" />
              <span>Import Excel</span>
            </Button>
            <Button size="sm" onClick={() => setCreateDialogOpen(true)}>
              <Plus className="h-4 w-4" />
              <span>Dự án mới</span>
            </Button>
          </>
        }
      />

      <main className="flex-1 space-y-6 overflow-y-auto p-6">
        {summary?.wipExceeded ? (
          <div
            role="alert"
            className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-destructive/50 bg-destructive/10 px-4 py-3 text-sm text-destructive"
          >
            <div className="flex items-center gap-2.5">
              <AlertOctagon className="h-4 w-4 shrink-0" />
              <span>
                Đang làm <strong>{summary.activeCount}</strong> dự án, vượt giới hạn{' '}
                <strong>{summary.wipLimit}</strong> dự án song song. Nên tạm dừng hoặc hoàn tất bớt.
              </span>
            </div>
            <Button
              size="sm"
              variant="outline"
              className="border-destructive/40 text-destructive hover:bg-destructive/10"
              onClick={() => setActivePage('projects')}
            >
              Rà danh sách
            </Button>
          </div>
        ) : null}

        <section aria-label="Chỉ số tổng quan" className="grid grid-cols-2 gap-4 lg:grid-cols-6">
          <KpiCard
            label="Tổng dự án"
            value={summary?.total ?? 0}
            icon={<FolderKanban className="h-4 w-4" />}
          />
          <KpiCard
            label="Đang làm"
            value={`${summary?.activeCount ?? 0}/${summary?.wipLimit ?? 3}`}
            tone={summary?.wipExceeded ? 'danger' : 'default'}
            icon={<Flame className="h-4 w-4" />}
          />
          <KpiCard
            label="Hoàn thành"
            value={summary?.completedCount ?? 0}
            tone="success"
            icon={<CheckCircle2 className="h-4 w-4" />}
          />
          <KpiCard
            label="Trễ hạn"
            value={summary?.overdueCount ?? 0}
            tone={(summary?.overdueCount ?? 0) > 0 ? 'danger' : 'default'}
          />
          <KpiCard label="Tiến độ TB" value={`${summary?.avgActiveProgress ?? 0}%`} />
          <KpiCard
            label="Cần chú ý"
            value={summary?.attentionCount ?? 0}
            tone={(summary?.attentionCount ?? 0) > 0 ? 'warning' : 'default'}
          />
        </section>

        <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
          <section className="space-y-3 xl:col-span-2">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold tracking-tight text-foreground">
                Đang làm lúc này ({activeProjects.length})
              </h2>
              <button
                type="button"
                onClick={() => setActivePage('projects')}
                className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
              >
                <span>Xem tất cả</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>

            {activeProjects.length === 0 ? (
              <EmptyState
                icon={<FolderKanban className="h-5 w-5" />}
                title="Chưa có dự án nào đang làm"
                description="Tạo dự án mới hoặc import từ file Excel quan_ly_du_an.xlsx để bắt đầu theo dõi bước tiếp theo."
                action={
                  <>
                    <Button size="sm" onClick={() => setCreateDialogOpen(true)}>
                      <Plus className="h-4 w-4" />
                      <span>Tạo dự án mới</span>
                    </Button>
                    <Button size="sm" variant="outline" onClick={() => setImportDialogOpen(true)}>
                      <FileSpreadsheet className="h-4 w-4" />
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
                    className="flex cursor-pointer flex-col gap-3 p-4 transition-colors hover:bg-accent/40 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0 flex-1 space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs text-muted-foreground">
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
                        <span className="font-mono text-xs tabular-nums text-muted-foreground">
                          {project.progress}% · {formatRelativeDate(project.updatedAt)}
                        </span>
                      </div>
                      <div className="border-l-2 border-primary pl-2.5 text-sm">
                        <span className="text-xs font-medium text-muted-foreground">
                          Bước tiếp theo:{' '}
                        </span>
                        <span
                          className={
                            project.nextStep
                              ? 'font-medium text-foreground'
                              : 'italic text-warning'
                          }
                          title={project.nextStep ?? undefined}
                        >
                          {project.nextStep || 'Chưa đặt bước tiếp theo'}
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

          <section className="space-y-3">
            <h2 className="text-sm font-semibold tracking-tight text-foreground">
              Nhắc nhở & Cảnh báo ({summary?.reminders.length ?? 0})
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

