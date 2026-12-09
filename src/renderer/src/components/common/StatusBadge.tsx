import type { CategoryDto } from '@shared/types/project';

interface StatusBadgeProps {
  category?: CategoryDto;
  fallback?: string;
}

export function StatusBadge({ category, fallback = '—' }: StatusBadgeProps): JSX.Element {
  if (!category) {
    return <span className="text-xs text-muted-foreground">{fallback}</span>;
  }

  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-2.5 py-0.5 text-[11px] font-semibold text-foreground shadow-sm">
      <span
        className="h-2 w-2 shrink-0 rounded-full"
        style={{ backgroundColor: category.color }}
        aria-hidden="true"
      />
      <span className="truncate">{category.name}</span>
    </span>
  );
}
