import { useMemo, useState } from 'react';
import {
  flexRender,
  getCoreRowModel,
  getSortedRowModel,
  useReactTable,
  type ColumnDef,
  type SortingState
} from '@tanstack/react-table';
import { ArrowUpDown } from 'lucide-react';
import { QuickOpenMenu } from '@renderer/components/common/QuickOpenMenu';
import { StatusBadge } from '@renderer/components/common/StatusBadge';
import { Badge } from '@renderer/components/ui/badge';
import { formatRelativeDate } from '@renderer/lib/utils';
import type { CategoryDto, ProjectDto } from '@shared/types/project';

interface ProjectTableProps {
  projects: ProjectDto[];
  categories: CategoryDto[];
  onSelectProject: (id: number) => void;
}

export function ProjectTable({
  projects,
  categories,
  onSelectProject
}: ProjectTableProps): JSX.Element {
  const [sorting, setSorting] = useState<SortingState>([]);
  const catById = useMemo(() => new Map(categories.map((c) => [c.id, c])), [categories]);

  const columns = useMemo<ColumnDef<ProjectDto>[]>(
    () => [
      {
        accessorKey: 'code',
        header: 'Mã',
        cell: ({ row }) => (
          <span className="text-xs font-medium tabular-nums text-muted-foreground">
            {row.original.code}
          </span>
        )
      },
      {
        accessorKey: 'name',
        header: ({ column }) => (
          <button
            type="button"
            className="inline-flex items-center gap-1 font-medium hover:text-foreground"
            onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
          >
            <span>Dự án</span>
            <ArrowUpDown className="h-3 w-3" />
          </button>
        ),
        cell: ({ row }) => (
          <div className="min-w-[160px] max-w-[240px]">
            <div className="truncate text-sm font-medium text-foreground">{row.original.name}</div>
            {row.original.techStack.length > 0 ? (
              <div className="mt-1 flex flex-wrap gap-1">
                {row.original.techStack.slice(0, 3).map((tech) => (
                  <Badge
                    key={tech}
                    variant="secondary"
                    className="rounded-full bg-plum/10 px-2 py-0 text-[10px] text-plum"
                  >
                    {tech}
                  </Badge>
                ))}
                {row.original.techStack.length > 3 ? (
                  <span className="text-[10px] text-muted-foreground">
                    +{row.original.techStack.length - 3}
                  </span>
                ) : null}
              </div>
            ) : null}
          </div>
        )
      },
      {
        accessorKey: 'statusId',
        header: 'Trạng thái',
        cell: ({ row }) => (
          <StatusBadge
            category={row.original.statusId ? catById.get(row.original.statusId) : undefined}
          />
        )
      },
      {
        accessorKey: 'priorityId',
        header: 'Ưu tiên',
        cell: ({ row }) => (
          <StatusBadge
            category={row.original.priorityId ? catById.get(row.original.priorityId) : undefined}
          />
        )
      },
      {
        accessorKey: 'progress',
        header: ({ column }) => (
          <button
            type="button"
            className="inline-flex items-center gap-1 font-medium hover:text-foreground"
            onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
          >
            <span>Tiến độ</span>
            <ArrowUpDown className="h-3 w-3" />
          </button>
        ),
        cell: ({ row }) => (
          <div className="flex w-24 items-center gap-2">
            <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
              <div
                className="h-full rounded-full bg-teal transition-[width]"
                style={{ width: `${row.original.progress}%` }}
              />
            </div>
            <span className="w-8 text-right text-xs font-semibold tabular-nums text-teal">
              {row.original.progress}%
            </span>
          </div>
        )
      },
      {
        accessorKey: 'nextStep',
        header: 'Bước tiếp theo',
        cell: ({ row }) => (
          <p
            className="max-w-[280px] truncate text-sm text-foreground"
            title={row.original.nextStep ?? undefined}
          >
            {row.original.nextStep || (
              <span className="text-xs italic text-muted-foreground">Chưa đặt</span>
            )}
          </p>
        )
      },
      {
        accessorKey: 'updatedAt',
        header: 'Cập nhật',
        cell: ({ row }) => (
          <span className="whitespace-nowrap text-xs tabular-nums text-muted-foreground">
            {formatRelativeDate(row.original.updatedAt)}
          </span>
        )
      },
      {
        id: 'actions',
        header: 'Mở nhanh',
        cell: ({ row }) => <QuickOpenMenu project={row.original} compact />
      }
    ],
    [catById]
  );

  const table = useReactTable({
    data: projects,
    columns,
    state: { sorting },
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel()
  });

  return (
    <div className="overflow-x-auto rounded-lg border border-border bg-card">
      <table className="w-full border-collapse text-left">
        <thead className="border-b border-border bg-muted/40 text-xs text-muted-foreground">
          {table.getHeaderGroups().map((hg) => (
            <tr key={hg.id}>
              {hg.headers.map((header) => (
                <th key={header.id} className="whitespace-nowrap px-3.5 py-2.5 font-medium">
                  {header.isPlaceholder
                    ? null
                    : flexRender(header.column.columnDef.header, header.getContext())}
                </th>
              ))}
            </tr>
          ))}
        </thead>
        <tbody className="divide-y divide-border text-sm">
          {table.getRowModel().rows.map((row) => (
            <tr
              key={row.id}
              onClick={() => onSelectProject(row.original.id)}
              className="cursor-pointer transition-colors hover:bg-accent/40"
            >
              {row.getVisibleCells().map((cell) => (
                <td key={cell.id} className="px-3.5 py-2.5 align-middle">
                  {flexRender(cell.column.columnDef.cell, cell.getContext())}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

