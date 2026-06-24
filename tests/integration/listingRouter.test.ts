import { describe, it, expect, vi, beforeEach } from 'vitest';
import request from 'supertest';
import { createApp } from '../../src/app';
import { prisma } from '../../src/lib/prisma';
import { mockListing } from '../helpers/mockData';

const app = createApp();

describe('GET /api/listings', () => {
  beforeEach(() => vi.clearAllMocks());

  it('возвращает 200 и массив объектов', async () => {
    (prisma.listing.findMany as any).mockResolvedValue([mockListing]);
    (prisma.listing.count as any).mockResolvedValue(1);

    const res = await request(app).get('/api/listings');
    expect(res.status).toBe(200);
    expect(res.body.data).toHaveLength(1);
  });

  it('передаёт фильтр categoryId в Prisma where', async () => {
    (prisma.listing.findMany as any).mockResolvedValue([]);
    (prisma.listing.count as any).mockResolvedValue(0);

    await request(app).get('/api/listings?categoryId=11111111-1111-1111-1111-111111111111');

    const whereArg = (prisma.listing.findMany as any).mock.calls[0][0].where;
    expect(whereArg.categoryId).toBe('11111111-1111-1111-1111-111111111111');
  });
});
