import { useEffect, useState, type FormEvent } from 'react';
import { FolderOpen } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@renderer/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle
} from '@renderer/components/ui/dialog';
import { Input } from '@renderer/components/ui/input';
import { useProjectStore } from '@renderer/stores/use-project-store';
import { createProjectSchema } from '@shared/schemas/project.schema';
import type { ProjectDto } from '@shared/types/project';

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

  const types = categories.filter((c) => c.group === 'type');
  const sizes = categories.filter((c) => c.group === 'size');
  const statuses = categories.filter((c) => c.group === 'status');
  const priorities = categories.filter((c) => c.group === 'priority');
  const defaultStatusId = statuses.find((s) => s.name === 'Đang làm')?.id ?? statuses[0]?.id ?? null;

  const [name, setName] = useState('');
  const [nextStep, setNextStep] = useState('');
  const [statusId, setStatusId] = useState<string>('');
  const [typeId, setTypeId] = useState<string>('');
  const [sizeId, setSizeId] = useState<string>('');
  const [priorityId, setPriorityId] = useState<string>('');
  const [progress, setProgress] = useState('0');
  const [folderPath, setFolderPath] = useState('');
  const [repoUrl, setRepoUrl] = useState('');
  const [deadline, setDeadline] = useState('');
  const [techInput, setTechInput] = useState('');
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!open) return;
    if (editingProject) {
      setName(editingProject.name);
      setNextStep(editingProject.nextStep ?? '');
      setStatusId(editingProject.statusId ? String(editingProject.statusId) : '');
      setTypeId(editingProject.typeId ? String(editingProject.typeId) : '');
      setSizeId(editingProject.sizeId ? String(editingProject.sizeId) : '');
      setPriorityId(editingProject.priorityId ? String(editingProject.priorityId) : '');
      setProgress(String(editingProject.progress));
      setFolderPath(editingProject.folderPath ?? '');
      setRepoUrl(editingProject.repoUrl ?? '');
      setDeadline(editingProject.deadline ?? '');
      setTechInput(editingProject.techStack.join(', '));
      setDescription(editingProject.description ?? '');
    } else {
      setName('');
      setNextStep('');
      setStatusId(defaultStatusId ? String(defaultStatusId) : '');
      setTypeId(types[0]?.id ? String(types[0].id) : '');
      setSizeId(sizes[0]?.id ? String(sizes[0].id) : '');
      setPriorityId(priorities[1]?.id ? String(priorities[1].id) : '');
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
    if (res.ok && res.data) {
      setFolderPath(res.data);
    }
  };

  const handleSubmit = async (e: FormEvent): Promise<void> => {
    e.preventDefault();
    const techStack = techInput
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const candidate = {
      name,
      nextStep: nextStep || null,
      statusId: statusId ? Number(statusId) : null,
      typeId: typeId ? Number(typeId) : null,
      sizeId: sizeId ? Number(sizeId) : null,
      priorityId: priorityId ? Number(priorityId) : null,
      progress: Number(progress) || 0,
      folderPath: folderPath || null,
      repoUrl: repoUrl || null,
      deadline: deadline || null,
      description: description || null,
      techStack
    };

    const parsed = createProjectSchema.safeParse(candidate);
    if (!parsed.success) {
      toast.error(parsed.error.issues[0]?.message ?? 'Dữ liệu không hợp lệ');
      return;
    }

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
        toast.warning('Đã lưu dự án, nhưng số dự án Đang làm đang vượt giới hạn WIP.');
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

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {editingProject ? `Sửa dự án ${editingProject.code}` : 'Tạo dự án mới'}
          </DialogTitle>
          <DialogDescription>
            Chỉ cần nhập tên dự án và bước tiếp theo để bắt đầu nhanh trong dưới 30 giây.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={(e) => void handleSubmit(e)} className="space-y-3.5">
          <div className="space-y-1">
            <label htmlFor="prj-name" className="text-xs font-medium text-foreground">
              Tên dự án *
            </label>
            <Input
              id="prj-name"
              required
              autoFocus
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ví dụ: ProjectHub Desktop"
            />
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

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="space-y-1">
              <label htmlFor="prj-status" className="text-xs font-medium text-muted-foreground">
                Trạng thái
              </label>
              <select
                id="prj-status"
                value={statusId}
                onChange={(e) => setStatusId(e.target.value)}
                className="h-9 w-full rounded-md border border-input bg-background px-2 text-sm"
              >
                <option value="">—</option>
                {statuses.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label htmlFor="prj-type" className="text-xs font-medium text-muted-foreground">
                Loại
              </label>
              <select
                id="prj-type"
                value={typeId}
                onChange={(e) => setTypeId(e.target.value)}
                className="h-9 w-full rounded-md border border-input bg-background px-2 text-sm"
              >
                <option value="">—</option>
                {types.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label htmlFor="prj-size" className="text-xs font-medium text-muted-foreground">
                Quy mô
              </label>
              <select
                id="prj-size"
                value={sizeId}
                onChange={(e) => setSizeId(e.target.value)}
                className="h-9 w-full rounded-md border border-input bg-background px-2 text-sm"
              >
                <option value="">—</option>
                {sizes.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label htmlFor="prj-priority" className="text-xs font-medium text-muted-foreground">
                Ưu tiên
              </label>
              <select
                id="prj-priority"
                value={priorityId}
                onChange={(e) => setPriorityId(e.target.value)}
                className="h-9 w-full rounded-md border border-input bg-background px-2 text-sm"
              >
                <option value="">—</option>
                {priorities.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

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
              <Button type="button" variant="outline" onClick={() => void handleBrowseFolder()}>
                <FolderOpen className="h-4 w-4" />
                <span>Chọn</span>
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="space-y-1">
              <label htmlFor="prj-progress" className="text-xs font-medium text-muted-foreground">
                Tiến độ (%)
              </label>
              <Input
                id="prj-progress"
                type="number"
                min={0}
                max={100}
                value={progress}
                onChange={(e) => setProgress(e.target.value)}
              />
            </div>

            <div className="space-y-1">
              <label htmlFor="prj-deadline" className="text-xs font-medium text-muted-foreground">
                Deadline
              </label>
              <Input
                id="prj-deadline"
                type="date"
                value={deadline}
                onChange={(e) => setDeadline(e.target.value)}
              />
            </div>

            <div className="space-y-1">
              <label htmlFor="prj-tech" className="text-xs font-medium text-muted-foreground">
                Tech stack (phân cách bằng dấu phẩy)
              </label>
              <Input
                id="prj-tech"
                value={techInput}
                onChange={(e) => setTechInput(e.target.value)}
                placeholder="Electron, React, SQLite"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label htmlFor="prj-repo" className="text-xs font-medium text-muted-foreground">
              Link Repo (GitHub / GitLab)
            </label>
            <Input
              id="prj-repo"
              value={repoUrl}
              onChange={(e) => setRepoUrl(e.target.value)}
              placeholder="https://github.com/..."
            />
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
              className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Hủy
            </Button>
            <Button type="submit" disabled={submitting}>
              {submitting ? 'Đang lưu...' : editingProject ? 'Lưu thay đổi' : 'Tạo dự án'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

