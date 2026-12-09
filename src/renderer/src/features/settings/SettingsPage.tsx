import { useEffect, useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  CheckCircle2,
  FolderOpen,
  Monitor,
  Moon,
  Plus,
  Sun,
  Terminal,
  Trash2,
  XCircle
} from 'lucide-react';
import { toast } from 'sonner';
import { EmptyState } from '@renderer/components/common/EmptyState';
import { PageHeader } from '@renderer/components/layout/PageHeader';
import { Button } from '@renderer/components/ui/button';
import { FieldError } from '@renderer/components/ui/field-error';
import { Input } from '@renderer/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@renderer/components/ui/select';
import { cn } from '@renderer/lib/utils';
import { useProjectStore } from '@renderer/stores/use-project-store';
import type { CategoryGroup, LauncherDto, SettingMap } from '@shared/types/project';

type SettingsTab = 'launchers' | 'categories' | 'general';

const GROUP_LABELS: Record<CategoryGroup, string> = {
  type: 'Loại dự án',
  status: 'Trạng thái',
  size: 'Quy mô',
  priority: 'Ưu tiên'
};

const COLOR_SWATCHES = ['#C2410C', '#0F8B7D', '#2563EB', '#7C3AED', '#D97706', '#DC2626', '#64748B'];

const THEME_OPTIONS: {
  value: SettingMap['theme'];
  label: string;
  desc: string;
  icon: typeof Sun;
}[] = [
  { value: 'light', label: 'Sáng', desc: 'Nền giấy ấm, dễ đọc ban ngày', icon: Sun },
  { value: 'dark', label: 'Tối', desc: 'Nền tối dịu mắt khi làm đêm', icon: Moon },
  { value: 'system', label: 'Theo máy', desc: 'Tự đồng bộ theo Windows', icon: Monitor }
];

