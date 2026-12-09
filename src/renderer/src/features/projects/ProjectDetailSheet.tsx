import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Archive, Edit3, Trash2, X } from 'lucide-react';
import { toast } from 'sonner';
import { QuickOpenMenu } from '@renderer/components/common/QuickOpenMenu';
import { StatusBadge } from '@renderer/components/common/StatusBadge';
import { Badge } from '@renderer/components/ui/badge';
import { Button } from '@renderer/components/ui/button';
import { Input } from '@renderer/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@renderer/components/ui/select';
import { AppTooltip } from '@renderer/components/ui/tooltip';
import { formatRelativeDate } from '@renderer/lib/utils';
import { useProjectStore } from '@renderer/stores/use-project-store';
import type { ProjectDto } from '@shared/types/project';

interface ProjectDetailSheetProps {
  projectId: number | null;
  onClose: () => void;
  onEdit: (project: ProjectDto) => void;
}

export function ProjectDetailSheet({
  projectId,
  onClose,
  onEdit
}: ProjectDetailSheetProps): JSX.Element {
  const prefersReducedMotion = useReducedMotion();
  const projects = useProjectStore((s) => s.projects);
  const categories = useProjectStore((s) => s.categories);
  const refreshAll = useProjectStore((s) => s.refreshAll);

  const project = projectId !== null ? projects.find((p) => p.id === projectId) ?? null : null;
  const catById = new Map(categories.map((c) => [c.id, c]));
  const statuses = categories.filter((c) => c.group === 'status');

  const [inlineNextStep, setInlineNextStep] = useState('');
  const [inlineProgress, setInlineProgress] = useState(0);
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    if (project) {
      setInlineNextStep(project.nextStep ?? '');
      setInlineProgress(project.progress);
      setConfirmDelete(false);
    }
  }, [project]);

  useEffect(() => {
    if (projectId === null) return;
    const onKeyDown = (e: KeyboardEvent): void => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [projectId, onClose]);

  const handleQuickStatusChange = async (newStatusId: string): Promise<void> => {
    if (!project) return;
    const res = await window.projectHub.projects.update(project.id, {
      statusId: Number(newStatusId)
    });
    if (res.ok) {
      if (res.data.wipExceeded) {
        toast.warning('Đã đổi trạng thái, nhưng bạn đang làm vượt số dự án song song khuyến nghị.');
      } else {
        toast.success('Đã cập nhật trạng thái');
      }
      await refreshAll();
    } else {
      toast.error(res.error.message);
    }
  };

  const handleSaveQuickProgress = async (): Promise<void> => {
    if (!project) return;
    const res = await window.projectHub.projects.update(project.id, {
      nextStep: inlineNextStep || null,
      progress: inlineProgress
    });
    if (res.ok) {
      toast.success('Đã cập nhật bước tiếp theo & tiến độ');
      await refreshAll();
    } else {
      toast.error(res.error.message);
    }
  };

  const handleArchive = async (): Promise<void> => {
    if (!project) return;
    const res = await window.projectHub.projects.archive(project.id);
    if (res.ok) {
      toast.success(`Đã lưu trữ ${project.code}`);
      await refreshAll();
      onClose();
    } else {
      toast.error(res.error.message);
    }
  };

  const handleHardDelete = async (): Promise<void> => {
    if (!project) return;
    const res = await window.projectHub.projects.hardDelete(project.id);
    if (res.ok) {
      toast.success(`Đã xóa vĩnh viễn ${project.code}`);
      await refreshAll();
      onClose();
    } else {
      toast.error(res.error.message);
    }
  };

  return (
    <AnimatePresence>
      {project ? (
        <div className="fixed inset-0 z-40 flex justify-end">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: prefersReducedMotion ? 0 : 0.15 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/45"
          />

          <motion.aside
            role="dialog"
            aria-label={`Chi tiết dự án ${project.name}`}
            initial={prefersReducedMotion ? { opacity: 1 } : { x: '100%' }}
            animate={{ x: 0, opacity: 1 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { x: '100%' }}
            transition={
              prefersReducedMotion
                ? { duration: 0 }
                : { type: 'spring', stiffness: 420, damping: 36 }
            }
            className="relative z-50 flex h-full w-full max-w-lg flex-col border-l border-border bg-card shadow-2xl"
          >
            <header className="flex items-start justify-between gap-3 border-b border-border px-5 py-4">
              <div className="min-w-0">
                <span className="font-mono text-[11px] text-muted-foreground">{project.code}</span>
                <h2 className="truncate text-base font-semibold tracking-tight text-foreground">
                  {project.name}
                </h2>
              </div>
              <div className="flex shrink-0 items-center gap-1">
                <AppTooltip content="Chỉnh sửa đầy đủ" side="bottom">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8"
                    aria-label="Chỉnh sửa đầy đủ"
                    onClick={() => onEdit(project)}
                  >
                    <Edit3 className="h-4 w-4" />
                  </Button>
                </AppTooltip>
                <AppTooltip content="Đóng (Esc)" side="bottom">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8"
                    aria-label="Đóng chi tiết"
                    onClick={onClose}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </AppTooltip>
              </div>
            </header>

            <div className="flex-1 space-y-5 overflow-y-auto p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <div className="w-[144px]">
                    <Select
                      value={project.statusId ? String(project.statusId) : ''}
                      onValueChange={(v) => void handleQuickStatusChange(v)}
                    >
                      <SelectTrigger aria-label="Đổi nhanh trạng thái">
                        <SelectValue placeholder="Trạng thái" />
                      </SelectTrigger>
                      <SelectContent>
                        {statuses.map((s) => (
                          <SelectItem key={s.id} value={String(s.id)}>
                            {s.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <StatusBadge
                    category={project.priorityId ? catById.get(project.priorityId) : undefined}
                  />
                  <StatusBadge
                    category={project.typeId ? catById.get(project.typeId) : undefined}
                  />
                </div>
                <QuickOpenMenu project={project} />
              </div>

              <section className="space-y-3 rounded-lg border border-border bg-background p-4">
                <div className="space-y-1.5">
                  <label
                    htmlFor="detail-next-step"
                    className="text-xs font-semibold text-foreground"
                  >
                    Bước tiếp theo
                  </label>
                  <Input
                    id="detail-next-step"
                    value={inlineNextStep}
                    onChange={(e) => setInlineNextStep(e.target.value)}
                    placeholder="Việc cụ thể làm tiếp trong 1–2 giờ..."
                  />
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-muted-foreground">Tiến độ</span>
                    <span className="font-mono font-medium tabular-nums">{inlineProgress}%</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    step={5}
                    aria-label="Thanh tiến độ dự án"
                    value={inlineProgress}
                    onChange={(e) => setInlineProgress(Number(e.target.value))}
                    className="h-1.5 w-full cursor-pointer accent-primary"
                  />
                </div>

                <Button size="sm" className="h-8 text-xs" onClick={() => void handleSaveQuickProgress()}>
                  Lưu cập nhật
                </Button>
              </section>

              <dl className="grid grid-cols-2 gap-3.5 text-xs">
                <div>
                  <dt className="text-muted-foreground">Thư mục</dt>
                  <dd
                    className="mt-0.5 truncate font-mono text-foreground"
                    title={project.folderPath ?? undefined}
                  >
                    {project.folderPath || '—'}
                  </dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Hạn hoàn thành</dt>
                  <dd className="mt-0.5 font-mono text-foreground">{project.deadline || '—'}</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Liên kết dự án</dt>
                  <dd
                    className="mt-0.5 truncate font-mono text-foreground"
                    title={project.repoUrl ?? undefined}
                  >
                    {project.repoUrl || '—'}
                  </dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Cập nhật lần cuối</dt>
                  <dd className="mt-0.5 font-mono text-foreground">
                    {formatRelativeDate(project.updatedAt)}
                  </dd>
                </div>
              </dl>

              {project.techStack.length > 0 ? (
                <div className="space-y-1.5">
                  <h3 className="text-xs font-medium text-muted-foreground">Công nghệ sử dụng</h3>
                  <div className="flex flex-wrap gap-1.5">
                    {project.techStack.map((tech) => (
                      <Badge key={tech} variant="secondary">
                        {tech}
                      </Badge>
                    ))}
                  </div>
                </div>
              ) : null}

              {project.description ? (
                <div className="space-y-1">
                  <h3 className="text-xs font-medium text-muted-foreground">Mô tả</h3>
                  <p className="whitespace-pre-wrap text-sm leading-relaxed text-foreground">
                    {project.description}
                  </p>
                </div>
              ) : null}
            </div>

            <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-border bg-sidebar/50 px-5 py-3">
              <Button variant="outline" size="sm" className="h-8 text-xs" onClick={() => void handleArchive()}>
                <Archive className="h-3.5 w-3.5" />
                <span>Lưu trữ</span>
              </Button>

              {!confirmDelete ? (
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-8 text-xs text-destructive hover:bg-destructive/10 hover:text-destructive"
                  onClick={() => setConfirmDelete(true)}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Xóa hẳn</span>
                </Button>
              ) : (
                <div className="flex items-center gap-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-8 text-xs"
                    onClick={() => setConfirmDelete(false)}
                  >
                    Hủy
                  </Button>
                  <Button
                    variant="destructive"
                    size="sm"
                    className="h-8 text-xs"
                    onClick={() => void handleHardDelete()}
                  >
                    Xác nhận xóa vĩnh viễn
                  </Button>
                </div>
              )}
            </footer>
          </motion.aside>
        </div>
      ) : null}
    </AnimatePresence>
  );
}
