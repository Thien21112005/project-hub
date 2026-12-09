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

  const wipCount = summary?.activeCount ?? 0;
  const wipLimit = summary?.wipLimit ?? 3;
  const wipSlots = Math.max(wipLimit, wipCount);

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <PageHeader
        title="Tổng quan"
        description="Nắm rõ các dự án đang thực hiện, bước tiếp theo và nhắc nhở quan trọng."
      />

      <main className="flex-1 space-y-5 overflow-y-auto px-6 pb-6 pt-2">
        {summary?.wipExceeded ? (
          <div
            role="alert"
            className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-destructive/35 bg-destructive/10 px-4 py-3 text-xs text-destructive"
          >
            <div className="flex items-center gap-2.5">
              <AlertOctagon className="h-4 w-4 shrink-0" />
              <span>
                Bạn đang làm song song <strong>{summary.activeCount}</strong> dự án — vượt mức khuyến nghị{' '}
                <strong>{summary.wipLimit}</strong> dự án cùng lúc. Nên tạm dừng hoặc hoàn tất bớt để giữ tập trung.
              </span>
            </div>
            <Button
              size="sm"
              variant="destructive"
              className="h-7 rounded-full px-3 text-xs"
              onClick={() => jumpToProjects(activeStatusId)}
            >
              Rà dự án đang làm
            </Button>
          </div>
        ) : null}

        {/* Signature Warm Studio Command Strip: Dark Espresso WIP Gauge + Multi-Hue Stat Pills */}
        <section
          aria-label="Chỉ số tổng quan"
          className="grid grid-cols-1 gap-3 lg:grid-cols-12"
        >
          {/* Left: Warm Terracotta Active Focus Block (adapts cleanly to Light & Dark) */}
          <button
            type="button"
            onClick={() => jumpToProjects(activeStatusId)}
            className="flex flex-col justify-between rounded-xl border border-primary/30 bg-primary/10 p-4 text-left text-foreground transition-colors hover:border-primary/50 hover:bg-primary/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary lg:col-span-4"
          >
            <div className="flex items-center justify-between">
              <span className="inline-flex rounded-full bg-primary/15 px-2.5 py-0.5 text-[11px] font-semibold text-primary">
                Đang làm song song
              </span>
              <span className="rounded-full bg-background/80 px-2 py-0.5 font-mono text-[11px] font-semibold text-primary">
                Tiến độ TB {summary?.avgActiveProgress ?? 0}%
              </span>
            </div>

            <div className="mt-3 flex items-baseline gap-2">
              <span className="font-mono text-3xl font-bold tabular-nums tracking-tight text-primary">
                {wipCount}
              </span>
              <span className="font-mono text-sm text-muted-foreground">/ {wipLimit} dự án</span>
            </div>

            {/* Segmented WIP meter blocks */}
            <div className="mt-3 flex gap-1.5" aria-hidden="true">
              {Array.from({ length: wipSlots }).map((_, idx) => {
                const filled = idx < wipCount;
                const overflow = idx >= wipLimit;
                return (
                  <span
                    key={idx}
                    className={cn(
                      'h-1.5 flex-1 rounded-full transition-colors',
                      filled
                        ? overflow
                          ? 'bg-destructive'
                          : 'bg-primary'
                        : 'bg-primary/20'
                    )}
                  />
                );
              })}
            </div>
          </button>

          {/* Right: 4 Color-Coded Tactile Stat Tiles */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:col-span-8">
            <button
              type="button"
              onClick={() => jumpToProjects(undefined)}
              className="flex flex-col justify-between rounded-xl border border-border bg-card p-4 text-left transition-colors hover:border-primary/40 hover:bg-accent/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <span className="inline-flex w-fit rounded-full bg-secondary px-2 py-0.5 text-[11px] font-medium text-foreground">
                Tổng dự án
              </span>
              <span className="mt-3 font-mono text-2xl font-bold tabular-nums text-foreground">
                {summary?.total ?? 0}
              </span>
            </button>

            <button
              type="button"
              onClick={() => jumpToProjects(completedStatusId)}
              className="flex flex-col justify-between rounded-xl border border-teal/25 bg-teal/5 p-4 text-left transition-colors hover:border-teal/50 hover:bg-teal/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <span className="inline-flex w-fit rounded-full bg-teal/15 px-2 py-0.5 text-[11px] font-medium text-teal">
                Hoàn thành
              </span>
              <span className="mt-3 font-mono text-2xl font-bold tabular-nums text-teal">
                {summary?.completedCount ?? 0}
              </span>
            </button>

            <button
              type="button"
              onClick={() => jumpToProjects(activeStatusId)}
              className="flex flex-col justify-between rounded-xl border border-warning/25 bg-warning/5 p-4 text-left transition-colors hover:border-warning/50 hover:bg-warning/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <span className="inline-flex w-fit rounded-full bg-warning/15 px-2 py-0.5 text-[11px] font-medium text-warning">
                Cần chú ý
              </span>
              <span className="mt-3 font-mono text-2xl font-bold tabular-nums text-warning">
                {summary?.attentionCount ?? 0}
              </span>
            </button>

            <button
              type="button"
              onClick={() => jumpToProjects(undefined)}
              className="flex flex-col justify-between rounded-xl border border-destructive/25 bg-destructive/5 p-4 text-left transition-colors hover:border-destructive/50 hover:bg-destructive/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <span className="inline-flex w-fit rounded-full bg-destructive/15 px-2 py-0.5 text-[11px] font-medium text-destructive">
                Trễ hạn
              </span>
              <span className="mt-3 font-mono text-2xl font-bold tabular-nums text-destructive">
                {summary?.overdueCount ?? 0}
              </span>
            </button>
          </div>
        </section>

        <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
          <section className="space-y-3 xl:col-span-2">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold tracking-tight text-foreground">
                Đang làm lúc này ({activeProjects.length})
              </h2>
              <button
                type="button"
                onClick={() => jumpToProjects(undefined)}
                className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium text-primary transition-colors hover:bg-primary/10"
              >
                <span>Xem tất cả</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>

            {activeProjects.length === 0 ? (
              <EmptyState
                icon={<FolderKanban className="h-5 w-5 text-primary" />}
                title="Chưa có dự án nào đang làm"
                description="Tạo dự án đầu tiên hoặc nhập danh sách có sẵn từ file Excel để bắt đầu theo dõi."
                action={
                  <>
                    <Button size="sm" className="rounded-full" onClick={() => setCreateDialogOpen(true)}>
                      <Plus className="h-3.5 w-3.5" />
                      <span>Tạo dự án mới</span>
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      className="rounded-full"
                      onClick={() => setImportDialogOpen(true)}
                    >
                      <FileSpreadsheet className="h-3.5 w-3.5 text-teal" />
                      <span>Nhập từ Excel</span>
                    </Button>
                  </>
                }
              />
            ) : (
              <div className="space-y-2.5">
                {activeProjects.map((project) => (
                  <div
                    key={project.id}
                    onClick={() => setSelectedProjectId(project.id)}
                    className="group flex cursor-pointer flex-col gap-3 rounded-xl border border-border bg-card p-4 transition-all hover:border-primary/40 hover:shadow-sm sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0 flex-1 space-y-2.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded bg-secondary px-1.5 py-0.5 font-mono text-[11px] font-medium text-muted-foreground">
                          {project.code}
                        </span>
                        <span className="truncate text-sm font-semibold text-foreground group-hover:text-primary">
                          {project.name}
                        </span>
                        <StatusBadge
                          category={
                            project.priorityId ? catById.get(project.priorityId) : undefined
                          }
                        />
                        <span className="font-mono text-[11px] tabular-nums text-muted-foreground">
                          {formatRelativeDate(project.updatedAt)}
                        </span>
                      </div>

                      {/* Warm Marigold Next Step focus chip */}
                      <div className="flex items-start gap-2 rounded-lg border border-warning/25 bg-warning/10 px-3 py-1.5 text-xs">
                        <CornerDownRight className="mt-0.5 h-3.5 w-3.5 shrink-0 text-warning" />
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

                      {/* Emerald Teal progress bar */}
                      <div className="flex items-center gap-2.5">
                        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
                          <div
                            className="h-full rounded-full bg-teal transition-[width]"
                            style={{ width: `${project.progress}%` }}
                          />
                        </div>
                        <span className="font-mono text-[11px] font-medium tabular-nums text-teal">
                          {project.progress}%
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
