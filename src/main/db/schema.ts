import {
  index,
  integer,
  primaryKey,
  sqliteTable,
  text,
  uniqueIndex
} from 'drizzle-orm/sqlite-core';

export const categories = sqliteTable(
  'categories',
  {
    id: integer('id').primaryKey({ autoIncrement: true }),
    group: text('group', { enum: ['type', 'size', 'status', 'priority'] }).notNull(),
    name: text('name').notNull(),
    color: text('color').notNull().default('#64748B'),
    sortOrder: integer('sort_order').notNull().default(0)
  },
  (table) => [uniqueIndex('uq_categories_group_name').on(table.group, table.name)]
);

export const launchers = sqliteTable('launchers', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  name: text('name').notNull(),
  exePath: text('exe_path').notNull(),
  argsTemplate: text('args_template').notNull().default('{path}'),
  icon: text('icon'),
  isDefault: integer('is_default', { mode: 'boolean' }).notNull().default(false)
});

export const projects = sqliteTable(
  'projects',
  {
    id: integer('id').primaryKey({ autoIncrement: true }),
    code: text('code').notNull(),
    name: text('name').notNull(),
    typeId: integer('type_id').references(() => categories.id, { onDelete: 'set null' }),
    sizeId: integer('size_id').references(() => categories.id, { onDelete: 'set null' }),
    statusId: integer('status_id').references(() => categories.id, { onDelete: 'set null' }),
    priorityId: integer('priority_id').references(() => categories.id, { onDelete: 'set null' }),
    progress: integer('progress').notNull().default(0),
    description: text('description'),
    nextStep: text('next_step'),
    startDate: text('start_date'),
    deadline: text('deadline'),
    folderPath: text('folder_path'),
    repoUrl: text('repo_url'),
    defaultLauncherId: integer('default_launcher_id').references(() => launchers.id, {
      onDelete: 'set null'
    }),
    notes: text('notes'),
    createdAt: text('created_at').notNull(),
    updatedAt: text('updated_at').notNull(),
    archived: integer('archived', { mode: 'boolean' }).notNull().default(false)
  },
  (table) => [
    uniqueIndex('uq_projects_code').on(table.code),
    index('idx_projects_status_archived').on(table.statusId, table.archived),
    index('idx_projects_updated_at').on(table.updatedAt)
  ]
);

export const techTags = sqliteTable(
  'tech_tags',
  {
    id: integer('id').primaryKey({ autoIncrement: true }),
    name: text('name').notNull()
  },
  (table) => [uniqueIndex('uq_tech_tags_name').on(table.name)]
);

export const projectTech = sqliteTable(
  'project_tech',
  {
    projectId: integer('project_id')
      .notNull()
      .references(() => projects.id, { onDelete: 'cascade' }),
    techTagId: integer('tech_tag_id')
      .notNull()
      .references(() => techTags.id, { onDelete: 'cascade' })
  },
  (table) => [primaryKey({ columns: [table.projectId, table.techTagId] })]
);

export const settings = sqliteTable('settings', {
  key: text('key').primaryKey(),
  value: text('value').notNull()
});

export const sequences = sqliteTable('sequences', {
  key: text('key').primaryKey(),
  currentValue: integer('current_value').notNull().default(0)
});
