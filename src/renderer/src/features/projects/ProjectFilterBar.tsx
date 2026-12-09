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
      {/* Row 1: 1-Click Tactile Colored Status Pill Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Lọc nhanh trạng thái">
          <button
            type="button"
            onClick={() => setFilter({ statusId: undefined })}
            className={cn(
              'h-7 rounded-full border px-3 text-xs font-medium transition-all',
              !filter.statusId
                ? 'border-primary bg-primary text-primary-foreground shadow-sm'
                : 'border-border bg-background text-muted-foreground hover:border-muted-foreground/40 hover:text-foreground'
            )}
          >
            Tất cả
          </button>
          {statuses.map((s) => {
            const active = filter.statusId === s.id;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => setFilter({ statusId: active ? undefined : s.id })}
                className={cn(
                  'inline-flex h-7 items-center gap-1.5 rounded-full border px-3 text-xs font-medium transition-all',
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
              </button>
            );
          })}
        </div>

        {/* View Switcher Pill */}
        <div className="inline-flex items-center rounded-full border border-border bg-background p-0.5">
          <button
            type="button"
            aria-label="Chế độ xem bảng"
            title="Xem dạng bảng"
            onClick={() => setViewMode('table')}
            className={cn(
              'inline-flex h-6 items-center gap-1 rounded-full px-2.5 text-xs font-medium transition-colors',
              viewMode === 'table'
                ? 'bg-rail text-rail-foreground'
                : 'text-muted-foreground hover:text-foreground'
            )}
          >
            <List className="h-3.5 w-3.5" />
            <span>Bảng</span>
          </button>
          <button
            type="button"
            aria-label="Chế độ xem thẻ"
            title="Xem dạng thẻ"
            onClick={() => setViewMode('card')}
            className={cn(
              'inline-flex h-6 items-center gap-1 rounded-full px-2.5 text-xs font-medium transition-colors',
              viewMode === 'card'
                ? 'bg-rail text-rail-foreground'
                : 'text-muted-foreground hover:text-foreground'
            )}
          >
            <LayoutGrid className="h-3.5 w-3.5" />
            <span>Thẻ</span>
          </button>
        </div>
      </div>

      {/* Row 2: Secondary Radix Selects + Archive Toggle */}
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
