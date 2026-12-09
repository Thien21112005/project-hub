import { z } from 'zod';

export const upsertLauncherSchema = z.object({
  id: z.number().int().positive().optional(),
  name: z.string().trim().min(1, 'Tên launcher không được để trống').max(80),
  exePath: z.string().trim().min(1, 'Đường dẫn file thực thi không được để trống').max(500),
  argsTemplate: z.string().trim().max(500).default('{path}'),
  icon: z.string().trim().max(100).nullable().optional(),
  isDefault: z.boolean().optional().default(false)
});

export const openFolderSchema = z.object({
  folderPath: z.string().trim().min(1, 'Đường dẫn thư mục không được để trống').max(500)
});

export const openWithLauncherSchema = z.object({
  launcherId: z.number().int().positive(),
  folderPath: z.string().trim().min(1, 'Đường dẫn thư mục không được để trống').max(500)
});
