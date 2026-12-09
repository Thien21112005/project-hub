import { useEffect, useState, type FormEvent } from 'react';
import { CheckCircle2, FolderOpen, Plus, Trash2, XCircle } from 'lucide-react';
import { toast } from 'sonner';
import { PageHeader } from '@renderer/components/layout/PageHeader';
import { Button } from '@renderer/components/ui/button';
import { Input } from '@renderer/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@renderer/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@renderer/components/ui/tabs';
import { useProjectStore } from '@renderer/stores/use-project-store';
import type { CategoryGroup, SettingMap } from '@shared/types/project';

const GROUP_LABELS: Record<CategoryGroup, string> = {
  type: 'Loại dự án',
  status: 'Trạng thái',
  size: 'Quy mô',
  priority: 'Ưu tiên'
};

const COLOR_SWATCHES = ['#2563EB', '#0EA5E9', '#16A34A', '#D97706', '#DC2626', '#64748B'];

export function SettingsPage(): JSX.Element {
  const launchers = useProjectStore((s) => s.launchers);
  const categories = useProjectStore((s) => s.categories);
  const settings = useProjectStore((s) => s.settings);
  const refreshAll = useProjectStore((s) => s.refreshAll);

  // Launcher form
  const [launcherName, setLauncherName] = useState('');
  const [launcherExe, setLauncherExe] = useState('');
  const [launcherArgs, setLauncherArgs] = useState('{path}');

  // Category form
  const [catGroup, setCatGroup] = useState<CategoryGroup>('type');
  const [catName, setCatName] = useState('');
  const [catColor, setCatColor] = useState('#2563EB');

  // General form — synced whenever settings load from SQLite
  const [wipLimit, setWipLimit] = useState(String(settings.wipLimit));
  const [staleDays, setStaleDays] = useState(String(settings.staleDays));
  const [theme, setTheme] = useState<SettingMap['theme']>(settings.theme);

  useEffect(() => {
    setWipLimit(String(settings.wipLimit));
    setStaleDays(String(settings.staleDays));
    setTheme(settings.theme);
  }, [settings]);

  const handleBrowseExe = async (): Promise<void> => {
    const res = await window.projectHub.dialog.selectFile([
      { name: 'Executable', extensions: ['exe', 'cmd', 'bat'] }
    ]);
    if (res.ok && res.data) setLauncherExe(res.data);
  };

  const handleAddLauncher = async (e: FormEvent): Promise<void> => {
    e.preventDefault();
    const res = await window.projectHub.launchers.upsert({
      name: launcherName,
      exePath: launcherExe,
      argsTemplate: launcherArgs || '{path}'
    });
    if (res.ok) {
      toast.success(`Đã lưu launcher ${res.data.name}`);
      setLauncherName('');
      setLauncherExe('');
      setLauncherArgs('{path}');
      await refreshAll();
    } else {
      toast.error(res.error.message);
    }
  };

  const handleRemoveLauncher = async (id: number): Promise<void> => {
    const res = await window.projectHub.launchers.remove(id);
    if (res.ok) {
      toast.success('Đã xóa launcher');
      await refreshAll();
    }
  };

  const handleAddCategory = async (e: FormEvent): Promise<void> => {
    e.preventDefault();
    const res = await window.projectHub.categories.create({
      group: catGroup,
      name: catName,
      color: catColor
    });
    if (res.ok) {
      toast.success(`Đã thêm danh mục ${res.data.name}`);
      setCatName('');
      await refreshAll();
    } else {
      toast.error(res.error.message);
    }
  };

  const handleRemoveCategory = async (id: number): Promise<void> => {
    const res = await window.projectHub.categories.remove(id);
    if (res.ok) {
      toast.success('Đã xóa danh mục');
      await refreshAll();
    }
  };

  const handleSaveGeneral = async (e: FormEvent): Promise<void> => {
    e.preventDefault();
    const res = await window.projectHub.settings.update({
      wipLimit: Number(wipLimit) || 3,
      staleDays: Number(staleDays) || 7,
      theme
    });
    if (res.ok) {
      toast.success('Đã lưu cài đặt chung');
      await refreshAll();
    } else {
      toast.error(res.error.message);
    }
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <PageHeader
        title="Cài đặt"
        description="Thiết lập ứng dụng mở dự án, danh mục phân loại, giới hạn làm song song và giao diện."
      />

      <main className="flex-1 overflow-y-auto px-6 pb-6 pt-2">
        <Tabs defaultValue="launchers" className="w-full">
          <TabsList>
            <TabsTrigger value="launchers">Ứng dụng mở ({launchers.length})</TabsTrigger>
            <TabsTrigger value="categories">Danh mục ({categories.length})</TabsTrigger>
            <TabsTrigger value="general">Cài đặt chung</TabsTrigger>
          </TabsList>

          <TabsContent value="launchers" className="space-y-4">
            <div className="divide-y divide-border rounded-lg border border-border bg-card">
              {launchers.map((launcher) => (
                <div
                  key={launcher.id}
                  className="flex flex-wrap items-center justify-between gap-3 px-4 py-3"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium">{launcher.name}</span>
                      {launcher.pathExists ? (
                        <span className="inline-flex items-center gap-1 text-xs text-emerald-600 dark:text-emerald-400">
                          <CheckCircle2 className="h-3.5 w-3.5" /> Sẵn sàng
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-xs text-warning">
                          <XCircle className="h-3.5 w-3.5" /> Không tìm thấy file
                        </span>
                      )}
                    </div>
                    <p className="mt-0.5 truncate font-mono text-xs text-muted-foreground">
                      {launcher.exePath}
                    </p>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8"
                    aria-label={`Xóa launcher ${launcher.name}`}
                    onClick={() => void handleRemoveLauncher(launcher.id)}
                  >
                    <Trash2 className="h-4 w-4 text-muted-foreground hover:text-destructive" />
                  </Button>
                </div>
              ))}
            </div>

            <form
              onSubmit={(e) => void handleAddLauncher(e)}
              className="space-y-3 rounded-lg border border-border bg-card p-4"
            >
              <h3 className="text-sm font-semibold">Thêm ứng dụng mở dự án</h3>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <Input
                  required
                  placeholder="Tên ứng dụng (VD: VS Code, IntelliJ)"
                  value={launcherName}
                  onChange={(e) => setLauncherName(e.target.value)}
                />
                <div className="flex gap-1.5 sm:col-span-2">
                  <Input
                    required
                    placeholder="Chọn file chương trình trên máy"
                    value={launcherExe}
                    onChange={(e) => setLauncherExe(e.target.value)}
                    className="font-mono text-xs"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="h-8 shrink-0"
                    onClick={() => void handleBrowseExe()}
                  >
                    <FolderOpen className="h-3.5 w-3.5" />
                    <span>Chọn</span>
                  </Button>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <Input
                  placeholder="Tham số mở thư mục (mặc định {path})"
                  value={launcherArgs}
                  onChange={(e) => setLauncherArgs(e.target.value)}
                  className="max-w-xs font-mono text-xs"
                />
                <Button type="submit" size="sm" className="h-8 text-xs">
                  <Plus className="h-3.5 w-3.5" />
                  <span>Lưu ứng dụng</span>
                </Button>
              </div>
            </form>
          </TabsContent>

          <TabsContent value="categories" className="space-y-4">
            <form
              onSubmit={(e) => void handleAddCategory(e)}
              className="flex flex-wrap items-center gap-2.5 rounded-lg border border-border bg-card p-4"
            >
              <div className="w-[150px]">
                <Select
                  value={catGroup}
                  onValueChange={(v) => setCatGroup(v as CategoryGroup)}
                >
                  <SelectTrigger aria-label="Chọn nhóm danh mục">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {(Object.keys(GROUP_LABELS) as CategoryGroup[]).map((g) => (
                      <SelectItem key={g} value={g}>
                        {GROUP_LABELS[g]}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <Input
                required
                placeholder="Tên giá trị mới..."
                value={catName}
                onChange={(e) => setCatName(e.target.value)}
                className="min-w-[200px] flex-1"
              />

              <div className="flex items-center gap-1">
                {COLOR_SWATCHES.map((hex) => (
                  <button
                    key={hex}
                    type="button"
                    aria-label={`Chọn màu ${hex}`}
                    onClick={() => setCatColor(hex)}
                    className={`h-6 w-6 rounded-full border-2 transition-transform ${
                      catColor === hex ? 'scale-110 border-foreground' : 'border-transparent'
                    }`}
                    style={{ backgroundColor: hex }}
                  />
                ))}
              </div>

              <Button type="submit" size="sm" className="h-8 text-xs">
                <Plus className="h-3.5 w-3.5" />
                <span>Thêm</span>
              </Button>
            </form>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 2xl:grid-cols-4">
              {(Object.keys(GROUP_LABELS) as CategoryGroup[]).map((group) => (
                <div key={group} className="rounded-lg border border-border bg-card p-4">
                  <h3 className="mb-2.5 text-xs font-semibold text-muted-foreground">
                    {GROUP_LABELS[group]}
                  </h3>
                  <div className="divide-y divide-border/60">
                    {categories
                      .filter((c) => c.group === group)
                      .map((item) => (
                        <div
                          key={item.id}
                          className="flex items-center justify-between py-1.5 text-sm"
                        >
                          <div className="flex items-center gap-2">
                            <span
                              className="h-2.5 w-2.5 rounded-full"
                              style={{ backgroundColor: item.color }}
                            />
                            <span className="text-xs font-medium">{item.name}</span>
                          </div>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7"
                            aria-label={`Xóa ${item.name}`}
                            onClick={() => void handleRemoveCategory(item.id)}
                          >
                            <Trash2 className="h-3.5 w-3.5 text-muted-foreground hover:text-destructive" />
                          </Button>
                        </div>
                      ))}
                  </div>
                </div>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="general">
            <form
              onSubmit={(e) => void handleSaveGeneral(e)}
              className="max-w-xl space-y-4 rounded-xl border border-border bg-card p-5"
            >
              <div className="space-y-1">
                <label htmlFor="set-wip" className="text-xs font-medium text-foreground">
                  Số dự án làm cùng lúc tối đa (khuyến nghị)
                </label>
                <Input
                  id="set-wip"
                  type="number"
                  min={1}
                  max={50}
                  value={wipLimit}
                  onChange={(e) => setWipLimit(e.target.value)}
                  className="font-mono text-xs"
                />
              </div>

              <div className="space-y-1">
                <label htmlFor="set-stale" className="text-xs font-medium text-foreground">
                  Số ngày chưa cập nhật để nhắc nhở
                </label>
                <Input
                  id="set-stale"
                  type="number"
                  min={1}
                  max={365}
                  value={staleDays}
                  onChange={(e) => setStaleDays(e.target.value)}
                  className="font-mono text-xs"
                />
              </div>

              <div className="space-y-1">
                <span className="text-xs font-medium text-foreground">Giao diện</span>
                <Select
                  value={theme}
                  onValueChange={(v) => setTheme(v as SettingMap['theme'])}
                >
                  <SelectTrigger aria-label="Chọn giao diện Sáng hoặc Tối">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="system">Theo hệ thống</SelectItem>
                    <SelectItem value="light">Sáng</SelectItem>
                    <SelectItem value="dark">Tối</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <Button type="submit" size="sm" className="h-8 text-xs">
                Lưu cài đặt
              </Button>
            </form>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
