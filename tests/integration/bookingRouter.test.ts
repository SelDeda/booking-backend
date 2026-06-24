import { describe, it, expect, vi, beforeEach } from 'vitest';
import request from 'supertest';
import { createApp } from '../../src/app';
import { prisma } from '../../src/lib/prisma';
import { mockListing, mockBooking } from '../helpers/mockData';
import { createAuthToken } from '../helpers/createAuthToken';

const app = createApp();
const VALID_LISTING_ID = '11111111-1111-1111-1111-111111111111';

describe('POST /api/bookings', () => {
  beforeEach(() => vi.clearAllMocks());

  it('401 без токена', async () => {
    const res = await request(app).post('/api/bookings').send({
      listingId: VALID_LISTING_ID,
      dateFrom: '2026-07-01',
      dateTo: '2026-07-05',
    });
    expect(res.status).toBe(401);
  });

  it('409 при конфликте дат', async () => {
    const token = createAuthToken('user-1');
    (prisma.listing.findUnique as any).mockResolvedValue({ ...mockListing, id: VALID_LISTING_ID });
    (prisma.booking.findFirst as any).mockResolvedValue(mockBooking);

    const res = await request(app)
      .post('/api/bookings')
      .set('Authorization', `Bearer ${token}`)
      .send({ listingId: VALID_LISTING_ID, dateFrom: '2026-07-01', dateTo: '2026-07-05' });

    expect(res.status).toBe(409);
  });

  it('201 при успехе', async () => {
    const token = createAuthToken('user-1');
    (prisma.listing.findUnique as any).mockResolvedValue({ ...mockListing, id: VALID_LISTING_ID });
    (prisma.booking.findFirst as any).mockResolvedValue(null);
    (prisma.booking.create as any).mockResolvedValue({ ...mockBooking, listingId: VALID_LISTING_ID });

    const res = await request(app)
      .post('/api/bookings')
      .set('Authorization', `Bearer ${token}`)
      .send({ listingId: VALID_LISTING_ID, dateFrom: '2026-07-01', dateTo: '2026-07-05' });

    expect(res.status).toBe(201);
  });
});
