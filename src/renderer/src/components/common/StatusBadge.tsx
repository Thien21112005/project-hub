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
    <span
      className="inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-xs font-medium"
      style={{
        borderColor: `${category.color}40`,
        backgroundColor: `${category.color}18`,
        color: category.color
      }}
    >
      <span
        className="h-1.5 w-1.5 shrink-0 rounded-full"
        style={{ backgroundColor: category.color }}
        aria-hidden="true"
      />
      <span className="truncate">{category.name}</span>
    </span>
  );
}

