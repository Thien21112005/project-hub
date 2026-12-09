import { useState } from 'react';
import { FileSpreadsheet } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@renderer/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle
} from '@renderer/components/ui/dialog';
import { useProjectStore } from '@renderer/stores/use-project-store';
import type { ExcelImportPreview } from '@shared/types/project';

interface ExcelImportDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ExcelImportDialog({ open, onOpenChange }: ExcelImportDialogProps): JSX.Element {
  const refreshAll = useProjectStore((s) => s.refreshAll);
  const [filePath, setFilePath] = useState<string | null>(null);
  const [preview, setPreview] = useState<ExcelImportPreview | null>(null);
  const [busy, setBusy] = useState(false);

  const handleSelectFile = async (): Promise<void> => {
    const picked = await window.projectHub.dialog.selectFile([
      { name: 'Excel Workbook', extensions: ['xlsx'] }
    ]);
    if (!picked.ok || !picked.data) return;

    setFilePath(picked.data);
    setBusy(true);
    try {
      const res = await window.projectHub.importExport.previewExcel(picked.data);
      if (res.ok) {
        setPreview(res.data);
      } else {
        toast.error(res.error.message);
        setPreview(null);
      }
    } finally {
      setBusy(false);
    }
  };

  const handleConfirmImport = async (): Promise<void> => {
    if (!filePath) return;
    setBusy(true);
    try {
      const res = await window.projectHub.importExport.importExcel(filePath);
      if (!res.ok) {
        toast.error(res.error.message);
        return;
      }
      toast.success(
        `Import xong: ${res.data.imported} dự án mới, bỏ qua ${res.data.skipped} mã trùng.`
      );
      await refreshAll();
      setFilePath(null);
      setPreview(null);
      onOpenChange(false);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Nhập danh sách dự án từ Excel</DialogTitle>
          <DialogDescription>
            Chọn file Excel theo dõi dự án của bạn. Hệ thống sẽ kiểm tra trước và tự động bỏ qua các
            dự án đã có sẵn.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <Button type="button" variant="outline" onClick={() => void handleSelectFile()} disabled={busy}>
              <FileSpreadsheet className="h-4 w-4" />
              <span>Chọn file .xlsx</span>
            </Button>
            {filePath ? (
              <span className="truncate font-mono text-xs text-muted-foreground" title={filePath}>
                {filePath}
              </span>
            ) : null}
          </div>

          {preview ? (
            <div className="space-y-2 rounded-lg border border-border bg-background p-4 text-sm">
              <div className="grid grid-cols-3 gap-2 font-mono text-xs">
                <div>
                  Tổng dòng: <strong>{preview.totalRows}</strong>
                </div>
                <div className="text-emerald-600 dark:text-emerald-400">
                  Hợp lệ: <strong>{preview.validRows}</strong>
                </div>
                <div className="text-warning">
                  Trùng mã: <strong>{preview.duplicateCodes.length}</strong>
                </div>
              </div>
              {preview.errors.length > 0 ? (
                <div className="max-h-28 overflow-y-auto border-t border-border pt-2 text-xs text-destructive">
                  {preview.errors.map((err) => (
                    <div key={`${err.row}-${err.reason}`}>
                      Dòng {err.row}: {err.reason}
                    </div>
                  ))}
                </div>
              ) : null}
            </div>
          ) : null}

          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Đóng
            </Button>
            <Button
              type="button"
              disabled={busy || !preview || preview.validRows === 0}
              onClick={() => void handleConfirmImport()}
            >
              {busy ? 'Đang xử lý...' : `Nhập ${preview?.validRows ?? 0} dự án`}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

