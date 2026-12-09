import { z } from 'zod';

export const updateSettingsSchema = z.object({
  wipLimit: z.number().int().min(1).max(50).optional(),
  staleDays: z.number().int().min(1).max(365).optional(),
  theme: z.enum(['light', 'dark', 'system']).optional(),
  dataDir: z.string().trim().max(500).optional()
});
