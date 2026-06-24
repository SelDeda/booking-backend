import { prisma } from '../lib/prisma';
import { Prisma } from '@prisma/client';

export const bookingRepository = {
  findByUser(userId: string) {
    return prisma.booking.findMany({
      where: { userId },
      include: { listing: true, payment: true },
      orderBy: { createdAt: 'desc' },
    });
  },
  findById(id: string) {
    return prisma.booking.findUnique({
      where: { id },
      include: { listing: true, payment: true },
    });
  },
  findConflicting(listingId: string, dateFrom: Date, dateTo: Date, excludeId?: string) {
    return prisma.booking.findFirst({
      where: {
        listingId,
        id: excludeId ? { not: excludeId } : undefined,
        status: { in: ['PENDING', 'CONFIRMED'] },
        AND: [{ dateFrom: { lt: dateTo } }, { dateTo: { gt: dateFrom } }],
      },
    });
  },
  create(data: Prisma.BookingCreateInput) {
    return prisma.booking.create({ data, include: { listing: true } });
  },
  update(id: string, data: Prisma.BookingUpdateInput) {
    return prisma.booking.update({ where: { id }, data, include: { listing: true, payment: true } });
  },
};
