import { z } from 'zod';

const isoDateString = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'Ngày phải đúng định dạng YYYY-MM-DD')
  .nullable()
  .optional();

const optionalUrl = z
  .string()
  .trim()
  .refine(
    (val) => val === '' || /^https?:\/\/.+/.test(val),
    'URL phải bắt đầu bằng http:// hoặc https://'
  )
  .transform((val) => (val === '' ? null : val))
  .nullable()
  .optional();

const optionalText = z
  .string()
  .trim()
  .transform((val) => (val === '' ? null : val))
  .nullable()
  .optional();

export const createProjectSchema = z.object({
  name: z.string().trim().min(1, 'Tên dự án không được để trống').max(200),
  typeId: z.number().int().positive().nullable().optional(),
  sizeId: z.number().int().positive().nullable().optional(),
  statusId: z.number().int().positive().nullable().optional(),
  priorityId: z.number().int().positive().nullable().optional(),
  progress: z.number().int().min(0).max(100).default(0),
  description: optionalText,
  nextStep: optionalText,
  startDate: isoDateString,
  deadline: isoDateString,
  folderPath: optionalText,
  repoUrl: optionalUrl,
  defaultLauncherId: z.number().int().positive().nullable().optional(),
  notes: optionalText,
  techStack: z
    .array(z.string().trim().min(1).max(60))
    .max(30)
    .default([])
});

export const updateProjectSchema = createProjectSchema.partial().extend({
  archived: z.boolean().optional()
});

export const projectFilterSchema = z.object({
  search: z.string().trim().max(200).optional(),
  statusId: z.number().int().positive().optional(),
  typeId: z.number().int().positive().optional(),
  sizeId: z.number().int().positive().optional(),
  priorityId: z.number().int().positive().optional(),
  tech: z.string().trim().max(60).optional(),
  includeArchived: z.boolean().optional()
});

export const categoryGroupSchema = z.enum(['type', 'size', 'status', 'priority']);

export const createCategorySchema = z.object({
  group: categoryGroupSchema,
  name: z.string().trim().min(1, 'Tên danh mục không được để trống').max(80),
  color: z
    .string()
    .trim()
    .regex(/^#[0-9A-Fa-f]{6}$/, 'Màu phải là mã hex #RRGGBB'),
  sortOrder: z.number().int().min(0).max(999).optional()
});

export const updateCategorySchema = z.object({
  name: z.string().trim().min(1).max(80).optional(),
  color: z
    .string()
    .trim()
    .regex(/^#[0-9A-Fa-f]{6}$/, 'Màu phải là mã hex #RRGGBB')
    .optional(),
  sortOrder: z.number().int().min(0).max(999).optional()
});
