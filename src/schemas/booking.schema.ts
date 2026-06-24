import { z } from 'zod';

export const createBookingSchema = z.object({
  listingId: z.string().uuid(),
  dateFrom: z.string(),
  dateTo: z.string(),
});

export const updateBookingSchema = z.object({
  dateFrom: z.string().optional(),
  dateTo: z.string().optional(),
});
