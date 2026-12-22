import { z } from 'zod';

export const FootwearSchema = z.object({
  material: z.string().nullable(),
  closure: z.enum(['laces', 'velcro', 'slip-on', 'buckle']).nullable(),
});