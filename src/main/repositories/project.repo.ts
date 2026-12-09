import { and, desc, eq, inArray, type SQL } from 'drizzle-orm';
import type Database from 'better-sqlite3';
import type { DbClient } from '@main/db/client';
import { projects, projectTech, sequences, techTags } from '@main/db/schema';
import type {
  CreateProjectInput,
  ProjectDto,
  ProjectFilter,
  UpdateProjectInput
} from '@shared/types/project';

function formatProjectCode(seq: number): string {
  return `PRJ-${String(seq).padStart(3, '0')}`;
}

export class ProjectRepository {
  constructor(
    private readonly db: DbClient,
    private readonly sqlite: Database.Database
  ) {}

  private attachTechStacks(rows: (typeof projects.$inferSelect)[]): ProjectDto[] {
    if (rows.length === 0) return [];
    const ids = rows.map((r) => r.id);
    const links = this.db
      .select({
        projectId: projectTech.projectId,
        tagName: techTags.name
      })
      .from(projectTech)
      .innerJoin(techTags, eq(projectTech.techTagId, techTags.id))
      .where(inArray(projectTech.projectId, ids))
      .all();

    const byProject = new Map<number, string[]>();
    for (const link of links) {
      const list = byProject.get(link.projectId) ?? [];
      list.push(link.tagName);
      byProject.set(link.projectId, list);
    }

    return rows.map((row) => ({
      ...row,
      techStack: byProject.get(row.id) ?? []
    }));
  }

  private syncTechStack(projectId: number, tags: string[]): void {
    this.db.delete(projectTech).where(eq(projectTech.projectId, projectId)).run();
    const uniqueTags = Array.from(new Set(tags.map((t) => t.trim()).filter(Boolean)));
    for (const tagName of uniqueTags) {
      this.db.insert(techTags).values({ name: tagName }).onConflictDoNothing().run();
      const tagRow = this.db.select().from(techTags).where(eq(techTags.name, tagName)).get();
      if (tagRow) {
        this.db
          .insert(projectTech)
          .values({ projectId, techTagId: tagRow.id })
          .onConflictDoNothing()
          .run();
      }
    }
  }

  nextCode(): string {
    const row = this.db.select().from(sequences).where(eq(sequences.key, 'project_code')).get();
    const nextVal = (row?.currentValue ?? 0) + 1;
    if (row) {
      this.db
        .update(sequences)
        .set({ currentValue: nextVal })
        .where(eq(sequences.key, 'project_code'))
        .run();
    } else {
      this.db.insert(sequences).values({ key: 'project_code', currentValue: nextVal }).run();
    }
    return formatProjectCode(nextVal);
  }

  bumpSequenceIfHigher(code: string): void {
    const match = /^PRJ-(\d+)$/i.exec(code.trim());
    if (!match?.[1]) return;
    const numeric = Number.parseInt(match[1], 10);
    if (!Number.isFinite(numeric)) return;

    const row = this.db.select().from(sequences).where(eq(sequences.key, 'project_code')).get();
    if (!row) {
      this.db.insert(sequences).values({ key: 'project_code', currentValue: numeric }).run();
    } else if (numeric > row.currentValue) {
      this.db
        .update(sequences)
        .set({ currentValue: numeric })
        .where(eq(sequences.key, 'project_code'))
        .run();
    }
  }

  list(filter?: ProjectFilter): ProjectDto[] {
    const conditions: SQL[] = [];
    if (!filter?.includeArchived) {
      conditions.push(eq(projects.archived, false));
    }
    if (filter?.statusId !== undefined) {
      conditions.push(eq(projects.statusId, filter.statusId));
    }
    if (filter?.typeId !== undefined) {
      conditions.push(eq(projects.typeId, filter.typeId));
    }
    if (filter?.sizeId !== undefined) {
      conditions.push(eq(projects.sizeId, filter.sizeId));
    }
    if (filter?.priorityId !== undefined) {
      conditions.push(eq(projects.priorityId, filter.priorityId));
    }

    const rows =
      conditions.length > 0
        ? this.db
            .select()
            .from(projects)
            .where(and(...conditions))
            .orderBy(desc(projects.updatedAt), desc(projects.id))
            .all()
        : this.db
            .select()
            .from(projects)
            .orderBy(desc(projects.updatedAt), desc(projects.id))
            .all();

    let items = this.attachTechStacks(rows);

    if (filter?.tech) {
      const needle = filter.tech.trim().toLowerCase();
      items = items.filter((item) => item.techStack.some((t) => t.toLowerCase() === needle));
    }

    if (filter?.search) {
      const q = filter.search.trim().toLowerCase();
      items = items.filter(
        (item) =>
          item.name.toLowerCase().includes(q) ||
          item.code.toLowerCase().includes(q) ||
          (item.description?.toLowerCase().includes(q) ?? false) ||
          (item.nextStep?.toLowerCase().includes(q) ?? false) ||
          item.techStack.some((t) => t.toLowerCase().includes(q))
      );
    }

    return items;
  }

