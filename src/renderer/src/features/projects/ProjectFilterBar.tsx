import { useEffect, useState } from 'react';
import { LayoutGrid, List, RotateCcw, Search } from 'lucide-react';
import { Button } from '@renderer/components/ui/button';
import { Input } from '@renderer/components/ui/input';
import { useProjectStore } from '@renderer/stores/use-project-store';
import { useUiStore } from '@renderer/stores/use-ui-store';

export function ProjectFilterBar(): JSX.Element {
  const categories = useProjectStore((s) => s.categories);
  const filter = useProjectStore((s) => s.filter);
  const setFilter = useProjectStore((s) => s.setFilter);
  const resetFilter = useProjectStore((s) => s.resetFilter);

  const viewMode = useUiStore((s) => s.viewMode);
  const setViewMode = useUiStore((s) => s.setViewMode);

  const [searchInput, setSearchInput] = useState(filter.search ?? '');

  useEffect(() => {
    const timer = window.setTimeout(() => {
      if ((filter.search ?? '') !== searchInput) {
        setFilter({ search: searchInput || undefined });
      }
    }, 150);
    return () => window.clearTimeout(timer);
  }, [searchInput, filter.search, setFilter]);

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
    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-card/50 px-6 py-3">
      <div className="flex flex-1 flex-wrap items-center gap-2">
        <div className="relative min-w-[220px] max-w-xs flex-1">
          <Search className="pointer-events-none absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Tìm theo mã, tên, tech, bước tiếp theo..."
            aria-label="Tìm kiếm dự án"
            className="pl-8"
          />
        </div>

        <select
          aria-label="Lọc theo trạng thái"
          value={filter.statusId ?? ''}
          onChange={(e) =>
            setFilter({ statusId: e.target.value ? Number(e.target.value) : undefined })
          }
          className="h-9 rounded-md border border-input bg-background px-2.5 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <option value="">Tất cả trạng thái</option>
          {statuses.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}
            </option>
          ))}
        </select>

        <select
          aria-label="Lọc theo loại dự án"
          value={filter.typeId ?? ''}
          onChange={(e) =>
            setFilter({ typeId: e.target.value ? Number(e.target.value) : undefined })
          }
          className="h-9 rounded-md border border-input bg-background px-2.5 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <option value="">Tất cả loại</option>
          {types.map((t) => (
            <option key={t.id} value={t.id}>
              {t.name}
            </option>
          ))}
        </select>

        <select
          aria-label="Lọc theo mức ưu tiên"
          value={filter.priorityId ?? ''}
          onChange={(e) =>
            setFilter({ priorityId: e.target.value ? Number(e.target.value) : undefined })
          }
          className="h-9 rounded-md border border-input bg-background px-2.5 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <option value="">Tất cả ưu tiên</option>
          {priorities.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>

        <label className="inline-flex cursor-pointer items-center gap-1.5 px-2 text-xs text-muted-foreground">
          <input
            type="checkbox"
            checked={Boolean(filter.includeArchived)}
            onChange={(e) => setFilter({ includeArchived: e.target.checked })}
            className="rounded border-input"
          />
          <span>Hiện đã lưu trữ</span>
        </label>

        {hasActiveFilter ? (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => {
              setSearchInput('');
              resetFilter();
            }}
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Xóa lọc</span>
          </Button>
        ) : null}
      </div>

      <div className="inline-flex items-center rounded-md border border-border bg-background p-0.5">
        <Button
          type="button"
          variant={viewMode === 'table' ? 'secondary' : 'ghost'}
          size="sm"
          aria-label="Chế độ xem bảng"
          onClick={() => setViewMode('table')}
          className="h-7 px-2"
        >
          <List className="h-4 w-4" />
        </Button>
        <Button
          type="button"
          variant={viewMode === 'card' ? 'secondary' : 'ghost'}
          size="sm"
          aria-label="Chế độ xem thẻ"
          onClick={() => setViewMode('card')}
          className="h-7 px-2"
        >
          <LayoutGrid className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}

