import { useMemo } from 'react';
import { CornerDownRight } from 'lucide-react';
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
    <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2 xl:grid-cols-3">
      {projects.map((project) => (
        <article
          key={project.id}
          onClick={() => onSelectProject(project.id)}
          className="flex cursor-pointer flex-col justify-between gap-3 rounded-lg border border-border bg-card p-4 transition-colors hover:border-muted-foreground/40 hover:bg-accent/20"
        >
          <div className="space-y-3">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <span className="font-mono text-[11px] text-muted-foreground">{project.code}</span>
                <h3 className="truncate text-sm font-semibold text-foreground">{project.name}</h3>
              </div>
              <StatusBadge
                category={project.statusId ? catById.get(project.statusId) : undefined}
              />
            </div>

            <div className="flex items-start gap-2 rounded-md bg-muted/60 px-2.5 py-1.5 text-xs">
              <CornerDownRight className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />
              <span
                className={
                  project.nextStep
                    ? 'line-clamp-2 font-medium text-foreground'
                    : 'italic text-muted-foreground'
                }
              >
                {project.nextStep || 'Chưa đặt bước tiếp theo'}
              </span>
            </div>

            {project.techStack.length > 0 ? (
              <div className="flex flex-wrap gap-1">
                {project.techStack.slice(0, 4).map((tech) => (
                  <Badge key={tech} variant="secondary" className="px-1.5 py-0 text-[10px]">
                    {tech}
                  </Badge>
                ))}
                {project.techStack.length > 4 ? (
                  <span className="text-[10px] text-muted-foreground">
                    +{project.techStack.length - 4}
                  </span>
                ) : null}
              </div>
            ) : null}
          </div>

          <div className="space-y-2.5 border-t border-border pt-3">
            <div className="flex items-center gap-2">
              <div className="h-1 flex-1 overflow-hidden rounded-full bg-muted">
                <div
                  className="h-full bg-primary transition-[width]"
                  style={{ width: `${project.progress}%` }}
                />
              </div>
              <span className="font-mono text-[11px] tabular-nums text-muted-foreground">
                {project.progress}%
              </span>
            </div>

            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-[11px] text-muted-foreground">
                {formatRelativeDate(project.updatedAt)}
              </span>
              <QuickOpenMenu project={project} compact />
            </div>
          </div>
        </article>
      ))}
    </div>
  );
}
