import { z } from 'zod';

export const createListingSchema = z.object({
  title: z.string().min(2),
  description: z.string().min(5),
  price: z.number().positive(),
  categoryId: z.string().uuid(),
});

export const updateListingSchema = createListingSchema.partial();

export const listingQuerySchema = z.object({
  categoryId: z.string().uuid().optional(),
  priceMax: z.coerce.number().positive().optional(),
  dateFrom: z.string().optional(),
  dateTo: z.string().optional(),
  page: z.coerce.number().int().positive().optional(),
  pageSize: z.coerce.number().int().positive().optional(),
});
