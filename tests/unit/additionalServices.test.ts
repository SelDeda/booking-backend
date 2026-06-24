import { describe, it, expect, vi, beforeEach } from 'vitest';
import { prisma } from '../../src/lib/prisma';
import { amenitiesService } from '../../src/services/amenities.service';
import { categoriesService } from '../../src/services/categories.service';
import { notificationsService } from '../../src/services/notifications.service';
import { usersService } from '../../src/services/users.service';
import { mockUser } from '../helpers/mockData';

const mockAmenity = { id: 'amenity-1', name: 'Wi-Fi', icon: '📶' };
const mockCategory = { id: 'category-1', name: 'Квартиры', icon: '🏢', slug: 'apartments' };
const mockNotification = {
  id: 'notification-1',
  userId: 'user-1',
  message: 'Бронирование подтверждено',
  type: 'BOOKING_CONFIRMED',
  isRead: false,
  createdAt: new Date('2026-01-01'),
};

describe('AmenitiesService', () => {
  beforeEach(() => vi.resetAllMocks());

  it('возвращает список удобств', async () => {
    (prisma.amenity.findMany as any).mockResolvedValue([mockAmenity]);
    await expect(amenitiesService.getMany()).resolves.toEqual([mockAmenity]);
  });

  it('создаёт удобство', async () => {
    (prisma.amenity.create as any).mockResolvedValue(mockAmenity);
    await expect(amenitiesService.create({ name: 'Wi-Fi', icon: '📶' })).resolves.toEqual(mockAmenity);
  });

  it('удаляет существующее удобство', async () => {
    (prisma.amenity.findUnique as any).mockResolvedValue(mockAmenity);
    (prisma.amenity.delete as any).mockResolvedValue(mockAmenity);

    await expect(amenitiesService.remove(mockAmenity.id)).resolves.toBeUndefined();
    expect(prisma.amenity.delete).toHaveBeenCalledWith({ where: { id: mockAmenity.id } });
  });

  it('возвращает 404 при удалении несуществующего удобства', async () => {
    (prisma.amenity.findUnique as any).mockResolvedValue(null);
    await expect(amenitiesService.remove('missing')).rejects.toMatchObject({ status: 404 });
  });
});

describe('CategoriesService', () => {
  beforeEach(() => vi.resetAllMocks());

  it('возвращает список категорий', async () => {
    (prisma.category.findMany as any).mockResolvedValue([mockCategory]);
    await expect(categoriesService.getMany()).resolves.toEqual([mockCategory]);
  });

  it('создаёт категорию', async () => {
    (prisma.category.create as any).mockResolvedValue(mockCategory);
    await expect(categoriesService.create({ name: 'Квартиры', icon: '🏢', slug: 'apartments' })).resolves.toEqual(mockCategory);
  });

  it('обновляет существующую категорию', async () => {
    (prisma.category.findUnique as any).mockResolvedValue(mockCategory);
    (prisma.category.update as any).mockResolvedValue({ ...mockCategory, name: 'Апартаменты' });

    await expect(categoriesService.update(mockCategory.id, { name: 'Апартаменты' })).resolves.toMatchObject({
      name: 'Апартаменты',
    });
  });

  it('возвращает 404 при обновлении несуществующей категории', async () => {
    (prisma.category.findUnique as any).mockResolvedValue(null);
    await expect(categoriesService.update('missing', { name: 'Апартаменты' })).rejects.toMatchObject({ status: 404 });
  });

  it('удаляет существующую категорию', async () => {
    (prisma.category.findUnique as any).mockResolvedValue(mockCategory);
    (prisma.category.delete as any).mockResolvedValue(mockCategory);

    await expect(categoriesService.remove(mockCategory.id)).resolves.toBeUndefined();
    expect(prisma.category.delete).toHaveBeenCalledWith({ where: { id: mockCategory.id } });
  });

  it('возвращает 404 при удалении несуществующей категории', async () => {
    (prisma.category.findUnique as any).mockResolvedValue(null);
    await expect(categoriesService.remove('missing')).rejects.toMatchObject({ status: 404 });
  });
});

