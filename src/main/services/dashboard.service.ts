import type { CategoryRepository } from '@main/repositories/category.repo';
import type { ProjectRepository } from '@main/repositories/project.repo';
import type { SettingRepository } from '@main/repositories/setting.repo';
import type { DashboardSummary, ReminderItem } from '@shared/types/dashboard';

const MS_PER_DAY = 24 * 60 * 60 * 1000;

function toUtcDayStart(date: Date): number {
  return Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate());
}

function parseDateOnly(iso: string): number | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso);
  if (!match?.[1] || !match[2] || !match[3]) return null;
  return Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
}

export class DashboardService {
  constructor(
    private readonly projectRepo: ProjectRepository,
    private readonly categoryRepo: CategoryRepository,
    private readonly settingRepo: SettingRepository
  ) {}

  getSummary(now: Date = new Date()): DashboardSummary {
    const projects = this.projectRepo.list({ includeArchived: false });
    const { wipLimit, staleDays } = this.settingRepo.getAll();

    const activeStatusId = this.categoryRepo.findByGroupAndName('status', 'Đang làm')?.id ?? null;
    const completedStatusId =
      this.categoryRepo.findByGroupAndName('status', 'Hoàn thành')?.id ?? null;
    const droppedStatusId = this.categoryRepo.findByGroupAndName('status', 'Đã bỏ')?.id ?? null;

    const activeProjects = projects.filter((p) => activeStatusId !== null && p.statusId === activeStatusId);
    const completedCount = projects.filter(
      (p) => completedStatusId !== null && p.statusId === completedStatusId
    ).length;

    const avgActiveProgress =
      activeProjects.length === 0
        ? 0
        : Math.round(
            activeProjects.reduce((sum, p) => sum + p.progress, 0) / activeProjects.length
          );

    const todayUtc = toUtcDayStart(now);
    const reminders: ReminderItem[] = [];
    const attentionProjectIds = new Set<number>();
    let overdueCount = 0;

    for (const project of projects) {
      const isCompleted = completedStatusId !== null && project.statusId === completedStatusId;
      const isDropped = droppedStatusId !== null && project.statusId === droppedStatusId;
      const isActive = activeStatusId !== null && project.statusId === activeStatusId;

      if (isActive) {
        if (!project.nextStep || project.nextStep.trim() === '') {
          reminders.push({
            projectId: project.id,
            projectCode: project.code,
            projectName: project.name,
            kind: 'missing_next_step',
            message: 'Dự án đang làm nhưng chưa có bước tiếp theo'
          });
          attentionProjectIds.add(project.id);
        }

        const updatedDate = new Date(project.updatedAt);
        const daysSinceUpdate = Math.floor((now.getTime() - updatedDate.getTime()) / MS_PER_DAY);
        if (daysSinceUpdate >= staleDays) {
          reminders.push({
            projectId: project.id,
            projectCode: project.code,
            projectName: project.name,
            kind: 'stale_project',
            message: `Chưa cập nhật ${daysSinceUpdate} ngày (ngưỡng ${staleDays} ngày)`,
            daysSinceUpdate
          });
          attentionProjectIds.add(project.id);
        }
      }

      if (!isCompleted && !isDropped && project.deadline) {
        const deadlineUtc = parseDateOnly(project.deadline);
        if (deadlineUtc !== null && deadlineUtc < todayUtc) {
          const daysOverdue = Math.floor((todayUtc - deadlineUtc) / MS_PER_DAY);
          overdueCount += 1;
          reminders.push({
            projectId: project.id,
            projectCode: project.code,
            projectName: project.name,
            kind: 'overdue_deadline',
            message: `Trễ hạn ${daysOverdue} ngày (deadline ${project.deadline})`,
            daysOverdue
          });
          attentionProjectIds.add(project.id);
        }
      }
    }

    return {
      total: projects.length,
      activeCount: activeProjects.length,
      completedCount,
      overdueCount,
      avgActiveProgress,
      attentionCount: attentionProjectIds.size,
      wipLimit,
      wipExceeded: activeProjects.length > wipLimit,
      reminders
    };
  }
}