  getById(id: number): ProjectDto | undefined {
    const row = this.db.select().from(projects).where(eq(projects.id, id)).get();
    if (!row) return undefined;
    return this.attachTechStacks([row])[0];
  }

  getByCode(code: string): ProjectDto | undefined {
    const row = this.db.select().from(projects).where(eq(projects.code, code)).get();
    if (!row) return undefined;
    return this.attachTechStacks([row])[0];
  }

  create(input: CreateProjectInput, explicitCode?: string, nowIso?: string): ProjectDto {
    const tx = this.sqlite.transaction(() => {
      const now = nowIso ?? new Date().toISOString();
      const code = explicitCode ? explicitCode.trim() : this.nextCode();
      if (explicitCode) {
        this.bumpSequenceIfHigher(code);
      }

      const inserted = this.db
        .insert(projects)
        .values({
          code,
          name: input.name.trim(),
          typeId: input.typeId ?? null,
          sizeId: input.sizeId ?? null,
          statusId: input.statusId ?? null,
          priorityId: input.priorityId ?? null,
          progress: input.progress ?? 0,
          description: input.description ?? null,
          nextStep: input.nextStep ?? null,
          startDate: input.startDate ?? null,
          deadline: input.deadline ?? null,
          folderPath: input.folderPath ?? null,
          repoUrl: input.repoUrl ?? null,
          defaultLauncherId: input.defaultLauncherId ?? null,
          notes: input.notes ?? null,
          createdAt: now,
          updatedAt: now,
          archived: false
        })
        .returning()
        .get();

      if (input.techStack && input.techStack.length > 0) {
        this.syncTechStack(inserted.id, input.techStack);
      }

      return this.getById(inserted.id)!;
    });

    return tx();
  }

  update(id: number, input: UpdateProjectInput, nowIso?: string): ProjectDto | undefined {
    const tx = this.sqlite.transaction(() => {
      const existing = this.db.select().from(projects).where(eq(projects.id, id)).get();
      if (!existing) return undefined;

      const patch: Partial<typeof projects.$inferInsert> = {
        updatedAt: nowIso ?? new Date().toISOString()
      };

      if (input.name !== undefined) patch.name = input.name.trim();
      if (input.typeId !== undefined) patch.typeId = input.typeId;
      if (input.sizeId !== undefined) patch.sizeId = input.sizeId;
      if (input.statusId !== undefined) patch.statusId = input.statusId;
      if (input.priorityId !== undefined) patch.priorityId = input.priorityId;
      if (input.progress !== undefined) patch.progress = input.progress;
      if (input.description !== undefined) patch.description = input.description;
      if (input.nextStep !== undefined) patch.nextStep = input.nextStep;
      if (input.startDate !== undefined) patch.startDate = input.startDate;
      if (input.deadline !== undefined) patch.deadline = input.deadline;
      if (input.folderPath !== undefined) patch.folderPath = input.folderPath;
      if (input.repoUrl !== undefined) patch.repoUrl = input.repoUrl;
      if (input.defaultLauncherId !== undefined) patch.defaultLauncherId = input.defaultLauncherId;
      if (input.notes !== undefined) patch.notes = input.notes;
      if (input.archived !== undefined) patch.archived = input.archived;

      this.db.update(projects).set(patch).where(eq(projects.id, id)).run();

      if (input.techStack !== undefined) {
        this.syncTechStack(id, input.techStack);
      }

      return this.getById(id);
    });

    return tx();
  }

  hardDelete(id: number): boolean {
    const res = this.db.delete(projects).where(eq(projects.id, id)).run();
    return res.changes > 0;
  }
}
