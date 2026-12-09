import { AlertTriangle, CheckCircle2, Clock, Compass } from 'lucide-react';
import type { ReminderItem } from '@shared/types/dashboard';

interface ReminderPanelProps {
  reminders: ReminderItem[];
  onSelectProject: (projectId: number) => void;
}

export function ReminderPanel({ reminders, onSelectProject }: ReminderPanelProps): JSX.Element {
  if (reminders.length === 0) {
    return (
      <div className="flex items-start gap-2.5 rounded-lg border border-border bg-card p-4 text-xs text-muted-foreground">
        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
        <div>
          <p className="font-medium text-foreground">Mọi thứ đang đúng nhịp</p>
          <p className="mt-0.5">
            Tất cả dự án đang làm đều có bước tiếp theo rõ ràng và chưa có mục nào trễ hạn.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="divide-y divide-border rounded-lg border border-border bg-card">
      {reminders.map((item, idx) => (
        <button
          key={`${item.projectId}-${item.kind}-${idx}`}
          type="button"
          onClick={() => onSelectProject(item.projectId)}
          className="flex w-full items-start justify-between gap-3 px-3.5 py-2.5 text-left transition-colors hover:bg-accent/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <div className="flex min-w-0 items-start gap-2.5">
            {item.kind === 'overdue_deadline' ? (
              <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-destructive" />
            ) : item.kind === 'missing_next_step' ? (
              <Compass className="mt-0.5 h-3.5 w-3.5 shrink-0 text-warning" />
            ) : (
              <Clock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-warning" />
            )}
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="font-mono text-[11px] text-muted-foreground">
                  {item.projectCode}
                </span>
                <span className="truncate text-xs font-medium text-foreground">
                  {item.projectName}
                </span>
              </div>
              <p className="mt-0.5 text-xs text-muted-foreground">{item.message}</p>
            </div>
          </div>
          <span className="shrink-0 pt-0.5 text-[11px] font-medium text-primary">Mở</span>
        </button>
      ))}
    </div>
  );
}
