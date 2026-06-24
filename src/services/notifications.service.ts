import { notificationRepository } from '../repositories/notification.repository';
import { AppError } from '../lib/AppError';

export const notificationsService = {
  getByUser(userId: string) {
    return notificationRepository.findByUser(userId);
  },

  async markRead(id: string, userId: string) {
    const notif = await notificationRepository.findById(id);
    if (!notif) throw new AppError(404, 'Уведомление не найдено');
    if (notif.userId !== userId) throw new AppError(403, 'Доступ запрещён');
    return notificationRepository.markRead(id);
  },

  markAllRead(userId: string) {
    return notificationRepository.markAllRead(userId);
  },

  async remove(id: string, userId: string) {
    const notif = await notificationRepository.findById(id);
    if (!notif) throw new AppError(404, 'Уведомление не найдено');
    if (notif.userId !== userId) throw new AppError(403, 'Доступ запрещён');
    await notificationRepository.delete(id);
  },
};
