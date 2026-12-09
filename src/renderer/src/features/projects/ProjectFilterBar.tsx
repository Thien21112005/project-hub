import { motion } from 'framer-motion';
import { LayoutGrid, List, RotateCcw } from 'lucide-react';
import { Button } from '@renderer/components/ui/button';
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
    <div className="space-y-2.5 border-b border-border bg-card/50 px-6 py-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div
          className="flex flex-wrap items-center gap-1.5"
          role="group"
          aria-label="Lọc nhanh trạng thái"
        >
          <motion.button
            type="button"
            whileTap={{ scale: 0.96 }}
            onClick={() => setFilter({ statusId: undefined })}
            className={cn(
              'h-7 rounded-full border px-3 text-xs font-medium transition-colors',
              !filter.statusId
                ? 'border-primary bg-primary text-primary-foreground shadow-sm'
                : 'border-border bg-background text-muted-foreground hover:border-muted-foreground/40 hover:text-foreground'
            )}
          >
            Tất cả
          </motion.button>
          {statuses.map((s) => {
            const active = filter.statusId === s.id;
            return (
              <motion.button
                key={s.id}
                type="button"
                whileTap={{ scale: 0.96 }}
                onClick={() => setFilter({ statusId: active ? undefined : s.id })}
                className={cn(
                  'inline-flex h-7 items-center gap-1.5 rounded-full border px-3 text-xs font-medium transition-colors',
                  active
                    ? 'border-transparent text-white shadow-sm'
                    : 'border-border bg-background text-muted-foreground hover:border-muted-foreground/40 hover:text-foreground'
                )}
                style={active ? { backgroundColor: s.color } : undefined}
              >
                <span
                  className="h-1.5 w-1.5 rounded-full"
                  style={{ backgroundColor: active ? '#FFFFFF' : s.color }}
                  aria-hidden="true"
                />
                <span>{s.name}</span>
              </motion.button>
            );
          })}
        </div>

        {/* Sliding View Switcher Pill */}
        <div className="inline-flex items-center rounded-full border border-border bg-background p-0.5">
          {(['table', 'card'] as const).map((mode) => {
            const active = viewMode === mode;
            return (
              <button
                key={mode}
                type="button"
                aria-label={mode === 'table' ? 'Chế độ xem bảng' : 'Chế độ xem thẻ'}
                onClick={() => setViewMode(mode)}
                className={cn(
                  'relative inline-flex h-6 items-center gap-1 rounded-full px-2.5 text-xs font-medium transition-colors',
                  active ? 'text-primary-foreground' : 'text-muted-foreground hover:text-foreground'
                )}
              >
                {active ? (
                  <motion.span
                    layoutId="view-mode-pill"
                    transition={{ type: 'spring', stiffness: 480, damping: 34 }}
                    className="absolute inset-0 rounded-full bg-primary"
                  />
                ) : null}
                <span className="relative z-10 inline-flex items-center gap-1">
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

        <label className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-border bg-background px-2.5 text-xs text-muted-foreground transition-colors hover:text-foreground">
          <input
            type="checkbox"
            checked={Boolean(filter.includeArchived)}
            onChange={(e) => setFilter({ includeArchived: e.target.checked })}
            className="h-3.5 w-3.5 rounded border-input accent-primary"
          />
          <span>Hiện đã lưu trữ</span>
        </label>

        {hasActiveFilter ? (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="h-8 rounded-full px-3 text-xs text-primary hover:bg-primary/10 hover:text-primary"
            onClick={resetFilter}
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Xóa bộ lọc</span>
          </Button>
        ) : null}
      </div>
    </div>
  );
}
