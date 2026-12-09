export type ReminderKind = 'missing_next_step' | 'stale_project' | 'overdue_deadline';

export interface ReminderItem {
  projectId: number;
  projectCode: string;
  projectName: string;
  kind: ReminderKind;
  message: string;
  daysSinceUpdate?: number;
  daysOverdue?: number;
}

export interface DashboardSummary {
  total: number;
  activeCount: number;
  completedCount: number;
  overdueCount: number;
  avgActiveProgress: number;
  attentionCount: number;
  wipLimit: number;
  wipExceeded: boolean;
  reminders: ReminderItem[];
}
