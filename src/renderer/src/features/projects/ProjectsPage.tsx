import { FolderKanban, Plus, SearchX } from 'lucide-react';
import { EmptyState } from '@renderer/components/common/EmptyState';
import { PageHeader } from '@renderer/components/layout/PageHeader';
import { Button } from '@renderer/components/ui/button';
import { ProjectCardGrid } from '@renderer/features/projects/ProjectCardGrid';
import { ProjectFilterBar } from '@renderer/features/projects/ProjectFilterBar';
import { ProjectTable } from '@renderer/features/projects/ProjectTable';
import { useProjectStore } from '@renderer/stores/use-project-store';
import { useUiStore } from '@renderer/stores/use-ui-store';

export function ProjectsPage(): JSX.Element {
  const projects = useProjectStore((s) => s.projects);
  const categories = useProjectStore((s) => s.categories);
  const filter = useProjectStore((s) => s.filter);
  const resetFilter = useProjectStore((s) => s.resetFilter);

  const viewMode = useUiStore((s) => s.viewMode);
  const setCreateDialogOpen = useUiStore((s) => s.setCreateDialogOpen);
  const setSelectedProjectId = useUiStore((s) => s.setSelectedProjectId);

  const hasFilter = Boolean(
    filter.search ||
      filter.statusId ||
      filter.typeId ||
      filter.priorityId ||
      filter.includeArchived
  );

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <PageHeader
        title={`Dự án (${projects.length})`}
        description="Quản lý tập trung toàn bộ dự án, lọc đa tiêu chí và mở nhanh trong 1 click."
        actions={
          <Button size="sm" onClick={() => setCreateDialogOpen(true)}>
            <Plus className="h-4 w-4" />
            <span>Dự án mới</span>
          </Button>
        }
      />

      <ProjectFilterBar />

      <main className="flex-1 overflow-y-auto p-6">
        {projects.length === 0 ? (
          hasFilter ? (
            <EmptyState
              icon={<SearchX className="h-5 w-5" />}
              title="Không có dự án nào khớp bộ lọc"
              description="Thử xóa bộ lọc hoặc đổi từ khóa tìm kiếm."
              action={
                <Button size="sm" variant="outline" onClick={resetFilter}>
                  Xóa bộ lọc
                </Button>
              }
            />
          ) : (
            <EmptyState
              icon={<FolderKanban className="h-5 w-5" />}
              title="Chưa có dự án nào"
              description="Tạo dự án đầu tiên của bạn để bắt đầu theo dõi trạng thái và bước tiếp theo."
              action={
                <Button size="sm" onClick={() => setCreateDialogOpen(true)}>
                  <Plus className="h-4 w-4" />
                  <span>Tạo dự án đầu tiên</span>
                </Button>
              }
            />
          )
        ) : viewMode === 'table' ? (
          <ProjectTable
            projects={projects}
            categories={categories}
            onSelectProject={setSelectedProjectId}
          />
        ) : (
          <ProjectCardGrid
            projects={projects}
            categories={categories}
            onSelectProject={setSelectedProjectId}
          />
        )}
      </main>
    </div>
  );
}

