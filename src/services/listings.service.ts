import { listingRepository, ListingFilters } from '../repositories/listing.repository';
import { reviewRepository } from '../repositories/review.repository';
import { AppError } from '../lib/AppError';
import { Role } from '@prisma/client';

export const listingsService = {
  async getMany(filters: ListingFilters, page: number, pageSize: number) {
    const skip = (page - 1) * pageSize;
    const [data, total] = await Promise.all([
      listingRepository.findMany(filters, skip, pageSize),
      listingRepository.count(filters),
    ]);
    return { data, total, page, pageSize };
  },

  async getById(id: string) {
    const listing = await listingRepository.findById(id);
    if (!listing) throw new AppError(404, 'Объект не найден');
    const agg = await reviewRepository.averageForListing(id);
    return { ...listing, averageRating: agg._avg.rating ?? null, reviewsCount: agg._count };
  },

  async create(userId: string, role: Role, dto: { title: string; description: string; price: number; categoryId: string }) {
    if (role !== 'OWNER' && role !== 'ADMIN') {
      throw new AppError(403, 'Только OWNER может создавать объекты');
    }
    return listingRepository.create({
      title: dto.title,
      description: dto.description,
      price: dto.price,
      owner: { connect: { id: userId } },
      category: { connect: { id: dto.categoryId } },
    });
  },

  async update(id: string, userId: string, role: Role, dto: Partial<{ title: string; description: string; price: number; categoryId: string }>) {
    const listing = await listingRepository.findById(id);
    if (!listing) throw new AppError(404, 'Объект не найден');
    if (listing.ownerId !== userId && role !== 'ADMIN') {
      throw new AppError(403, 'Можно изменять только свой объект');
    }
    return listingRepository.update(id, dto);
  },

  async remove(id: string, userId: string, role: Role) {
    const listing = await listingRepository.findById(id);
    if (!listing) throw new AppError(404, 'Объект не найден');
    if (listing.ownerId !== userId && role !== 'ADMIN') {
      throw new AppError(403, 'Можно удалять только свой объект');
    }
    return listingRepository.deactivate(id);
  },
};
