import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { FolderOpen } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@renderer/components/ui/button';
import { DatePicker } from '@renderer/components/ui/date-picker';
import { FieldError } from '@renderer/components/ui/field-error';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle
} from '@renderer/components/ui/dialog';
import { Input } from '@renderer/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@renderer/components/ui/select';
import { useProjectStore } from '@renderer/stores/use-project-store';
import { createProjectSchema } from '@shared/schemas/project.schema';
import type { ProjectDto } from '@shared/types/project';

const NONE = '__none__';

interface ProjectFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editingProject?: ProjectDto | null;
}

export function ProjectFormDialog({
  open,
  onOpenChange,
  editingProject
}: ProjectFormDialogProps): JSX.Element {
  const categories = useProjectStore((s) => s.categories);
  const refreshAll = useProjectStore((s) => s.refreshAll);

  const types = useMemo(() => categories.filter((c) => c.group === 'type'), [categories]);
  const sizes = useMemo(() => categories.filter((c) => c.group === 'size'), [categories]);
  const statuses = useMemo(() => categories.filter((c) => c.group === 'status'), [categories]);
  const priorities = useMemo(() => categories.filter((c) => c.group === 'priority'), [categories]);
  const defaultStatusId = useMemo(
    () => statuses.find((s) => s.name === 'Đang làm')?.id ?? statuses[0]?.id ?? null,
    [statuses]
  );

  const [name, setName] = useState('');
  const [nextStep, setNextStep] = useState('');
  const [statusId, setStatusId] = useState<string>(NONE);
  const [typeId, setTypeId] = useState<string>(NONE);
  const [sizeId, setSizeId] = useState<string>(NONE);
  const [priorityId, setPriorityId] = useState<string>(NONE);
  const [progress, setProgress] = useState('0');
  const [folderPath, setFolderPath] = useState('');
  const [repoUrl, setRepoUrl] = useState('');
  const [deadline, setDeadline] = useState('');
  const [techInput, setTechInput] = useState('');
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<{ name?: string; repoUrl?: string }>({});

  useEffect(() => {
    if (!open) return;
    setFieldErrors({});
    if (editingProject) {
      setName(editingProject.name);
      setNextStep(editingProject.nextStep ?? '');
      setStatusId(editingProject.statusId ? String(editingProject.statusId) : NONE);
      setTypeId(editingProject.typeId ? String(editingProject.typeId) : NONE);
      setSizeId(editingProject.sizeId ? String(editingProject.sizeId) : NONE);
      setPriorityId(editingProject.priorityId ? String(editingProject.priorityId) : NONE);
      setProgress(String(editingProject.progress));
      setFolderPath(editingProject.folderPath ?? '');
      setRepoUrl(editingProject.repoUrl ?? '');
      setDeadline(editingProject.deadline ?? '');
      setTechInput(editingProject.techStack.join(', '));
      setDescription(editingProject.description ?? '');
    } else {
      setName('');
      setNextStep('');
      setStatusId(defaultStatusId ? String(defaultStatusId) : NONE);
      setTypeId(types[0]?.id ? String(types[0].id) : NONE);
      setSizeId(sizes[0]?.id ? String(sizes[0].id) : NONE);
      setPriorityId(priorities[1]?.id ? String(priorities[1].id) : NONE);
      setProgress('0');
      setFolderPath('');
      setRepoUrl('');
      setDeadline('');
      setTechInput('');
      setDescription('');
    }
  }, [open, editingProject, defaultStatusId, types, sizes, priorities]);

  const handleBrowseFolder = async (): Promise<void> => {
    const res = await window.projectHub.dialog.selectFolder();
    if (res.ok && res.data) setFolderPath(res.data);
  };

  const submitForm = async (): Promise<void> => {
    const techStack = techInput
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const candidate = {
      name,
      nextStep: nextStep || null,
      statusId: statusId !== NONE ? Number(statusId) : null,
      typeId: typeId !== NONE ? Number(typeId) : null,
      sizeId: sizeId !== NONE ? Number(sizeId) : null,
      priorityId: priorityId !== NONE ? Number(priorityId) : null,
      progress: Number(progress) || 0,
      folderPath: folderPath || null,
      repoUrl: repoUrl || null,
      deadline: deadline || null,
      description: description || null,
      techStack
    };

    const parsed = createProjectSchema.safeParse(candidate);
    if (!parsed.success) {
      const nextErrors: { name?: string; repoUrl?: string } = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0];
        if (key === 'name') nextErrors.name = issue.message;
        if (key === 'repoUrl') nextErrors.repoUrl = issue.message;
      }
      setFieldErrors(nextErrors);
      if (!nextErrors.name && !nextErrors.repoUrl) {
        toast.error(parsed.error.issues[0]?.message ?? 'Dữ liệu chưa hợp lệ');
      }
      return;
    }
    setFieldErrors({});

    setSubmitting(true);
    try {
      const res = editingProject
        ? await window.projectHub.projects.update(editingProject.id, parsed.data)
        : await window.projectHub.projects.create(parsed.data);

      if (!res.ok) {
        toast.error(res.error.message);
        return;
      }

      if (res.data.wipExceeded) {
        toast.warning('Đã lưu dự án, nhưng bạn đang làm vượt số dự án song song khuyến nghị.');
      } else {
        toast.success(
          editingProject
            ? `Đã cập nhật ${res.data.project.code}`
            : `Đã tạo dự án ${res.data.project.code}`
        );
      }

      await refreshAll();
      onOpenChange(false);
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmit = (e: FormEvent): void => {
    e.preventDefault();
    void submitForm();
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="max-h-[90vh] overflow-y-auto p-5"
        onKeyDown={(e) => {
          if ((e.ctrlKey || e.metaKey) && e.key === 'Enter' && !submitting) {
            e.preventDefault();
            void submitForm();
          }
        }}
      >
        <DialogHeader>
          <DialogTitle>
            {editingProject ? `Chỉnh sửa ${editingProject.code}` : 'Tạo dự án mới'}
          </DialogTitle>
          <DialogDescription>
            Nhập tên dự án và việc cần làm tiếp theo để bắt đầu nhanh.
          </DialogDescription>
        </DialogHeader>

        <form noValidate onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-3">
            <div className="space-y-1">
              <label htmlFor="prj-name" className="text-xs font-medium text-foreground">
                Tên dự án <span className="text-destructive">*</span>
              </label>
              <Input
                id="prj-name"
                autoFocus
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (fieldErrors.name) setFieldErrors((p) => ({ ...p, name: undefined }));
                }}
                aria-invalid={Boolean(fieldErrors.name)}
                className={fieldErrors.name ? 'border-destructive focus-visible:border-destructive focus-visible:ring-destructive/30' : undefined}
                placeholder="Ví dụ: ProjectHub Desktop"
              />
              <FieldError message={fieldErrors.name} />
            </div>

            <div className="space-y-1">
              <label htmlFor="prj-next-step" className="text-xs font-medium text-foreground">
                Bước tiếp theo (1–2 giờ)
              </label>
              <Input
                id="prj-next-step"
                value={nextStep}
                onChange={(e) => setNextStep(e.target.value)}
                placeholder="Việc cụ thể tiếp theo khi quay lại dự án"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 border-t border-border pt-3 sm:grid-cols-4">
            <div className="space-y-1">
              <span className="text-xs font-medium text-muted-foreground">Trạng thái</span>
              <Select value={statusId} onValueChange={setStatusId}>
                <SelectTrigger aria-label="Chọn trạng thái">
                  <SelectValue placeholder="—" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={NONE}>Không chọn</SelectItem>
                  {statuses.map((c) => (
                    <SelectItem key={c.id} value={String(c.id)}>
                      {c.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1">
              <span className="text-xs font-medium text-muted-foreground">Loại</span>
              <Select value={typeId} onValueChange={setTypeId}>
                <SelectTrigger aria-label="Chọn loại dự án">
                  <SelectValue placeholder="—" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={NONE}>Không chọn</SelectItem>
                  {types.map((c) => (
                    <SelectItem key={c.id} value={String(c.id)}>
                      {c.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1">
              <span className="text-xs font-medium text-muted-foreground">Quy mô</span>
              <Select value={sizeId} onValueChange={setSizeId}>
                <SelectTrigger aria-label="Chọn quy mô">
                  <SelectValue placeholder="—" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={NONE}>Không chọn</SelectItem>
                  {sizes.map((c) => (
                    <SelectItem key={c.id} value={String(c.id)}>
                      {c.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1">
              <span className="text-xs font-medium text-muted-foreground">Ưu tiên</span>
              <Select value={priorityId} onValueChange={setPriorityId}>
                <SelectTrigger aria-label="Chọn mức ưu tiên">
                  <SelectValue placeholder="—" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={NONE}>Không chọn</SelectItem>
                  {priorities.map((c) => (
                    <SelectItem key={c.id} value={String(c.id)}>
                      {c.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-3 border-t border-border pt-3">
            <div className="space-y-1">
              <label htmlFor="prj-folder" className="text-xs font-medium text-muted-foreground">
                Thư mục dự án trên máy
              </label>
              <div className="flex gap-2">
                <Input
                  id="prj-folder"
                  value={folderPath}
                  onChange={(e) => setFolderPath(e.target.value)}
                  placeholder="D:\Tu-hoc\project\..."
                  className="font-mono text-xs"
                />
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="h-8 shrink-0"
                  onClick={() => void handleBrowseFolder()}
                >
                  <FolderOpen className="h-3.5 w-3.5" />
                  <span>Chọn</span>
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="space-y-1">
                <label htmlFor="prj-progress" className="text-xs font-medium text-muted-foreground">
                  Tiến độ (%)
                </label>
                <div className="relative flex items-center">
                  <Input
                    id="prj-progress"
                    type="text"
                    inputMode="numeric"
                    maxLength={3}
                    value={progress}
                    onChange={(e) => {
                      const digits = e.target.value.replace(/\D/g, '');
                      if (digits === '') {
                        setProgress('');
                        return;
                      }
                      const clamped = Math.min(100, Number(digits));
                      setProgress(String(clamped));
                    }}
                    onBlur={() => {
                      if (progress === '') setProgress('0');
                    }}
                    placeholder="0"
                    className="pr-7 text-xs font-medium tabular-nums"
                  />
                  <span className="pointer-events-none absolute right-2.5 text-xs text-muted-foreground">
                    %
                  </span>
                </div>
              </div>

              <div className="space-y-1">
                <label htmlFor="prj-deadline" className="text-xs font-medium text-muted-foreground">
                  Hạn hoàn thành
                </label>
                <DatePicker
                  id="prj-deadline"
                  value={deadline}
                  onChange={setDeadline}
                  placeholder="dd/mm/yyyy"
                />
              </div>

              <div className="space-y-1">
                <label htmlFor="prj-tech" className="text-xs font-medium text-muted-foreground">
                  Công nghệ sử dụng
                </label>
                <Input
                  id="prj-tech"
                  value={techInput}
                  onChange={(e) => setTechInput(e.target.value)}
                  placeholder="Electron, React, SQLite"
                  className="text-xs"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label htmlFor="prj-repo" className="text-xs font-medium text-muted-foreground">
                Liên kết dự án (GitHub / GitLab)
              </label>
              <Input
                id="prj-repo"
                value={repoUrl}
                onChange={(e) => {
                  setRepoUrl(e.target.value);
                  if (fieldErrors.repoUrl) setFieldErrors((p) => ({ ...p, repoUrl: undefined }));
                }}
                aria-invalid={Boolean(fieldErrors.repoUrl)}
                placeholder="https://github.com/..."
                className={fieldErrors.repoUrl ? 'border-destructive text-xs focus-visible:border-destructive focus-visible:ring-destructive/30' : 'text-xs'}
              />
              <FieldError message={fieldErrors.repoUrl} />
            </div>

            <div className="space-y-1">
              <label htmlFor="prj-desc" className="text-xs font-medium text-muted-foreground">
                Mô tả ngắn
              </label>
              <textarea
                id="prj-desc"
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Ghi chú phạm vi hoặc mục tiêu chính..."
                className="w-full rounded-md border border-input bg-background px-2.5 py-1.5 text-sm text-foreground placeholder:text-muted-foreground/80 focus-visible:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/30"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 border-t border-border pt-3">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => onOpenChange(false)}
            >
              Hủy
            </Button>
            <Button type="submit" size="sm" disabled={submitting}>
              {submitting ? 'Đang lưu...' : editingProject ? 'Lưu thay đổi' : 'Tạo dự án'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
