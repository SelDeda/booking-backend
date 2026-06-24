import { describe, it, expect, vi, beforeEach } from 'vitest';
import { prisma } from '../../src/lib/prisma';
import { bookingsService } from '../../src/services/bookings.service';
import { mockListing, mockBooking } from '../helpers/mockData';

describe('BookingsService.create', () => {
  beforeEach(() => vi.clearAllMocks());

  it('создаёт бронирование и рассчитывает totalPrice = price × дни', async () => {
    (prisma.listing.findUnique as any).mockResolvedValue(mockListing);
    (prisma.review.aggregate as any).mockResolvedValue({ _avg: { rating: null }, _count: 0 });
    (prisma.booking.findFirst as any).mockResolvedValue(null);
    (prisma.booking.create as any).mockResolvedValue({ ...mockBooking, totalPrice: 4000 });

    const result = await bookingsService.create('user-1', {
      listingId: 'listing-1',
      dateFrom: '2026-07-01',
      dateTo: '2026-07-05',
    });

    expect(prisma.booking.create).toHaveBeenCalled();
    expect(result.totalPrice).toBe(4000);
  });

  it('выбрасывает 404, если листинг не найден или неактивен', async () => {
    (prisma.listing.findUnique as any).mockResolvedValue(null);

    await expect(
      bookingsService.create('user-1', { listingId: 'x', dateFrom: '2026-07-01', dateTo: '2026-07-05' }),
    ).rejects.toMatchObject({ status: 404 });
  });

  it('выбрасывает 409 при конфликте дат', async () => {
    (prisma.listing.findUnique as any).mockResolvedValue(mockListing);
    (prisma.booking.findFirst as any).mockResolvedValue(mockBooking);

    await expect(
      bookingsService.create('user-1', { listingId: 'listing-1', dateFrom: '2026-07-02', dateTo: '2026-07-03' }),
    ).rejects.toMatchObject({ status: 409 });
  });

  it('выбрасывает 403, если бронируешь собственный объект', async () => {
    (prisma.listing.findUnique as any).mockResolvedValue({ ...mockListing, ownerId: 'user-1' });

    await expect(
      bookingsService.create('user-1', { listingId: 'listing-1', dateFrom: '2026-07-01', dateTo: '2026-07-05' }),
    ).rejects.toMatchObject({ status: 403 });
  });
});

describe('BookingsService.cancel', () => {
  beforeEach(() => vi.clearAllMocks());

  it('успешно отменяет своё PENDING-бронирование', async () => {
    (prisma.booking.findUnique as any).mockResolvedValue(mockBooking);
    (prisma.booking.update as any).mockResolvedValue({ ...mockBooking, status: 'CANCELLED' });

    const result = await bookingsService.cancel('booking-1', 'user-1');
    expect(result.status).toBe('CANCELLED');
  });

  it('выбрасывает 403 при попытке отменить чужое бронирование', async () => {
    (prisma.booking.findUnique as any).mockResolvedValue(mockBooking);

    await expect(bookingsService.cancel('booking-1', 'other-user')).rejects.toMatchObject({ status: 403 });
  });

  it('выбрасывает 400, если бронирование уже отменено', async () => {
    (prisma.booking.findUnique as any).mockResolvedValue({ ...mockBooking, status: 'CANCELLED' });

    await expect(bookingsService.cancel('booking-1', 'user-1')).rejects.toMatchObject({ status: 400 });
  });
});

