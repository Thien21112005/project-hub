import { useEffect, useState } from 'react';
import { LayoutGrid, List, RotateCcw, Search } from 'lucide-react';
import { Button } from '@renderer/components/ui/button';
import { Input } from '@renderer/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@renderer/components/ui/select';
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

  const [searchInput, setSearchInput] = useState(filter.search ?? '');

  useEffect(() => {
    setSearchInput(filter.search ?? '');
  }, [filter.search]);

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
    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-sidebar/50 px-6 py-2.5">
      <div className="flex flex-1 flex-wrap items-center gap-2">
        <div className="relative min-w-[220px] max-w-xs flex-1">
          <Search className="pointer-events-none absolute left-2.5 top-2 h-4 w-4 text-muted-foreground" />
          <Input
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Tìm mã, tên, tech, bước tiếp theo..."
            aria-label="Tìm kiếm dự án"
            className="h-8 pl-8 text-xs"
          />
        </div>

        <div className="w-[148px]">
          <Select
            value={filter.statusId ? String(filter.statusId) : ALL}
            onValueChange={(v) => setFilter({ statusId: v === ALL ? undefined : Number(v) })}
          >
            <SelectTrigger aria-label="Lọc theo trạng thái">
              <SelectValue placeholder="Trạng thái" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={ALL}>Tất cả trạng thái</SelectItem>
              {statuses.map((s) => (
                <SelectItem key={s.id} value={String(s.id)}>
                  {s.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="w-[152px]">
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

        <div className="w-[132px]">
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

        <label className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-md border border-transparent px-2 text-xs text-muted-foreground transition-colors hover:bg-accent/60 hover:text-foreground">
          <input
            type="checkbox"
            checked={Boolean(filter.includeArchived)}
            onChange={(e) => setFilter({ includeArchived: e.target.checked })}
            className="h-3.5 w-3.5 rounded border-input accent-primary"
          />
          <span>Đã lưu trữ</span>
        </label>

        {hasActiveFilter ? (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="h-8 px-2 text-xs text-muted-foreground hover:text-foreground"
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
          title="Xem dạng bảng"
          onClick={() => setViewMode('table')}
          className="h-7 px-2"
        >
          <List className="h-3.5 w-3.5" />
        </Button>
        <Button
          type="button"
          variant={viewMode === 'card' ? 'secondary' : 'ghost'}
          size="sm"
          aria-label="Chế độ xem thẻ"
          title="Xem dạng thẻ"
          onClick={() => setViewMode('card')}
          className="h-7 px-2"
        >
          <LayoutGrid className="h-3.5 w-3.5" />
        </Button>
      </div>
    </div>
  );
}
