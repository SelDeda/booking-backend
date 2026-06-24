import { reviewRepository } from '../repositories/review.repository';
import { AppError } from '../lib/AppError';

export const reviewsService = {
  getByListing(listingId: string) {
    return reviewRepository.findByListing(listingId);
  },

  async create(userId: string, dto: { listingId: string; rating: number; comment: string }) {
    const existing = await reviewRepository.findByUserAndListing(userId, dto.listingId);
    if (existing) throw new AppError(409, 'Вы уже оставили отзыв на этот объект');
    return reviewRepository.create({
      user: { connect: { id: userId } },
      listing: { connect: { id: dto.listingId } },
      rating: dto.rating,
      comment: dto.comment,
    });
  },

  async update(id: string, userId: string, dto: { rating?: number; comment?: string }) {
    const review = await reviewRepository.findById(id);
    if (!review) throw new AppError(404, 'Отзыв не найден');
    if (review.userId !== userId) throw new AppError(403, 'Можно изменять только свой отзыв');
    return reviewRepository.update(id, dto);
  },

  async remove(id: string, userId: string) {
    const review = await reviewRepository.findById(id);
    if (!review) throw new AppError(404, 'Отзыв не найден');
    if (review.userId !== userId) throw new AppError(403, 'Можно удалять только свой отзыв');
    await reviewRepository.delete(id);
  },
};
