import { ChevronDown, FolderOpen, Terminal } from 'lucide-react';
import { toast } from 'sonner';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from '@renderer/components/ui/dropdown-menu';
import { AppTooltip } from '@renderer/components/ui/tooltip';
import { useProjectStore } from '@renderer/stores/use-project-store';
import type { ProjectDto } from '@shared/types/project';

interface QuickOpenMenuProps {
  project: ProjectDto;
  compact?: boolean;
}

export function QuickOpenMenu({ project, compact = false }: QuickOpenMenuProps): JSX.Element {
  const launchers = useProjectStore((s) => s.launchers);
  const refreshAll = useProjectStore((s) => s.refreshAll);

  const handleRelocateFolder = async (): Promise<void> => {
    const picked = await window.projectHub.dialog.selectFolder();
    if (!picked.ok || !picked.data) return;
    const updated = await window.projectHub.projects.update(project.id, {
      folderPath: picked.data
    });
    if (updated.ok) {
      toast.success(`Đã cập nhật thư mục cho ${project.code}`);
      await refreshAll();
    } else {
      toast.error(updated.error.message);
    }
  };

  const handleOpenFolder = async (): Promise<void> => {
    if (!project.folderPath) {
      toast.error('Dự án chưa gắn đường dẫn thư mục', {
        action: { label: 'Chọn thư mục', onClick: () => void handleRelocateFolder() }
      });
      return;
    }

    const res = await window.projectHub.launchers.openFolder(project.folderPath);
    if (!res.ok) {
      if (res.error.code === 'FOLDER_NOT_FOUND') {
        toast.error(res.error.message, {
          action: { label: 'Chọn lại thư mục', onClick: () => void handleRelocateFolder() }
        });
      } else {
        toast.error(res.error.message);
      }
    }
  };

  const handleOpenWithLauncher = async (launcherId: number, launcherName: string): Promise<void> => {
    if (!project.folderPath) {
      toast.error('Dự án chưa gắn đường dẫn thư mục', {
        action: { label: 'Chọn thư mục', onClick: () => void handleRelocateFolder() }
      });
      return;
    }

    const res = await window.projectHub.launchers.openWithLauncher(launcherId, project.folderPath);
    if (!res.ok) {
      if (res.error.code === 'FOLDER_NOT_FOUND') {
        toast.error(res.error.message, {
          action: { label: 'Chọn lại thư mục', onClick: () => void handleRelocateFolder() }
        });
      } else {
        toast.error(res.error.message);
      }
      return;
    }
    toast.success(`Đang mở ${project.name} bằng ${launcherName}`);
  };

  return (
    <div
      className="inline-flex items-center overflow-hidden rounded-full border border-border bg-background shadow-sm"
      onClick={(e) => e.stopPropagation()}
    >
      <AppTooltip
        content={
          project.folderPath ? `Mở thư mục: ${project.folderPath}` : 'Chưa có đường dẫn thư mục'
        }
      >
        <button
          type="button"
          aria-label={`Mở thư mục ${project.name}`}
          onClick={() => void handleOpenFolder()}
          className="inline-flex h-7 items-center gap-1.5 px-2.5 text-xs font-medium text-foreground transition-colors hover:bg-teal/15 hover:text-teal focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
        >
          <FolderOpen className="h-3.5 w-3.5 text-teal" />
          {!compact ? <span>Thư mục</span> : null}
        </button>
      </AppTooltip>

      <span className="h-4 w-px bg-border" aria-hidden="true" />

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button
            type="button"
            aria-label={`Mở ${project.name} bằng IDE`}
            className="inline-flex h-7 items-center gap-1 px-2.5 text-xs font-medium text-plum transition-colors hover:bg-plum/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
          >
            <Terminal className="h-3.5 w-3.5" />
            {!compact ? <span>Mở bằng</span> : null}
            <ChevronDown className="h-3 w-3 opacity-70" />
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuLabel>Mở bằng ứng dụng</DropdownMenuLabel>
          <DropdownMenuSeparator />
          {launchers.length === 0 ? (
            <DropdownMenuItem disabled>Chưa thiết lập ứng dụng mở</DropdownMenuItem>
          ) : (
            launchers.map((launcher) => (
              <DropdownMenuItem
                key={launcher.id}
                onSelect={() => void handleOpenWithLauncher(launcher.id, launcher.name)}
              >
                <span className="flex items-center gap-2">
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      launcher.pathExists ? 'bg-teal' : 'bg-warning'
                    }`}
                  />
                  <span>{launcher.name}</span>
                </span>
                {!launcher.pathExists ? (
                  <span className="text-[10px] text-muted-foreground">Chưa cài</span>
                ) : null}
              </DropdownMenuItem>
            ))
          )}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
