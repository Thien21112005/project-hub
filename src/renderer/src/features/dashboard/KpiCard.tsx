import type { ReactNode } from 'react';
import { cn } from '@renderer/lib/utils';

interface KpiCardProps {
  label: string;
  value: string | number;
  subtext?: string;
  tone?: 'default' | 'danger' | 'warning' | 'success';
  icon?: ReactNode;
}

export function KpiCard({
  label,
  value,
  subtext,
  tone = 'default',
  icon
}: KpiCardProps): JSX.Element {
  return (
    <div
      className={cn(
        'rounded-lg border bg-card p-4',
        tone === 'danger' && 'border-destructive/50 bg-destructive/5',
        tone === 'warning' && 'border-warning/50 bg-warning/5'
      )}
    >
      <div className="flex items-center justify-between text-xs font-medium text-muted-foreground">
        <span>{label}</span>
        {icon}
      </div>
      <div
        className={cn(
          'mt-2 font-mono text-2xl font-semibold tabular-nums tracking-tight',
          tone === 'danger' && 'text-destructive',
          tone === 'warning' && 'text-warning',
          tone === 'success' && 'text-emerald-600 dark:text-emerald-400'
        )}
      >
        {value}
      </div>
      {subtext ? <p className="mt-1 text-xs text-muted-foreground">{subtext}</p> : null}
    </div>
  );
}

