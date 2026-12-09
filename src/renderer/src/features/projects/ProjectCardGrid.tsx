import { useMemo } from 'react';
import { motion } from 'framer-motion';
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
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
      {projects.map((project, idx) => (
        <motion.article
          key={project.id}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: Math.min(idx * 0.03, 0.25), duration: 0.2 }}
          whileHover={{ y: -3 }}
          onClick={() => onSelectProject(project.id)}
          className="group flex cursor-pointer flex-col justify-between gap-3.5 rounded-xl border border-border bg-card p-4 transition-colors hover:border-primary/40 hover:shadow-md"
        >
          <div className="space-y-3">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <span className="rounded bg-secondary px-1.5 py-0.5 text-[10px] font-semibold tabular-nums text-muted-foreground">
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
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${project.progress}%` }}
                  transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                  className="h-full rounded-full bg-teal"
                />
              </div>
              <span className="text-[11px] font-semibold tabular-nums text-teal">
                {project.progress}%
              </span>
            </div>

            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] tabular-nums text-muted-foreground">
                {formatRelativeDate(project.updatedAt)}
              </span>
              <QuickOpenMenu project={project} compact />
            </div>
          </div>
        </motion.article>
      ))}
    </div>
  );
}
