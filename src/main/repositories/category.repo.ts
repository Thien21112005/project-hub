import { asc, eq } from 'drizzle-orm';
import type { DbClient } from '@main/db/client';
import { categories } from '@main/db/schema';
import type {
  CategoryDto,
  CategoryGroup,
  CreateCategoryInput,
  UpdateCategoryInput
} from '@shared/types/project';

export class CategoryRepository {
  constructor(private readonly db: DbClient) {}

  list(group?: CategoryGroup): CategoryDto[] {
    const query = group
      ? this.db
          .select()
          .from(categories)
          .where(eq(categories.group, group))
          .orderBy(asc(categories.sortOrder), asc(categories.id))
      : this.db
          .select()
          .from(categories)
          .orderBy(asc(categories.group), asc(categories.sortOrder), asc(categories.id));

    return query.all();
  }

  getById(id: number): CategoryDto | undefined {
    return this.db.select().from(categories).where(eq(categories.id, id)).get();
  }

  findByGroupAndName(group: CategoryGroup, name: string): CategoryDto | undefined {
    return this.list(group).find((c) => c.name.toLowerCase() === name.trim().toLowerCase());
  }

  create(input: CreateCategoryInput): CategoryDto {
    const existingInGroup = this.list(input.group);
    const maxOrder = existingInGroup.reduce((max, item) => Math.max(max, item.sortOrder), 0);
    const created = this.db
      .insert(categories)
      .values({
        group: input.group,
        name: input.name.trim(),
        color: input.color,
        sortOrder: input.sortOrder ?? maxOrder + 1
      })
      .returning()
      .get();

    return created;
  }

  update(id: number, input: UpdateCategoryInput): CategoryDto | undefined {
    const patch: Partial<typeof categories.$inferInsert> = {};
    if (input.name !== undefined) patch.name = input.name.trim();
    if (input.color !== undefined) patch.color = input.color;
    if (input.sortOrder !== undefined) patch.sortOrder = input.sortOrder;

    return this.db.update(categories).set(patch).where(eq(categories.id, id)).returning().get();
  }

  remove(id: number): boolean {
    const res = this.db.delete(categories).where(eq(categories.id, id)).run();
    return res.changes > 0;
  }
}