describe('NotificationsService', () => {
  beforeEach(() => vi.resetAllMocks());

  it('возвращает уведомления пользователя', async () => {
    (prisma.notification.findMany as any).mockResolvedValue([mockNotification]);
    await expect(notificationsService.getByUser('user-1')).resolves.toEqual([mockNotification]);
  });

  it('помечает своё уведомление прочитанным', async () => {
    (prisma.notification.findUnique as any).mockResolvedValue(mockNotification);
    (prisma.notification.update as any).mockResolvedValue({ ...mockNotification, isRead: true });

    await expect(notificationsService.markRead(mockNotification.id, 'user-1')).resolves.toMatchObject({ isRead: true });
  });

  it('не даёт пометить чужое уведомление', async () => {
    (prisma.notification.findUnique as any).mockResolvedValue(mockNotification);
    await expect(notificationsService.markRead(mockNotification.id, 'other-user')).rejects.toMatchObject({ status: 403 });
  });

  it('возвращает 404 для отсутствующего уведомления', async () => {
    (prisma.notification.findUnique as any).mockResolvedValue(null);
    await expect(notificationsService.markRead('missing', 'user-1')).rejects.toMatchObject({ status: 404 });
  });

  it('помечает все непрочитанные уведомления пользователя', async () => {
    (prisma.notification.updateMany as any).mockResolvedValue({ count: 2 });
    await expect(notificationsService.markAllRead('user-1')).resolves.toEqual({ count: 2 });
  });

  it('удаляет своё уведомление', async () => {
    (prisma.notification.findUnique as any).mockResolvedValue(mockNotification);
    (prisma.notification.delete as any).mockResolvedValue(mockNotification);

    await expect(notificationsService.remove(mockNotification.id, 'user-1')).resolves.toBeUndefined();
    expect(prisma.notification.delete).toHaveBeenCalledWith({ where: { id: mockNotification.id } });
  });

  it('не даёт удалить чужое уведомление', async () => {
    (prisma.notification.findUnique as any).mockResolvedValue(mockNotification);
    await expect(notificationsService.remove(mockNotification.id, 'other-user')).rejects.toMatchObject({ status: 403 });
  });

  it('возвращает 404 при удалении отсутствующего уведомления', async () => {
    (prisma.notification.findUnique as any).mockResolvedValue(null);
    await expect(notificationsService.remove('missing', 'user-1')).rejects.toMatchObject({ status: 404 });
  });
});

describe('UsersService', () => {
  beforeEach(() => vi.resetAllMocks());

  it('возвращает постраничный список пользователей без паролей', async () => {
    (prisma.user.findMany as any).mockResolvedValue([mockUser]);
    (prisma.user.count as any).mockResolvedValue(1);

    const result = await usersService.getMany(2, 10);
    expect(result).toMatchObject({ total: 1, page: 2, pageSize: 10 });
    expect(result.data[0]).not.toHaveProperty('password');
    expect(prisma.user.findMany).toHaveBeenCalledWith({ skip: 10, take: 10, orderBy: { createdAt: 'desc' } });
  });

  it('возвращает пользователя без пароля', async () => {
    (prisma.user.findUnique as any).mockResolvedValue(mockUser);
    const result = await usersService.getById(mockUser.id);
    expect(result).not.toHaveProperty('password');
  });

  it('возвращает 404 для отсутствующего пользователя', async () => {
    (prisma.user.findUnique as any).mockResolvedValue(null);
    await expect(usersService.getById('missing')).rejects.toMatchObject({ status: 404 });
  });

  it('обновляет собственный профиль и не возвращает пароль', async () => {
    (prisma.user.update as any).mockResolvedValue({ ...mockUser, name: 'Updated name' });
    const result = await usersService.update(mockUser.id, mockUser.id, { name: 'Updated name' });
    expect(result).toMatchObject({ name: 'Updated name' });
    expect(result).not.toHaveProperty('password');
  });

  it('не даёт менять чужой профиль', async () => {
    await expect(usersService.update(mockUser.id, 'other-user', { name: 'Updated name' })).rejects.toMatchObject({ status: 403 });
    expect(prisma.user.update).not.toHaveBeenCalled();
  });

  it('удаляет существующего пользователя', async () => {
    (prisma.user.findUnique as any).mockResolvedValue(mockUser);
    (prisma.user.delete as any).mockResolvedValue(mockUser);
    await expect(usersService.remove(mockUser.id)).resolves.toBeUndefined();
  });

  it('возвращает 404 при удалении отсутствующего пользователя', async () => {
    (prisma.user.findUnique as any).mockResolvedValue(null);
    await expect(usersService.remove('missing')).rejects.toMatchObject({ status: 404 });
  });
});
