import { AlertTriangle, Clock, Compass } from 'lucide-react';
import type { ReminderItem } from '@shared/types/dashboard';

interface ReminderPanelProps {
  reminders: ReminderItem[];
  onSelectProject: (projectId: number) => void;
}

export function ReminderPanel({ reminders, onSelectProject }: ReminderPanelProps): JSX.Element {
  if (reminders.length === 0) {
    return (
      <div className="rounded-lg border border-border bg-card p-4 text-sm text-muted-foreground">
        Không có cảnh báo nào. Mọi dự án đang làm đều có bước tiếp theo và cập nhật đều đặn.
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
          className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left transition-colors hover:bg-accent/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <div className="flex min-w-0 items-center gap-3">
            {item.kind === 'overdue_deadline' ? (
              <AlertTriangle className="h-4 w-4 shrink-0 text-destructive" />
            ) : item.kind === 'missing_next_step' ? (
              <Compass className="h-4 w-4 shrink-0 text-warning" />
            ) : (
              <Clock className="h-4 w-4 shrink-0 text-warning" />
            )}
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs text-muted-foreground">{item.projectCode}</span>
                <span className="truncate text-sm font-medium text-foreground">
                  {item.projectName}
                </span>
              </div>
              <p className="truncate text-xs text-muted-foreground">{item.message}</p>
            </div>
          </div>
          <span className="shrink-0 text-xs font-medium text-primary">Xem</span>
        </button>
      ))}
    </div>
  );
}

