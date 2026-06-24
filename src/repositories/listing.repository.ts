import { prisma } from '../lib/prisma';
import { Prisma } from '@prisma/client';

export interface ListingFilters {
  categoryId?: string;
  priceMax?: number;
  dateFrom?: string;
  dateTo?: string;
}

export const listingRepository = {
  findMany(filters: ListingFilters, skip: number, take: number) {
    const where: Prisma.ListingWhereInput = { isActive: true };
    if (filters.categoryId) where.categoryId = filters.categoryId;
    if (filters.priceMax) where.price = { lte: filters.priceMax };
    if (filters.dateFrom && filters.dateTo) {
      where.bookings = {
        none: {
          status: { in: ['PENDING', 'CONFIRMED'] },
          AND: [
            { dateFrom: { lt: new Date(filters.dateTo) } },
            { dateTo: { gt: new Date(filters.dateFrom) } },
          ],
        },
      };
    }
    return prisma.listing.findMany({
      where,
      skip,
      take,
      include: { category: true, amenities: { include: { amenity: true } } },
      orderBy: { createdAt: 'desc' },
    });
  },
  count(filters: ListingFilters) {
    const where: Prisma.ListingWhereInput = { isActive: true };
    if (filters.categoryId) where.categoryId = filters.categoryId;
    if (filters.priceMax) where.price = { lte: filters.priceMax };
    return prisma.listing.count({ where });
  },
  findById(id: string) {
    return prisma.listing.findUnique({
      where: { id },
      include: {
        category: true,
        amenities: { include: { amenity: true } },
        reviews: true,
        owner: { select: { id: true, name: true, email: true } },
      },
    });
  },
  create(data: Prisma.ListingCreateInput) {
    return prisma.listing.create({ data });
  },
  update(id: string, data: Prisma.ListingUpdateInput) {
    return prisma.listing.update({ where: { id }, data });
  },
  deactivate(id: string) {
    return prisma.listing.update({ where: { id }, data: { isActive: false } });
  },
};
