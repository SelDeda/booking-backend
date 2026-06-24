import { prisma } from '../lib/prisma';
import { Prisma } from '@prisma/client';

export const notificationRepository = {
  findByUser(userId: string) {
    return prisma.notification.findMany({ where: { userId }, orderBy: { createdAt: 'desc' } });
  },
  findById(id: string) {
    return prisma.notification.findUnique({ where: { id } });
  },
  create(data: Prisma.NotificationCreateInput) {
    return prisma.notification.create({ data });
  },
  markRead(id: string) {
    return prisma.notification.update({ where: { id }, data: { isRead: true } });
  },
  markAllRead(userId: string) {
    return prisma.notification.updateMany({ where: { userId, isRead: false }, data: { isRead: true } });
  },
  delete(id: string) {
    return prisma.notification.delete({ where: { id } });
  },
};
