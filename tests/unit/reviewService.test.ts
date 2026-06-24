import { describe, it, expect, vi, beforeEach } from 'vitest';
import { prisma } from '../../src/lib/prisma';
import { reviewsService } from '../../src/services/reviews.service';
import { mockReview } from '../helpers/mockData';

describe('ReviewsService.create', () => {
  beforeEach(() => vi.clearAllMocks());

  it('успешно создаёт отзыв', async () => {
    (prisma.review.findFirst as any).mockResolvedValue(null);
    (prisma.review.create as any).mockResolvedValue(mockReview);

    const result = await reviewsService.create('user-1', { listingId: 'listing-1', rating: 5, comment: 'Great!' });
    expect(result).toEqual(mockReview);
  });

  it('выбрасывает 409, если отзыв от этого юзера на этот листинг уже существует', async () => {
    (prisma.review.findFirst as any).mockResolvedValue(mockReview);

    await expect(
      reviewsService.create('user-1', { listingId: 'listing-1', rating: 4, comment: 'Again' }),
    ).rejects.toMatchObject({ status: 409 });
  });
});

describe('ReviewsService read, update and remove operations', () => {
  beforeEach(() => vi.clearAllMocks());

  it('возвращает отзывы объекта', async () => {
    (prisma.review.findMany as any).mockResolvedValue([mockReview]);
    await expect(reviewsService.getByListing(mockReview.listingId)).resolves.toEqual([mockReview]);
  });

  it('обновляет собственный отзыв', async () => {
    (prisma.review.findUnique as any).mockResolvedValue(mockReview);
    (prisma.review.update as any).mockResolvedValue({ ...mockReview, comment: 'Updated' });
    await expect(reviewsService.update(mockReview.id, mockReview.userId, { comment: 'Updated' })).resolves.toMatchObject({
      comment: 'Updated',
    });
  });

  it('возвращает 404 при обновлении отсутствующего отзыва', async () => {
    (prisma.review.findUnique as any).mockResolvedValue(null);
    await expect(reviewsService.update('missing', mockReview.userId, { comment: 'Updated' })).rejects.toMatchObject({ status: 404 });
  });

  it('не даёт обновлять чужой отзыв', async () => {
    (prisma.review.findUnique as any).mockResolvedValue(mockReview);
    await expect(reviewsService.update(mockReview.id, 'other-user', { comment: 'Updated' })).rejects.toMatchObject({ status: 403 });
  });

  it('удаляет собственный отзыв', async () => {
    (prisma.review.findUnique as any).mockResolvedValue(mockReview);
    (prisma.review.delete as any).mockResolvedValue(mockReview);
    await expect(reviewsService.remove(mockReview.id, mockReview.userId)).resolves.toBeUndefined();
  });

  it('возвращает 404 при удалении отсутствующего отзыва', async () => {
    (prisma.review.findUnique as any).mockResolvedValue(null);
    await expect(reviewsService.remove('missing', mockReview.userId)).rejects.toMatchObject({ status: 404 });
  });

  it('не даёт удалять чужой отзыв', async () => {
    (prisma.review.findUnique as any).mockResolvedValue(mockReview);
    await expect(reviewsService.remove(mockReview.id, 'other-user')).rejects.toMatchObject({ status: 403 });
  });
});
