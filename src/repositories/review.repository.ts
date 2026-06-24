import { prisma } from '../lib/prisma';
import { Prisma } from '@prisma/client';

export const reviewRepository = {
  findByListing(listingId: string) {
    return prisma.review.findMany({
      where: { listingId },
      include: { user: { select: { id: true, name: true } } },
      orderBy: { createdAt: 'desc' },
    });
  },
  findById(id: string) {
    return prisma.review.findUnique({ where: { id } });
  },
  findByUserAndListing(userId: string, listingId: string) {
    return prisma.review.findFirst({ where: { userId, listingId } });
  },
  create(data: Prisma.ReviewCreateInput) {
    return prisma.review.create({ data });
  },
  update(id: string, data: Prisma.ReviewUpdateInput) {
    return prisma.review.update({ where: { id }, data });
  },
  delete(id: string) {
    return prisma.review.delete({ where: { id } });
  },
  averageForListing(listingId: string) {
    return prisma.review.aggregate({ where: { listingId }, _avg: { rating: true }, _count: true });
  },
};
