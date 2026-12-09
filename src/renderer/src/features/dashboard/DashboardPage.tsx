import { motion } from 'framer-motion';
import {
  AlertOctagon,
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Clock,
  CornerDownRight,
  FileSpreadsheet,
  FolderKanban,
  Layers,
  Plus
} from 'lucide-react';
import { AnimatedNumber } from '@renderer/components/common/AnimatedNumber';
import { EmptyState } from '@renderer/components/common/EmptyState';
import { QuickOpenMenu } from '@renderer/components/common/QuickOpenMenu';
import { StatusBadge } from '@renderer/components/common/StatusBadge';
import { PageHeader } from '@renderer/components/layout/PageHeader';
import { Button } from '@renderer/components/ui/button';
import { ReminderPanel } from '@renderer/features/dashboard/ReminderPanel';
import { cn, formatRelativeDate } from '@renderer/lib/utils';
import { useProjectStore } from '@renderer/stores/use-project-store';
import { useUiStore } from '@renderer/stores/use-ui-store';

const CARD_SPRING = { type: 'spring' as const, stiffness: 420, damping: 28 };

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
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            role="alert"
            className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-destructive/35 bg-destructive/10 px-4 py-3 text-xs text-destructive"
          >
            <div className="flex items-center gap-2.5">
              <AlertOctagon className="h-4 w-4 shrink-0" />
              <span>
                Bạn đang làm song song <strong>{summary.activeCount}</strong> dự án — vượt mức
                khuyến nghị <strong>{summary.wipLimit}</strong> dự án cùng lúc. Nên tạm dừng hoặc
                hoàn tất bớt để giữ tập trung.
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
          </motion.div>
        ) : null}

        {/* Bold Hero Terracotta Card + 4 Crisp High-Contrast Stat Cards */}
        <section aria-label="Chỉ số tổng quan" className="grid grid-cols-1 gap-3.5 lg:grid-cols-12">
          <motion.button
            type="button"
            whileHover={{ y: -2 }}
            whileTap={{ scale: 0.985 }}
            transition={CARD_SPRING}
            onClick={() => jumpToProjects(activeStatusId)}
            className="flex flex-col justify-between rounded-xl bg-primary p-4 text-left text-primary-foreground shadow-sm transition-shadow hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 lg:col-span-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold tracking-tight text-primary-foreground/90">
                Đang làm song song
              </span>
              <span className="rounded-full bg-black/15 px-2.5 py-0.5 text-[11px] font-semibold tabular-nums text-primary-foreground">
                Tiến độ TB <AnimatedNumber value={summary?.avgActiveProgress ?? 0} suffix="%" />
              </span>
            </div>

            <div className="mt-3 flex items-baseline gap-2">
              <AnimatedNumber
                value={wipCount}
                className="text-3xl font-bold tabular-nums tracking-tight text-primary-foreground"
              />
              <span className="text-sm font-medium text-primary-foreground/80">
                / {wipLimit} dự án
              </span>
            </div>

            <div className="mt-3 flex gap-1.5" aria-hidden="true">
              {Array.from({ length: wipSlots }).map((_, idx) => {
                const filled = idx < wipCount;
                const overflow = idx >= wipLimit;
                return (
                  <motion.span
                    key={idx}
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: 1 }}
                    transition={{ delay: idx * 0.05, duration: 0.25 }}
                    className={cn(
                      'h-1.5 flex-1 origin-left rounded-full transition-colors',
                      filled
                        ? overflow
                          ? 'bg-amber-200'
                          : 'bg-primary-foreground'
                        : 'bg-primary-foreground/25'
                    )}
                  />
                );
              })}
            </div>
          </motion.button>

          <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-4 lg:col-span-8">
            <motion.button
              type="button"
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.985 }}
              transition={CARD_SPRING}
              onClick={() => jumpToProjects(undefined)}
              className="flex flex-col justify-between rounded-xl border border-border bg-card p-4 text-left shadow-sm transition-all hover:border-foreground/30 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-muted-foreground">Tổng dự án</span>
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-foreground text-background">
                  <Layers className="h-3.5 w-3.5" />
                </span>
              </div>
              <AnimatedNumber
                value={summary?.total ?? 0}
                className="mt-4 text-2xl font-bold tabular-nums text-foreground"
              />
            </motion.button>

            <motion.button
              type="button"
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.985 }}
              transition={CARD_SPRING}
              onClick={() => jumpToProjects(completedStatusId)}
              className="flex flex-col justify-between rounded-xl border border-border bg-card p-4 text-left shadow-sm transition-all hover:border-teal hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-muted-foreground">Hoàn thành</span>
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-teal text-teal-foreground">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                </span>
              </div>
              <AnimatedNumber
                value={summary?.completedCount ?? 0}
                className="mt-4 text-2xl font-bold tabular-nums text-foreground"
              />
            </motion.button>

            <motion.button
              type="button"
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.985 }}
              transition={CARD_SPRING}
              onClick={() => jumpToProjects(activeStatusId)}
              className="flex flex-col justify-between rounded-xl border border-border bg-card p-4 text-left shadow-sm transition-all hover:border-warning hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-muted-foreground">Cần chú ý</span>
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-warning text-warning-foreground">
                  <Clock className="h-3.5 w-3.5" />
                </span>
              </div>
              <AnimatedNumber
                value={summary?.attentionCount ?? 0}
                className="mt-4 text-2xl font-bold tabular-nums text-foreground"
              />
            </motion.button>

            <motion.button
              type="button"
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.985 }}
              transition={CARD_SPRING}
              onClick={() => jumpToProjects(undefined)}
              className="flex flex-col justify-between rounded-xl border border-border bg-card p-4 text-left shadow-sm transition-all hover:border-destructive hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-muted-foreground">Trễ hạn</span>
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-destructive text-destructive-foreground">
                  <AlertTriangle className="h-3.5 w-3.5" />
                </span>
              </div>
              <AnimatedNumber
                value={summary?.overdueCount ?? 0}
                className="mt-4 text-2xl font-bold tabular-nums text-foreground"
              />
            </motion.button>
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
                    <Button
                      size="sm"
                      className="rounded-full"
                      onClick={() => setCreateDialogOpen(true)}
                    >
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
                {activeProjects.map((project, idx) => (
                  <motion.div
                    key={project.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: Math.min(idx * 0.04, 0.24), duration: 0.2 }}
                    whileHover={{ y: -2 }}
                    onClick={() => setSelectedProjectId(project.id)}
                    className="group flex cursor-pointer flex-col gap-3 rounded-xl border border-border bg-card p-4 transition-colors hover:border-primary/40 hover:shadow-sm sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0 flex-1 space-y-2.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded bg-secondary px-1.5 py-0.5 text-[11px] font-semibold tabular-nums text-muted-foreground">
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
                        <span className="text-[11px] tabular-nums text-muted-foreground">
                          {formatRelativeDate(project.updatedAt)}
                        </span>
                      </div>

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

                      <div className="flex items-center gap-2.5">
                        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${project.progress}%` }}
                            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                            className="h-full rounded-full bg-teal"
                          />
                        </div>
                        <span className="text-[11px] font-semibold tabular-nums text-teal">
                          {project.progress}%
                        </span>
                      </div>
                    </div>

                    <div className="shrink-0">
                      <QuickOpenMenu project={project} />
                    </div>
                  </motion.div>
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
