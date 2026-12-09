import { asc, eq } from 'drizzle-orm';
import type { DbClient } from '@main/db/client';
import { launchers } from '@main/db/schema';
import type { LauncherDto, UpsertLauncherInput } from '@shared/types/project';

export class LauncherRepository {
  constructor(private readonly db: DbClient) {}

  list(): LauncherDto[] {
    return this.db.select().from(launchers).orderBy(asc(launchers.id)).all();
  }

  getById(id: number): LauncherDto | undefined {
    return this.db.select().from(launchers).where(eq(launchers.id, id)).get();
  }

  upsert(input: UpsertLauncherInput): LauncherDto {
    if (input.isDefault) {
      this.db.update(launchers).set({ isDefault: false }).run();
    }

    if (input.id !== undefined) {
      const updated = this.db
        .update(launchers)
        .set({
          name: input.name.trim(),
          exePath: input.exePath.trim(),
          argsTemplate: input.argsTemplate.trim() || '{path}',
          icon: input.icon ?? null,
          isDefault: Boolean(input.isDefault)
        })
        .where(eq(launchers.id, input.id))
        .returning()
        .get();

      if (updated) return updated;
    }

    return this.db
      .insert(launchers)
      .values({
        name: input.name.trim(),
        exePath: input.exePath.trim(),
        argsTemplate: input.argsTemplate.trim() || '{path}',
        icon: input.icon ?? null,
        isDefault: Boolean(input.isDefault)
      })
      .returning()
      .get();
  }

  remove(id: number): boolean {
    const res = this.db.delete(launchers).where(eq(launchers.id, id)).run();
    return res.changes > 0;
  }
}