export function SettingsPage(): JSX.Element {
  const launchers = useProjectStore((s) => s.launchers);
  const categories = useProjectStore((s) => s.categories);
  const settings = useProjectStore((s) => s.settings);
  const refreshAll = useProjectStore((s) => s.refreshAll);

  const [activeTab, setActiveTab] = useState<SettingsTab>('launchers');

  // Launcher form
  const [launcherName, setLauncherName] = useState('');
  const [launcherExe, setLauncherExe] = useState('');
  const [launcherArgs, setLauncherArgs] = useState('{path}');
  const [showFirstLauncherForm, setShowFirstLauncherForm] = useState(false);
  const [launcherErrors, setLauncherErrors] = useState<{ name?: string; exePath?: string }>({});

  // Category form
  const [catGroup, setCatGroup] = useState<CategoryGroup>('type');
  const [catName, setCatName] = useState('');
  const [catColor, setCatColor] = useState('#C2410C');
  const [catError, setCatError] = useState<string | undefined>(undefined);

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
      { name: 'Chương trình Windows', extensions: ['exe', 'cmd', 'bat'] }
    ]);
    if (res.ok && res.data) setLauncherExe(res.data);
  };

  const handleRelocateLauncher = async (launcher: LauncherDto): Promise<void> => {
    const picked = await window.projectHub.dialog.selectFile([
      { name: 'Chương trình Windows', extensions: ['exe', 'cmd', 'bat'] }
    ]);
    if (!picked.ok || !picked.data) return;
    const res = await window.projectHub.launchers.upsert({
      id: launcher.id,
      name: launcher.name,
      exePath: picked.data,
      argsTemplate: launcher.argsTemplate,
      icon: launcher.icon,
      isDefault: launcher.isDefault
    });
    if (res.ok) {
      toast.success(`Đã cập nhật đường dẫn cho ${launcher.name}`);
      await refreshAll();
    } else {
      toast.error(res.error.message);
    }
  };

  const handleAddLauncher = async (e: FormEvent): Promise<void> => {
    e.preventDefault();
    const errs: { name?: string; exePath?: string } = {};
    if (!launcherName.trim()) errs.name = 'Vui lòng nhập tên hiển thị của ứng dụng';
    if (!launcherExe.trim()) errs.exePath = 'Vui lòng chọn đường dẫn file chương trình';
    if (errs.name || errs.exePath) {
      setLauncherErrors(errs);
      return;
    }
    setLauncherErrors({});
    const res = await window.projectHub.launchers.upsert({
      name: launcherName,
      exePath: launcherExe,
      argsTemplate: launcherArgs || '{path}'
    });
    if (res.ok) {
      toast.success(`Đã lưu ứng dụng ${res.data.name}`);
      setLauncherName('');
      setLauncherExe('');
      setLauncherArgs('{path}');
      setShowFirstLauncherForm(false);
      await refreshAll();
    } else {
      toast.error(res.error.message);
    }
  };

  const handleRemoveLauncher = async (id: number): Promise<void> => {
    const res = await window.projectHub.launchers.remove(id);
    if (res.ok) {
      toast.success('Đã xóa ứng dụng');
      await refreshAll();
    }
  };

  const handleAddCategory = async (e: FormEvent): Promise<void> => {
    e.preventDefault();
    if (!catName.trim()) {
      setCatError('Vui lòng nhập tên danh mục trước khi thêm');
      return;
    }
    setCatError(undefined);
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
      wipLimit: Math.max(1, Math.min(50, Number(wipLimit) || 3)),
      staleDays: Math.max(1, Math.min(365, Number(staleDays) || 7)),
      theme
    });
    if (res.ok) {
      toast.success('Đã lưu cài đặt chung');
      await refreshAll();
    } else {
      toast.error(res.error.message);
    }
  };

  const tabs: { id: SettingsTab; label: string; count?: number }[] = [
    { id: 'launchers', label: 'Ứng dụng mở', count: launchers.length },
    { id: 'categories', label: 'Danh mục', count: categories.length },
    { id: 'general', label: 'Cài đặt chung' }
  ];

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <PageHeader
        title="Cài đặt"
        description="Thiết lập ứng dụng mở dự án, danh mục phân loại, giới hạn làm song song và giao diện."
      />

      {/* Unified Architectural Sliding-Underline Tab Rail */}
      <div
        role="tablist"
        aria-label="Mục cài đặt"
        className="flex items-center gap-1 border-b border-border px-6"
      >
        {tabs.map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                'relative flex h-10 items-center gap-2 px-3 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring',
                active
                  ? 'font-semibold text-foreground'
                  : 'text-muted-foreground hover:text-foreground'
              )}
            >
              <span>{tab.label}</span>
              {tab.count !== undefined ? (
                <span className="rounded-md bg-secondary px-1.5 py-0.5 text-[11px] font-semibold tabular-nums text-muted-foreground">
                  {tab.count}
                </span>
              ) : null}
              {active ? (
                <motion.span
                  layoutId="settings-tab-underline"
                  transition={{ type: 'spring', stiffness: 480, damping: 36 }}
                  className="absolute inset-x-1.5 bottom-0 h-[2.5px] rounded-full bg-primary"
                />
              ) : null}
            </button>
          );
        })}
      </div>

      <main className="flex-1 overflow-y-auto p-6">
        <AnimatePresence mode="wait">
          {activeTab === 'launchers' ? (
            <motion.div
              key="launchers"
              initial={{ opacity: 0, x: 18 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -14 }}
              transition={{ type: 'spring', stiffness: 380, damping: 32 }}
            >
              <AnimatePresence mode="wait">
                {launchers.length === 0 && !showFirstLauncherForm ? (
                  <motion.div
                    key="launchers-empty"
                    initial={{ opacity: 0, scale: 0.97, y: 10 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.97, y: -8 }}
                    transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                    className="mx-auto max-w-xl py-8"
                  >
                    <EmptyState
                      icon={<Terminal className="h-5 w-5 text-primary" />}
                      title="Chưa có ứng dụng mở dự án nào"
                      description="Thêm các công cụ bạn hay dùng (VS Code, Antigravity, IntelliJ, Terminal...) để mở nhanh thư mục dự án chỉ với 1 lần nhấn."
                      action={
                        <Button
                          type="button"
                          size="sm"
                          onClick={() => setShowFirstLauncherForm(true)}
                        >
                          <Plus className="h-4 w-4" />
                          <span>Thêm ứng dụng đầu tiên</span>
                        </Button>
                      }
                    />
                  </motion.div>
                ) : launchers.length === 0 && showFirstLauncherForm ? (
                  <motion.div
                    key="launchers-first-form"
                    initial={{ opacity: 0, scale: 0.97, y: 12 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.97, y: -8 }}
                    transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                    className="mx-auto max-w-xl"
                  >
                    <form
                      noValidate
                      onSubmit={(e) => void handleAddLauncher(e)}
                      className="space-y-4 rounded-xl border border-border bg-card p-6 shadow-sm"
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <h2 className="text-sm font-semibold text-foreground">
                            Thêm ứng dụng mở dự án đầu tiên
                          </h2>
                          <p className="mt-0.5 text-xs text-muted-foreground">
                            Sau khi lưu, danh sách ứng dụng sẽ xuất hiện bên cạnh để bạn quản lý.
                          </p>
                        </div>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          className="h-7 text-xs"
                          onClick={() => {
                            setLauncherErrors({});
                            setShowFirstLauncherForm(false);
                          }}
                        >
                          Hủy
                        </Button>
                      </div>

                      <div className="space-y-1.5">
                        <label htmlFor="ln-name" className="text-xs font-medium text-foreground">
                          Tên hiển thị <span className="text-destructive">*</span>
                        </label>
                        <Input
                          id="ln-name"
                          autoFocus
                          placeholder="VD: VS Code, Antigravity, IntelliJ IDEA..."
                          value={launcherName}
                          onChange={(e) => {
                            setLauncherName(e.target.value);
                            if (launcherErrors.name) {
                              setLauncherErrors((p) => ({ ...p, name: undefined }));
                            }
                          }}
                          className={launcherErrors.name ? 'border-destructive focus-visible:border-destructive focus-visible:ring-destructive/30' : undefined}
                        />
                        <FieldError message={launcherErrors.name} />
                      </div>

                      <div className="space-y-1.5">
                        <label htmlFor="ln-exe" className="text-xs font-medium text-foreground">
                          Đường dẫn file chương trình <span className="text-destructive">*</span>
                        </label>
                        <div className="flex gap-2">
                          <Input
                            id="ln-exe"
                            placeholder="Chọn file .exe trên máy..."
                            value={launcherExe}
                            onChange={(e) => {
                              setLauncherExe(e.target.value);
                              if (launcherErrors.exePath) {
                                setLauncherErrors((p) => ({ ...p, exePath: undefined }));
                              }
                            }}
                            className={launcherErrors.exePath ? 'border-destructive text-xs focus-visible:border-destructive focus-visible:ring-destructive/30' : 'text-xs'}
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
                        <FieldError message={launcherErrors.exePath} />
                      </div>

                      <div className="space-y-1.5">
                        <label htmlFor="ln-args" className="text-xs font-medium text-foreground">
                          Tham số mở thư mục (tùy chọn)
                        </label>
                        <Input
                          id="ln-args"
                          placeholder="Mặc định: {path}"
                          value={launcherArgs}
                          onChange={(e) => setLauncherArgs(e.target.value)}
                          className="text-xs"
                        />
                        <p className="text-[11px] text-muted-foreground">
                          Giữ nguyên <span className="font-semibold text-foreground">{'{path}'}</span>{' '}
                          để tự động truyền thư mục dự án khi mở.
                        </p>
                      </div>

                      <div className="flex justify-end gap-2 pt-1">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          className="h-8 text-xs"
                          onClick={() => setShowFirstLauncherForm(false)}
                        >
                          Quay lại
                        </Button>
                        <Button type="submit" size="sm" className="h-8 text-xs">
                          <Plus className="h-3.5 w-3.5" />
                          <span>Lưu ứng dụng</span>
                        </Button>
                      </div>
                    </form>
                  </motion.div>
                ) : (
                  <motion.div
                    key="launchers-split"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                    className="grid grid-cols-1 gap-6 xl:grid-cols-12"
                  >
                    {/* Left: Configured Launchers List */}
                    <section className="space-y-3 xl:col-span-7">
                      <h2 className="text-xs font-semibold text-muted-foreground">
                        Danh sách ứng dụng hiện có ({launchers.length})
                      </h2>
                      <div className="divide-y divide-border overflow-hidden rounded-xl border border-border bg-card">
                        <AnimatePresence initial={false}>
                          {launchers.map((launcher) => (
                            <motion.div
                              key={launcher.id}
                              layout
                              initial={{ opacity: 0, y: -8 }}
                              animate={{ opacity: 1, y: 0 }}
                              exit={{ opacity: 0, x: -20, height: 0 }}
                              transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                              className="group flex flex-wrap items-center justify-between gap-3 px-4 py-3.5 transition-colors hover:bg-accent/30"
                            >
                              <div className="min-w-0 flex-1">
                                <div className="flex flex-wrap items-center gap-2">
                                  <span className="text-sm font-semibold text-foreground">
                                    {launcher.name}
                                  </span>
                                  {launcher.pathExists ? (
                                    <span className="inline-flex items-center gap-1 rounded-md bg-teal/15 px-2 py-0.5 text-[11px] font-semibold text-teal">
                                      <CheckCircle2 className="h-3 w-3" /> Sẵn sàng
                                    </span>
                                  ) : (
                                    <span className="inline-flex items-center gap-1 rounded-md bg-warning/15 px-2 py-0.5 text-[11px] font-semibold text-warning">
                                      <XCircle className="h-3 w-3" /> Chưa tìm thấy file
                                    </span>
                                  )}
                                </div>
                                <p
                                  className="mt-1 truncate text-xs text-muted-foreground"
                                  title={launcher.exePath}
                                >
                                  {launcher.exePath}
                                </p>
                              </div>

                              <div className="flex shrink-0 items-center gap-1.5">
                                <Button
                                  type="button"
                                  variant="outline"
                                  size="sm"
                                  className="h-7 px-2.5 text-xs"
                                  onClick={() => void handleRelocateLauncher(launcher)}
                                >
                                  <FolderOpen className="h-3.5 w-3.5" />
                                  <span>Đổi đường dẫn</span>
                                </Button>
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="icon"
                                  className="h-7 w-7 opacity-60 transition-opacity group-hover:opacity-100"
                                  aria-label={`Xóa ứng dụng ${launcher.name}`}
                                  onClick={() => void handleRemoveLauncher(launcher.id)}
                                >
                                  <Trash2 className="h-3.5 w-3.5 text-muted-foreground hover:text-destructive" />
                                </Button>
                              </div>
                            </motion.div>
                          ))}
                        </AnimatePresence>
                      </div>
                    </section>

                    {/* Right: Add More Launcher Form */}
                    <section className="space-y-3 xl:col-span-5">
                      <h2 className="text-xs font-semibold text-muted-foreground">
                        Thêm ứng dụng mở dự án mới
                      </h2>
                      <form
                        noValidate
                        onSubmit={(e) => void handleAddLauncher(e)}
                        className="space-y-4 rounded-xl border border-border bg-card p-5"
                      >
                        <div className="space-y-1.5">
                          <label htmlFor="ln-name" className="text-xs font-medium text-foreground">
                            Tên hiển thị <span className="text-destructive">*</span>
                          </label>
                          <Input
                            id="ln-name"
                            placeholder="VD: IntelliJ IDEA, Cursor, WebStorm..."
                            value={launcherName}
                            onChange={(e) => {
                              setLauncherName(e.target.value);
                              if (launcherErrors.name) {
                                setLauncherErrors((p) => ({ ...p, name: undefined }));
                              }
                            }}
                            className={launcherErrors.name ? 'border-destructive focus-visible:border-destructive focus-visible:ring-destructive/30' : undefined}
                          />
                          <FieldError message={launcherErrors.name} />
                        </div>

                        <div className="space-y-1.5">
                          <label htmlFor="ln-exe" className="text-xs font-medium text-foreground">
                            Đường dẫn file chương trình <span className="text-destructive">*</span>
                          </label>
                          <div className="flex gap-2">
                            <Input
                              id="ln-exe"
                              placeholder="Chọn file .exe trên máy..."
                              value={launcherExe}
                              onChange={(e) => {
                                setLauncherExe(e.target.value);
                                if (launcherErrors.exePath) {
                                  setLauncherErrors((p) => ({ ...p, exePath: undefined }));
                                }
                              }}
                              className={launcherErrors.exePath ? 'border-destructive text-xs focus-visible:border-destructive focus-visible:ring-destructive/30' : 'text-xs'}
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
                          <FieldError message={launcherErrors.exePath} />
                        </div>

                        <div className="space-y-1.5">
                          <label htmlFor="ln-args" className="text-xs font-medium text-foreground">
                            Tham số mở thư mục (tùy chọn)
                          </label>
                          <Input
                            id="ln-args"
                            placeholder="Mặc định: {path}"
                            value={launcherArgs}
                            onChange={(e) => setLauncherArgs(e.target.value)}
                            className="text-xs"
                          />
                          <p className="text-[11px] text-muted-foreground">
                            Giữ nguyên{' '}
                            <span className="font-semibold text-foreground">{'{path}'}</span> để tự
                            động truyền thư mục dự án khi mở.
                          </p>
                        </div>

                        <Button type="submit" size="sm" className="h-8 w-full text-xs sm:w-auto">
                          <Plus className="h-3.5 w-3.5" />
                          <span>Lưu ứng dụng</span>
                        </Button>
                      </form>
                    </section>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          ) : null}

          {activeTab === 'categories' ? (
            <motion.div
              key="categories"
              initial={{ opacity: 0, x: 18 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -14 }}
              transition={{ type: 'spring', stiffness: 380, damping: 32 }}
              className="space-y-5"
            >
              <form
                noValidate
                onSubmit={(e) => void handleAddCategory(e)}
                className="space-y-2 rounded-xl border border-border bg-card p-4"
              >
                <div className="flex flex-wrap items-center gap-3">
                  <div className="w-[152px]">
                    <Select value={catGroup} onValueChange={(v) => setCatGroup(v as CategoryGroup)}>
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
                    placeholder="Nhập tên danh mục mới..."
                    value={catName}
                    onChange={(e) => {
                      setCatName(e.target.value);
                      if (catError) setCatError(undefined);
                    }}
                    className={cn(
                      'min-w-[200px] flex-1',
                      catError &&
                        'border-destructive focus-visible:border-destructive focus-visible:ring-destructive/30'
                    )}
                  />

                  <div className="flex items-center gap-1.5" role="radiogroup" aria-label="Chọn màu">
                    {COLOR_SWATCHES.map((hex) => (
                      <button
                        key={hex}
                        type="button"
                        aria-label={`Chọn màu ${hex}`}
                        onClick={() => setCatColor(hex)}
                        className={cn(
                          'h-6 w-6 rounded-full border-2 transition-transform hover:scale-110',
                          catColor === hex ? 'scale-110 border-foreground' : 'border-transparent'
                        )}
                        style={{ backgroundColor: hex }}
                      />
                    ))}
                  </div>

                  <Button type="submit" size="sm" className="h-8 text-xs">
                    <Plus className="h-3.5 w-3.5" />
                    <span>Thêm</span>
                  </Button>
                </div>
                <FieldError message={catError} />
              </form>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2 2xl:grid-cols-4">
                {(Object.keys(GROUP_LABELS) as CategoryGroup[]).map((group) => {
                  const items = categories.filter((c) => c.group === group);
                  return (
                    <div key={group} className="rounded-xl border border-border bg-card p-4">
                      <div className="mb-3 flex items-center justify-between">
                        <h3 className="text-xs font-semibold text-foreground">
                          {GROUP_LABELS[group]}
                        </h3>
                        <span className="rounded bg-secondary px-1.5 py-0.5 text-[11px] font-medium tabular-nums text-muted-foreground">
                          {items.length}
                        </span>
                      </div>
                      <div className="divide-y divide-border/60">
                        {items.length === 0 ? (
                          <p className="py-4 text-center text-xs text-muted-foreground">
                            Chưa có mục nào
                          </p>
                        ) : (
                          items.map((item) => (
                            <div
                              key={item.id}
                              className="group flex items-center justify-between py-2 text-sm"
                            >
                              <div className="flex items-center gap-2.5">
                                <span
                                  className="h-2.5 w-2.5 shrink-0 rounded-full"
                                  style={{ backgroundColor: item.color }}
                                />
                                <span className="text-xs font-medium text-foreground">
                                  {item.name}
                                </span>
                              </div>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-7 w-7 opacity-35 transition-opacity group-hover:opacity-100"
                                aria-label={`Xóa ${item.name}`}
                                onClick={() => void handleRemoveCategory(item.id)}
                              >
                                <Trash2 className="h-3.5 w-3.5 text-muted-foreground hover:text-destructive" />
                              </Button>
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </motion.div>
          ) : null}

          {activeTab === 'general' ? (
            <motion.form
              key="general"
              noValidate
              initial={{ opacity: 0, x: 18 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -14 }}
              transition={{ type: 'spring', stiffness: 380, damping: 32 }}
              onSubmit={(e) => void handleSaveGeneral(e)}
              className="grid grid-cols-1 gap-6 xl:grid-cols-12"
            >
              {/* Left: Workflow Guardrails */}
              <section className="space-y-4 rounded-xl border border-border bg-card p-5 xl:col-span-6">
                <div>
                  <h2 className="text-sm font-semibold text-foreground">Nhịp làm việc & Nhắc nhở</h2>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    Giúp bạn giữ tập trung và phát hiện sớm các dự án đang bị bỏ quên.
                  </p>
                </div>

                <div className="divide-y divide-border">
                  <div className="flex flex-wrap items-center justify-between gap-4 py-3.5">
                    <div className="min-w-0 flex-1">
                      <label htmlFor="set-wip" className="text-xs font-semibold text-foreground">
                        Số dự án làm song song tối đa
                      </label>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        Cảnh báo ở Tổng quan khi vượt quá số dự án đang làm cùng lúc này.
                      </p>
                    </div>
                    <Input
                      id="set-wip"
                      type="text"
                      inputMode="numeric"
                      maxLength={2}
                      value={wipLimit}
                      onChange={(e) => setWipLimit(e.target.value.replace(/\D/g, ''))}
                      className="w-20 text-center text-sm font-semibold tabular-nums"
                    />
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-4 py-3.5">
                    <div className="min-w-0 flex-1">
                      <label htmlFor="set-stale" className="text-xs font-semibold text-foreground">
                        Ngưỡng nhắc nhở (ngày)
                      </label>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        Tự động nhắc nếu dự án đang làm không có cập nhật mới sau số ngày này.
                      </p>
                    </div>
                    <Input
                      id="set-stale"
                      type="text"
                      inputMode="numeric"
                      maxLength={3}
                      value={staleDays}
                      onChange={(e) => setStaleDays(e.target.value.replace(/\D/g, ''))}
                      className="w-20 text-center text-sm font-semibold tabular-nums"
                    />
                  </div>
                </div>
              </section>

              {/* Right: Visual Theme Picker */}
              <section className="flex flex-col justify-between gap-5 rounded-xl border border-border bg-card p-5 xl:col-span-6">
                <div className="space-y-4">
                  <div>
                    <h2 className="text-sm font-semibold text-foreground">Giao diện hiển thị</h2>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      Chọn chế độ màu phù hợp với không gian làm việc của bạn.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    {THEME_OPTIONS.map((opt) => {
                      const Icon = opt.icon;
                      const active = theme === opt.value;
                      return (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() => setTheme(opt.value)}
                          className={cn(
                            'flex flex-col items-start rounded-xl border p-3.5 text-left transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                            active
                              ? 'border-primary bg-primary/10 text-foreground shadow-sm'
                              : 'border-border bg-background text-muted-foreground hover:border-muted-foreground/40 hover:text-foreground'
                          )}
                        >
                          <span
                            className={cn(
                              'flex h-8 w-8 items-center justify-center rounded-lg',
                              active
                                ? 'bg-primary text-primary-foreground'
                                : 'bg-secondary text-foreground'
                            )}
                          >
                            <Icon className="h-4 w-4" />
                          </span>
                          <span className="mt-3 text-xs font-semibold text-foreground">
                            {opt.label}
                          </span>
                          <span className="mt-0.5 text-[11px] leading-snug text-muted-foreground">
                            {opt.desc}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="flex justify-end border-t border-border pt-4">
                  <Button type="submit" size="sm" className="h-9 px-5 text-xs font-semibold">
                    Lưu thay đổi
                  </Button>
                </div>
              </section>
            </motion.form>
          ) : null}
        </AnimatePresence>
      </main>
    </div>
  );
}
