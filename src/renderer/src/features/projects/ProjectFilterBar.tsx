import { motion } from 'framer-motion';
import { Archive, LayoutGrid, List, RotateCcw } from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@renderer/components/ui/select';
import { cn } from '@renderer/lib/utils';
import { useProjectStore } from '@renderer/stores/use-project-store';
import { useUiStore } from '@renderer/stores/use-ui-store';

const ALL = '__all__';

export function ProjectFilterBar(): JSX.Element {
  const categories = useProjectStore((s) => s.categories);
  const filter = useProjectStore((s) => s.filter);
  const setFilter = useProjectStore((s) => s.setFilter);
  const resetFilter = useProjectStore((s) => s.resetFilter);

  const viewMode = useUiStore((s) => s.viewMode);
  const setViewMode = useUiStore((s) => s.setViewMode);

  const statuses = categories.filter((c) => c.group === 'status');
  const types = categories.filter((c) => c.group === 'type');
  const priorities = categories.filter((c) => c.group === 'priority');

  const hasActiveFilter = Boolean(
    filter.search ||
      filter.statusId ||
      filter.typeId ||
      filter.priorityId ||
      filter.includeArchived
  );

  return (
    <div className="bg-background">
      {/* Row 1: Architectural Status Tab Rail with Sliding Underline */}
      <div
        role="tablist"
        aria-label="Lọc nhanh theo trạng thái"
        className="flex items-center gap-1 overflow-x-auto border-b border-border px-6"
      >
        <button
          type="button"
          role="tab"
          aria-selected={!filter.statusId}
          onClick={() => setFilter({ statusId: undefined })}
          className={cn(
            'relative flex h-10 shrink-0 items-center gap-2 px-3 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring',
            !filter.statusId
              ? 'font-semibold text-foreground'
              : 'text-muted-foreground hover:text-foreground'
          )}
        >
          <span>Tất cả</span>
          {!filter.statusId ? (
            <motion.span
              layoutId="status-tab-underline"
              transition={{ type: 'spring', stiffness: 480, damping: 36 }}
              className="absolute inset-x-1.5 bottom-0 h-[2.5px] rounded-full bg-primary"
            />
          ) : null}
        </button>

        {statuses.map((s) => {
          const active = filter.statusId === s.id;
          return (
            <button
              key={s.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setFilter({ statusId: active ? undefined : s.id })}
              className={cn(
                'relative flex h-10 shrink-0 items-center gap-2 px-3 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring',
                active
                  ? 'font-semibold text-foreground'
                  : 'text-muted-foreground hover:text-foreground'
              )}
            >
              <span
                className={cn(
                  'h-2 w-2 rounded-full transition-transform',
                  active ? 'scale-110' : 'opacity-75'
                )}
                style={{ backgroundColor: s.color }}
                aria-hidden="true"
              />
              <span className="whitespace-nowrap">{s.name}</span>
              {active ? (
                <motion.span
                  layoutId="status-tab-underline"
                  transition={{ type: 'spring', stiffness: 480, damping: 36 }}
                  className="absolute inset-x-1.5 bottom-0 h-[2.5px] rounded-full"
                  style={{ backgroundColor: s.color }}
                />
              ) : null}
            </button>
          );
        })}
      </div>

      {/* Row 2: Unified Secondary Filter & View Controls */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-border bg-card/50 px-6 py-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <div className="w-[156px]">
            <Select
              value={filter.typeId ? String(filter.typeId) : ALL}
              onValueChange={(v) => setFilter({ typeId: v === ALL ? undefined : Number(v) })}
            >
              <SelectTrigger aria-label="Lọc theo loại dự án">
                <SelectValue placeholder="Loại dự án" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={ALL}>Tất cả loại</SelectItem>
                {types.map((t) => (
                  <SelectItem key={t.id} value={String(t.id)}>
                    {t.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="w-[136px]">
            <Select
              value={filter.priorityId ? String(filter.priorityId) : ALL}
              onValueChange={(v) => setFilter({ priorityId: v === ALL ? undefined : Number(v) })}
            >
              <SelectTrigger aria-label="Lọc theo mức ưu tiên">
                <SelectValue placeholder="Ưu tiên" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={ALL}>Tất cả ưu tiên</SelectItem>
                {priorities.map((p) => (
                  <SelectItem key={p.id} value={String(p.id)}>
                    {p.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <button
            type="button"
            aria-pressed={Boolean(filter.includeArchived)}
            onClick={() => setFilter({ includeArchived: !filter.includeArchived })}
            className={cn(
              'inline-flex h-8 items-center gap-1.5 rounded-md border px-2.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
              filter.includeArchived
                ? 'border-foreground/30 bg-foreground text-background'
                : 'border-input bg-background text-muted-foreground hover:bg-accent/50 hover:text-foreground'
            )}
          >
            <Archive className="h-3.5 w-3.5" />
            <span>Đã lưu trữ</span>
          </button>

          {hasActiveFilter ? (
            <button
              type="button"
              onClick={resetFilter}
              className="inline-flex h-8 items-center gap-1.5 rounded-md px-2.5 text-xs font-medium text-primary transition-colors hover:bg-primary/10"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Đặt lại</span>
            </button>
          ) : null}
        </div>

        {/* Crisp Segmented View Switcher matching rounded-md geometry */}
        <div className="inline-flex h-8 items-center rounded-md border border-input bg-background p-0.5">
          {(['table', 'card'] as const).map((mode) => {
            const active = viewMode === mode;
            return (
              <button
                key={mode}
                type="button"
                aria-label={mode === 'table' ? 'Chế độ xem bảng' : 'Chế độ xem thẻ'}
                onClick={() => setViewMode(mode)}
                className={cn(
                  'relative inline-flex h-full items-center gap-1.5 rounded-[5px] px-2.5 text-xs font-medium transition-colors',
                  active ? 'text-primary-foreground' : 'text-muted-foreground hover:text-foreground'
                )}
              >
                {active ? (
                  <motion.span
                    layoutId="view-mode-pill"
                    transition={{ type: 'spring', stiffness: 480, damping: 34 }}
                    className="absolute inset-0 rounded-[5px] bg-primary"
                  />
                ) : null}
                <span className="relative z-10 inline-flex items-center gap-1.5">
                  {mode === 'table' ? (
                    <List className="h-3.5 w-3.5" />
                  ) : (
                    <LayoutGrid className="h-3.5 w-3.5" />
                  )}
                  <span>{mode === 'table' ? 'Bảng' : 'Thẻ'}</span>
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