describe('BookingsService read and update operations', () => {
  beforeEach(() => vi.clearAllMocks());

  it('возвращает бронирования пользователя', async () => {
    (prisma.booking.findMany as any).mockResolvedValue([mockBooking]);
    await expect(bookingsService.getByUser(mockBooking.userId)).resolves.toEqual([mockBooking]);
  });

  it('возвращает своё бронирование по id', async () => {
    (prisma.booking.findUnique as any).mockResolvedValue(mockBooking);
    await expect(bookingsService.getById(mockBooking.id, mockBooking.userId)).resolves.toEqual(mockBooking);
  });

  it('возвращает 404 при поиске отсутствующего бронирования', async () => {
    (prisma.booking.findUnique as any).mockResolvedValue(null);
    await expect(bookingsService.getById('missing', mockBooking.userId)).rejects.toMatchObject({ status: 404 });
  });

  it('не даёт читать чужое бронирование', async () => {
    (prisma.booking.findUnique as any).mockResolvedValue(mockBooking);
    await expect(bookingsService.getById(mockBooking.id, 'other-user')).rejects.toMatchObject({ status: 403 });
  });

  it('обновляет даты и пересчитывает стоимость PENDING-бронирования', async () => {
    (prisma.booking.findUnique as any).mockResolvedValue(mockBooking);
    (prisma.booking.findFirst as any).mockResolvedValue(null);
    (prisma.listing.findUnique as any).mockResolvedValue(mockListing);
    (prisma.booking.update as any).mockResolvedValue({ ...mockBooking, dateTo: new Date('2026-07-06'), totalPrice: 5000 });

    const result = await bookingsService.update(mockBooking.id, mockBooking.userId, { dateTo: '2026-07-06' });

    expect(result).toMatchObject({ totalPrice: 5000 });
    expect(prisma.booking.update).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { id: mockBooking.id },
        data: expect.objectContaining({ totalPrice: 5000 }),
      }),
    );
  });

  it('возвращает 404 при обновлении отсутствующего бронирования', async () => {
    (prisma.booking.findUnique as any).mockResolvedValue(null);
    await expect(bookingsService.update('missing', mockBooking.userId, {})).rejects.toMatchObject({ status: 404 });
  });

  it('не даёт обновлять чужое бронирование', async () => {
    (prisma.booking.findUnique as any).mockResolvedValue(mockBooking);
    await expect(bookingsService.update(mockBooking.id, 'other-user', {})).rejects.toMatchObject({ status: 403 });
  });

  it('не даёт обновлять бронирование не в статусе PENDING', async () => {
    (prisma.booking.findUnique as any).mockResolvedValue({ ...mockBooking, status: 'CONFIRMED' });
    await expect(bookingsService.update(mockBooking.id, mockBooking.userId, {})).rejects.toMatchObject({ status: 400 });
  });

  it('проверяет, что дата выезда позже даты заезда при обновлении', async () => {
    (prisma.booking.findUnique as any).mockResolvedValue(mockBooking);
    await expect(
      bookingsService.update(mockBooking.id, mockBooking.userId, { dateFrom: '2026-07-06', dateTo: '2026-07-05' }),
    ).rejects.toMatchObject({ status: 400 });
  });

  it('возвращает 409 при конфликте дат во время обновления', async () => {
    (prisma.booking.findUnique as any).mockResolvedValue(mockBooking);
    (prisma.booking.findFirst as any).mockResolvedValue({ ...mockBooking, id: 'another-booking' });

    await expect(bookingsService.update(mockBooking.id, mockBooking.userId, { dateTo: '2026-07-06' })).rejects.toMatchObject({
      status: 409,
    });
  });

  it('возвращает 400, если при создании дата выезда не позже даты заезда', async () => {
    (prisma.listing.findUnique as any).mockResolvedValue(mockListing);
    await expect(
      bookingsService.create(mockBooking.userId, { listingId: mockBooking.listingId, dateFrom: '2026-07-05', dateTo: '2026-07-05' }),
    ).rejects.toMatchObject({ status: 400 });
  });

  it('возвращает 404 при отмене отсутствующего бронирования', async () => {
    (prisma.booking.findUnique as any).mockResolvedValue(null);
    await expect(bookingsService.cancel('missing', mockBooking.userId)).rejects.toMatchObject({ status: 404 });
  });
});
