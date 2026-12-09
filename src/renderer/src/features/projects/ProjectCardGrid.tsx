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
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
      {projects.map((project) => (
        <article
          key={project.id}
          onClick={() => onSelectProject(project.id)}
          className="group flex cursor-pointer flex-col justify-between gap-3.5 rounded-xl border border-border bg-card p-4 transition-all hover:border-primary/40 hover:shadow-sm"
        >
          <div className="space-y-3">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <span className="rounded bg-secondary px-1.5 py-0.5 font-mono text-[10px] font-medium text-muted-foreground">
                  {project.code}
                </span>
                <h3 className="mt-1 truncate text-sm font-semibold text-foreground group-hover:text-primary">
                  {project.name}
                </h3>
              </div>
              <StatusBadge
                category={project.statusId ? catById.get(project.statusId) : undefined}
              />
            </div>

            <div className="flex items-start gap-2 rounded-lg border border-warning/20 bg-warning/10 px-2.5 py-1.5 text-xs">
              <CornerDownRight className="mt-0.5 h-3.5 w-3.5 shrink-0 text-warning" />
              <span
                className={
                  project.nextStep
                    ? 'line-clamp-2 font-medium text-foreground'
                    : 'italic text-warning'
                }
              >
                {project.nextStep || 'Chưa đặt bước tiếp theo'}
              </span>
            </div>

            {project.techStack.length > 0 ? (
              <div className="flex flex-wrap gap-1">
                {project.techStack.slice(0, 4).map((tech) => (
                  <Badge
                    key={tech}
                    variant="secondary"
                    className="rounded-full bg-plum/10 px-2 py-0 text-[10px] text-plum"
                  >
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
              <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
                <div
                  className="h-full rounded-full bg-teal transition-[width]"
                  style={{ width: `${project.progress}%` }}
                />
              </div>
              <span className="font-mono text-[11px] font-medium tabular-nums text-teal">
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
