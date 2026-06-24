import { z } from 'zod';

export const amenitySchema = z.object({
  name: z.string().min(1),
  icon: z.string().min(1),
});
