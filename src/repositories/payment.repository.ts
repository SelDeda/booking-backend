import { prisma } from '../lib/prisma';
import { Prisma } from '@prisma/client';

export const paymentRepository = {
  findById(id: string) {
    return prisma.payment.findUnique({ where: { id }, include: { booking: true } });
  },
  findByBookingId(bookingId: string) {
    return prisma.payment.findUnique({ where: { bookingId } });
  },
  create(data: Prisma.PaymentCreateInput) {
    return prisma.payment.create({ data });
  },
  updateStatus(id: string, status: Prisma.PaymentUpdateInput['status']) {
    return prisma.payment.update({ where: { id }, data: { status } });
  },
};
