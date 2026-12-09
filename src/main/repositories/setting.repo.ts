import { eq } from 'drizzle-orm';
import type { DbClient } from '@main/db/client';
import { settings } from '@main/db/schema';
import type { SettingMap } from '@shared/types/project';

export class SettingRepository {
  constructor(private readonly db: DbClient) {}

  getAll(): SettingMap {
    const rows = this.db.select().from(settings).all();
    const map = new Map(rows.map((r) => [r.key, r.value]));
    const rawTheme = map.get('theme');
    const theme: SettingMap['theme'] =
      rawTheme === 'light' || rawTheme === 'dark' || rawTheme === 'system' ? rawTheme : 'system';

    return {
      wipLimit: Number(map.get('wipLimit') ?? '3') || 3,
      staleDays: Number(map.get('staleDays') ?? '7') || 7,
      theme,
      dataDir: map.get('dataDir') ?? ''
    };
  }

  update(partial: Partial<SettingMap>): SettingMap {
    const entries: [string, string][] = [];
    if (partial.wipLimit !== undefined) entries.push(['wipLimit', String(partial.wipLimit)]);
    if (partial.staleDays !== undefined) entries.push(['staleDays', String(partial.staleDays)]);
    if (partial.theme !== undefined) entries.push(['theme', partial.theme]);
    if (partial.dataDir !== undefined) entries.push(['dataDir', partial.dataDir]);

    for (const [key, value] of entries) {
      const existing = this.db.select().from(settings).where(eq(settings.key, key)).get();
      if (existing) {
        this.db.update(settings).set({ value }).where(eq(settings.key, key)).run();
      } else {
        this.db.insert(settings).values({ key, value }).run();
      }
    }

    return this.getAll();
  }
}
