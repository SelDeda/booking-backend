import { paymentRepository } from '../repositories/payment.repository';
import { bookingRepository } from '../repositories/booking.repository';
import { AppError } from '../lib/AppError';
import { PaymentStatus } from '@prisma/client';

const ALLOWED_TRANSITIONS: Record<PaymentStatus, PaymentStatus[]> = {
  PENDING: ['COMPLETED', 'FAILED'],
  COMPLETED: ['REFUNDED'],
  FAILED: [],
  REFUNDED: [],
};

export const paymentsService = {
  async getById(id: string, userId: string) {
    const payment = await paymentRepository.findById(id);
    if (!payment) throw new AppError(404, 'Платёж не найден');
    if (payment.booking.userId !== userId) throw new AppError(403, 'Доступ запрещён');
    return payment;
  },

  async create(userId: string, dto: { bookingId: string; method: 'CARD' | 'CASH' | 'ONLINE' }) {
    const booking = await bookingRepository.findById(dto.bookingId);
    if (!booking) throw new AppError(404, 'Бронирование не найдено');
    if (booking.userId !== userId) throw new AppError(403, 'Доступ запрещён');
    const existing = await paymentRepository.findByBookingId(dto.bookingId);
    if (existing) throw new AppError(409, 'Платёж для этого бронирования уже создан');
    return paymentRepository.create({
      booking: { connect: { id: dto.bookingId } },
      amount: booking.totalPrice,
      method: dto.method,
    });
  },

  async updateStatus(id: string, nextStatus: PaymentStatus) {
    const payment = await paymentRepository.findById(id);
    if (!payment) throw new AppError(404, 'Платёж не найден');
    const allowed = ALLOWED_TRANSITIONS[payment.status];
    if (!allowed.includes(nextStatus)) {
      throw new AppError(400, `Недопустимый переход статуса: ${payment.status} → ${nextStatus}`);
    }
    const updated = await paymentRepository.updateStatus(id, nextStatus);
    if (nextStatus === 'COMPLETED') {
      await bookingRepository.update(payment.bookingId, { status: 'CONFIRMED' });
    }
    return updated;
  },
};
