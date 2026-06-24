import { describe, it, expect, vi, beforeEach } from 'vitest';
import { prisma } from '../../src/lib/prisma';
import { listingsService } from '../../src/services/listings.service';
import { mockListing, mockOwner } from '../helpers/mockData';

describe('ListingsService.create', () => {
  beforeEach(() => vi.clearAllMocks());

  it('создаёт объект с ownerId = userId для роли OWNER', async () => {
    (prisma.listing.create as any).mockResolvedValue(mockListing);

    const result = await listingsService.create(mockOwner.id, 'OWNER', {
      title: 'New',
      description: 'Desc',
      price: 1000,
      categoryId: 'category-1',
    });

    expect(result).toEqual(mockListing);
    expect(prisma.listing.create).toHaveBeenCalled();
  });

  it('выбрасывает 403, если роль не OWNER/ADMIN', async () => {
    await expect(
      listingsService.create('user-1', 'USER', {
        title: 'New',
        description: 'Desc',
        price: 1000,
        categoryId: 'category-1',
      }),
    ).rejects.toMatchObject({ status: 403 });
  });
});

describe('ListingsService.update', () => {
  beforeEach(() => vi.clearAllMocks());

  it('успешно обновляет объект владельцем', async () => {
    (prisma.listing.findUnique as any).mockResolvedValue(mockListing);
    (prisma.listing.update as any).mockResolvedValue({ ...mockListing, title: 'Updated' });

    const result = await listingsService.update(mockListing.id, mockListing.ownerId, 'OWNER', { title: 'Updated' });
    expect(result.title).toBe('Updated');
  });

  it('выбрасывает 403 для чужого объекта', async () => {
    (prisma.listing.findUnique as any).mockResolvedValue(mockListing);

    await expect(
      listingsService.update(mockListing.id, 'someone-else', 'OWNER', { title: 'Updated' }),
    ).rejects.toMatchObject({ status: 403 });
  });

  it('выбрасывает 404, если объект не найден', async () => {
    (prisma.listing.findUnique as any).mockResolvedValue(null);

    await expect(
      listingsService.update('missing', mockListing.ownerId, 'OWNER', { title: 'Updated' }),
    ).rejects.toMatchObject({ status: 404 });
  });
});

describe('ListingsService read and remove operations', () => {
  beforeEach(() => vi.clearAllMocks());

  it('возвращает список объектов с пагинацией', async () => {
    (prisma.listing.findMany as any).mockResolvedValue([mockListing]);
    (prisma.listing.count as any).mockResolvedValue(1);

    await expect(listingsService.getMany({ categoryId: 'category-1' }, 2, 5)).resolves.toEqual({
      data: [mockListing],
      total: 1,
      page: 2,
      pageSize: 5,
    });
    expect(prisma.listing.findMany).toHaveBeenCalledWith(expect.objectContaining({ skip: 5, take: 5 }));
  });

  it('возвращает объект с рейтингом и числом отзывов', async () => {
    (prisma.listing.findUnique as any).mockResolvedValue(mockListing);
    (prisma.review.aggregate as any).mockResolvedValue({ _avg: { rating: 4.5 }, _count: 2 });

    await expect(listingsService.getById(mockListing.id)).resolves.toMatchObject({
      ...mockListing,
      averageRating: 4.5,
      reviewsCount: 2,
    });
  });

  it('возвращает 404 при поиске отсутствующего объекта', async () => {
    (prisma.listing.findUnique as any).mockResolvedValue(null);
    await expect(listingsService.getById('missing')).rejects.toMatchObject({ status: 404 });
  });

  it('деактивирует собственный объект', async () => {
    (prisma.listing.findUnique as any).mockResolvedValue(mockListing);
    (prisma.listing.update as any).mockResolvedValue({ ...mockListing, isActive: false });

    await expect(listingsService.remove(mockListing.id, mockListing.ownerId, 'OWNER')).resolves.toMatchObject({ isActive: false });
    expect(prisma.listing.update).toHaveBeenCalledWith({ where: { id: mockListing.id }, data: { isActive: false } });
  });

  it('даёт ADMIN деактивировать чужой объект', async () => {
    (prisma.listing.findUnique as any).mockResolvedValue(mockListing);
    (prisma.listing.update as any).mockResolvedValue({ ...mockListing, isActive: false });

    await expect(listingsService.remove(mockListing.id, 'admin-1', 'ADMIN')).resolves.toMatchObject({ isActive: false });
  });

  it('не даёт OWNER деактивировать чужой объект', async () => {
    (prisma.listing.findUnique as any).mockResolvedValue(mockListing);
    await expect(listingsService.remove(mockListing.id, 'other-owner', 'OWNER')).rejects.toMatchObject({ status: 403 });
  });

  it('возвращает 404 при удалении отсутствующего объекта', async () => {
    (prisma.listing.findUnique as any).mockResolvedValue(null);
    await expect(listingsService.remove('missing', mockListing.ownerId, 'OWNER')).rejects.toMatchObject({ status: 404 });
  });
});
