import { bookingRepository } from '../repositories/booking.repository';
import { listingRepository } from '../repositories/listing.repository';
import { AppError } from '../lib/AppError';

function diffDays(from: Date, to: Date) {
  const ms = to.getTime() - from.getTime();
  return Math.max(1, Math.ceil(ms / (1000 * 60 * 60 * 24)));
}

export const bookingsService = {
  async create(userId: string, dto: { listingId: string; dateFrom: string; dateTo: string }) {
    const listing = await listingRepository.findById(dto.listingId);
    if (!listing || !listing.isActive) {
      throw new AppError(404, 'Объект не найден или неактивен');
    }
    if (listing.ownerId === userId) {
      throw new AppError(403, 'Нельзя забронировать собственный объект');
    }
    const dateFrom = new Date(dto.dateFrom);
    const dateTo = new Date(dto.dateTo);
    if (dateTo <= dateFrom) {
      throw new AppError(400, 'Дата выезда должна быть позже даты заезда');
    }
    const conflict = await bookingRepository.findConflicting(dto.listingId, dateFrom, dateTo);
    if (conflict) {
      throw new AppError(409, 'Даты уже забронированы');
    }
    const totalPrice = listing.price * diffDays(dateFrom, dateTo);
    return bookingRepository.create({
      user: { connect: { id: userId } },
      listing: { connect: { id: dto.listingId } },
      dateFrom,
      dateTo,
      totalPrice,
    });
  },

  async getByUser(userId: string) {
    return bookingRepository.findByUser(userId);
  },

  async getById(id: string, userId: string) {
    const booking = await bookingRepository.findById(id);
    if (!booking) throw new AppError(404, 'Бронирование не найдено');
    if (booking.userId !== userId) throw new AppError(403, 'Доступ запрещён');
    return booking;
  },

  async update(id: string, userId: string, dto: { dateFrom?: string; dateTo?: string }) {
    const booking = await bookingRepository.findById(id);
    if (!booking) throw new AppError(404, 'Бронирование не найдено');
    if (booking.userId !== userId) throw new AppError(403, 'Доступ запрещён');
    if (booking.status !== 'PENDING') throw new AppError(400, 'Изменить можно только бронирование в статусе PENDING');

    const dateFrom = dto.dateFrom ? new Date(dto.dateFrom) : booking.dateFrom;
    const dateTo = dto.dateTo ? new Date(dto.dateTo) : booking.dateTo;
    if (dateTo <= dateFrom) throw new AppError(400, 'Дата выезда должна быть позже даты заезда');

    const conflict = await bookingRepository.findConflicting(booking.listingId, dateFrom, dateTo, id);
    if (conflict) throw new AppError(409, 'Даты уже забронированы');

    const listing = await listingRepository.findById(booking.listingId);
    const totalPrice = (listing?.price ?? 0) * diffDays(dateFrom, dateTo);

    return bookingRepository.update(id, { dateFrom, dateTo, totalPrice });
  },

  async cancel(id: string, userId: string) {
    const booking = await bookingRepository.findById(id);
    if (!booking) throw new AppError(404, 'Бронирование не найдено');
    if (booking.userId !== userId) throw new AppError(403, 'Доступ запрещён');
    if (booking.status !== 'PENDING' && booking.status !== 'CONFIRMED') {
      throw new AppError(400, 'Бронирование уже отменено или завершено');
    }
    return bookingRepository.update(id, { status: 'CANCELLED' });
  },
};
