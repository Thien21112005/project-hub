import { count } from 'drizzle-orm';
import type { DbClient } from './client';
import { categories, launchers, sequences, settings } from './schema';
import type { CategoryGroup } from '@shared/types/project';

const DEFAULT_CATEGORIES: { group: CategoryGroup; name: string; color: string; sortOrder: number }[] =
  [
    // Loại dự án (SRS 2.2)
    { group: 'type', name: 'Học tập', color: '#3B82F6', sortOrder: 1 },
    { group: 'type', name: 'Cá nhân', color: '#6366F1', sortOrder: 2 },
    { group: 'type', name: 'Thực tập/Công ty', color: '#0EA5E9', sortOrder: 3 },
    { group: 'type', name: 'Đồ án/Khóa luận', color: '#8B5CF6', sortOrder: 4 },
    { group: 'type', name: 'Freelance', color: '#10B981', sortOrder: 5 },
    { group: 'type', name: 'Open source', color: '#14B8A6', sortOrder: 6 },
    { group: 'type', name: 'Vibe code/Thử nghiệm', color: '#F59E0B', sortOrder: 7 },

    // Quy mô (SRS 2.2)
    { group: 'size', name: 'Nhỏ', color: '#64748B', sortOrder: 1 },
    { group: 'size', name: 'Vừa', color: '#3B82F6', sortOrder: 2 },
    { group: 'size', name: 'Lớn', color: '#F59E0B', sortOrder: 3 },
    { group: 'size', name: 'Siêu lớn', color: '#EF4444', sortOrder: 4 },

    // Trạng thái (SRS 2.2)
    { group: 'status', name: 'Ý tưởng', color: '#64748B', sortOrder: 1 },
    { group: 'status', name: 'Lên kế hoạch', color: '#0EA5E9', sortOrder: 2 },
    { group: 'status', name: 'Đang làm', color: '#2563EB', sortOrder: 3 },
    { group: 'status', name: 'Tạm dừng', color: '#D97706', sortOrder: 4 },
    { group: 'status', name: 'Hoàn thành', color: '#16A34A', sortOrder: 5 },
    { group: 'status', name: 'Đã bỏ', color: '#DC2626', sortOrder: 6 },

    // Ưu tiên (SRS 2.2)
    { group: 'priority', name: 'Cao', color: '#DC2626', sortOrder: 1 },
    { group: 'priority', name: 'Trung bình', color: '#D97706', sortOrder: 2 },
    { group: 'priority', name: 'Thấp', color: '#64748B', sortOrder: 3 }
  ];

const DEFAULT_LAUNCHERS = [
  {
    name: 'VS Code',
    exePath: 'C:\\Users\\%USERNAME%\\AppData\\Local\\Programs\\Microsoft VS Code\\Code.exe',
    argsTemplate: '{path}',
    icon: 'code',
    isDefault: true
  },
  {
    name: 'Antigravity',
    exePath: 'C:\\Users\\%USERNAME%\\AppData\\Local\\Programs\\Antigravity\\Antigravity.exe',
    argsTemplate: '{path}',
    icon: 'sparkles',
    isDefault: false
  },
  {
    name: 'Windows Terminal',
    exePath: 'C:\\Windows\\System32\\cmd.exe',
    argsTemplate: '/K cd /d {path}',
    icon: 'terminal',
    isDefault: false
  }
];

const DEFAULT_SETTINGS: Record<string, string> = {
  wipLimit: '3',
  staleDays: '7',
  theme: 'system',
  dataDir: ''
};

export function seedDefaults(db: DbClient): void {
  for (const cat of DEFAULT_CATEGORIES) {
    db.insert(categories).values(cat).onConflictDoNothing().run();
  }

  const launcherCountRow = db.select({ value: count() }).from(launchers).get();
  if ((launcherCountRow?.value ?? 0) === 0) {
    for (const launcher of DEFAULT_LAUNCHERS) {
      db.insert(launchers).values(launcher).run();
    }
  }

  for (const [key, value] of Object.entries(DEFAULT_SETTINGS)) {
    db.insert(settings).values({ key, value }).onConflictDoNothing().run();
  }

  db.insert(sequences)
    .values({ key: 'project_code', currentValue: 0 })
    .onConflictDoNothing()
    .run();
}
