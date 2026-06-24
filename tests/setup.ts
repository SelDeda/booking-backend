import { vi } from 'vitest';

process.env.JWT_SECRET ||= 'test-access-secret';
process.env.JWT_REFRESH_SECRET ||= 'test-refresh-secret';
process.env.NODE_ENV ||= 'test';

// Глобальный мок Prisma — все 8 моделей, каждая модель = объект с vi.fn() методами.
vi.mock('../src/lib/prisma', () => {
  const model = () => ({
    findUnique: vi.fn(),
    findFirst: vi.fn(),
    findMany: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    updateMany: vi.fn(),
    delete: vi.fn(),
    count: vi.fn(),
    aggregate: vi.fn(),
    upsert: vi.fn(),
  });

  return {
    prisma: {
      user: model(),
      listing: model(),
      booking: model(),
      review: model(),
      payment: model(),
      category: model(),
      amenity: model(),
      notification: model(),
      listingAmenity: model(),
      $disconnect: vi.fn(),
    },
  };
});
