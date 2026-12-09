import { useMemo } from 'react';
import { QuickOpenMenu } from '@renderer/components/common/QuickOpenMenu';
import { StatusBadge } from '@renderer/components/common/StatusBadge';
import { Badge } from '@renderer/components/ui/badge';
import { formatRelativeDate } from '@renderer/lib/utils';
import type { CategoryDto, ProjectDto } from '@shared/types/project';

interface ProjectCardGridProps {
  projects: ProjectDto[];
  categories: CategoryDto[];
  onSelectProject: (id: number) => void;
}

export function ProjectCardGrid({
  projects,
  categories,
  onSelectProject
}: ProjectCardGridProps): JSX.Element {
  const catById = useMemo(() => new Map(categories.map((c) => [c.id, c])), [categories]);

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
      {projects.map((project) => (
        <article
          key={project.id}
          onClick={() => onSelectProject(project.id)}
          className="flex cursor-pointer flex-col justify-between gap-3 rounded-lg border border-border bg-card p-4 transition-colors hover:border-primary/40 hover:bg-accent/20"
        >
          <div className="space-y-2.5">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <span className="font-mono text-xs text-muted-foreground">{project.code}</span>
                <h3 className="truncate text-sm font-semibold text-foreground">{project.name}</h3>
              </div>
              <StatusBadge
                category={project.statusId ? catById.get(project.statusId) : undefined}
              />
            </div>

            <div className="border-l-2 border-primary pl-2.5 text-xs">
              <span className="text-muted-foreground">Bước tiếp theo: </span>
              <span className="font-medium text-foreground">
                {project.nextStep || 'Chưa đặt'}
              </span>
            </div>

            {project.techStack.length > 0 ? (
              <div className="flex flex-wrap gap-1">
                {project.techStack.slice(0, 4).map((tech) => (
                  <Badge key={tech} variant="secondary" className="px-1.5 py-0 text-[10px]">
                    {tech}
                  </Badge>
                ))}
              </div>
            ) : null}
          </div>

          <div className="flex items-center justify-between gap-2 border-t border-border pt-3">
            <div className="flex items-center gap-2 font-mono text-xs tabular-nums text-muted-foreground">
              <span>{project.progress}%</span>
              <span>·</span>
              <span>{formatRelativeDate(project.updatedAt)}</span>
            </div>
            <QuickOpenMenu project={project} compact />
          </div>
        </article>
      ))}
    </div>
  );
}

