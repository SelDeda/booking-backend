import { describe, it, expect, vi, beforeEach } from 'vitest';
import { prisma } from '../../src/lib/prisma';
import { paymentsService } from '../../src/services/payments.service';
import { mockPayment, mockBooking } from '../helpers/mockData';

describe('PaymentsService.updateStatus', () => {
  beforeEach(() => vi.clearAllMocks());

  it('допускает переход PENDING → COMPLETED и подтверждает бронирование', async () => {
    (prisma.payment.findUnique as any).mockResolvedValue({ ...mockPayment, booking: mockBooking });
    (prisma.payment.update as any).mockResolvedValue({ ...mockPayment, status: 'COMPLETED' });
    (prisma.booking.update as any).mockResolvedValue({ ...mockBooking, status: 'CONFIRMED' });

    const result = await paymentsService.updateStatus(mockPayment.id, 'COMPLETED');
    expect(result.status).toBe('COMPLETED');
    expect(prisma.booking.update).toHaveBeenCalled();
  });

  it('допускает переход PENDING → FAILED', async () => {
    (prisma.payment.findUnique as any).mockResolvedValue({ ...mockPayment, booking: mockBooking });
    (prisma.payment.update as any).mockResolvedValue({ ...mockPayment, status: 'FAILED' });

    const result = await paymentsService.updateStatus(mockPayment.id, 'FAILED');
    expect(result.status).toBe('FAILED');
  });

  it('выбрасывает 400 при недопустимом переходе (FAILED → COMPLETED)', async () => {
    (prisma.payment.findUnique as any).mockResolvedValue({
      ...mockPayment,
      status: 'FAILED',
      booking: mockBooking,
    });

    await expect(paymentsService.updateStatus(mockPayment.id, 'COMPLETED')).rejects.toMatchObject({ status: 400 });
  });
});

describe('PaymentsService read and create operations', () => {
  beforeEach(() => vi.clearAllMocks());

  it('возвращает платёж владельцу бронирования', async () => {
    (prisma.payment.findUnique as any).mockResolvedValue({ ...mockPayment, booking: mockBooking });
    await expect(paymentsService.getById(mockPayment.id, mockBooking.userId)).resolves.toMatchObject({ id: mockPayment.id });
  });

  it('возвращает 404 при поиске отсутствующего платежа', async () => {
    (prisma.payment.findUnique as any).mockResolvedValue(null);
    await expect(paymentsService.getById('missing', mockBooking.userId)).rejects.toMatchObject({ status: 404 });
  });

  it('не даёт читать чужой платёж', async () => {
    (prisma.payment.findUnique as any).mockResolvedValue({ ...mockPayment, booking: mockBooking });
    await expect(paymentsService.getById(mockPayment.id, 'other-user')).rejects.toMatchObject({ status: 403 });
  });

  it('создаёт платёж для собственного бронирования', async () => {
    (prisma.booking.findUnique as any).mockResolvedValue(mockBooking);
    (prisma.payment.findUnique as any).mockResolvedValue(null);
    (prisma.payment.create as any).mockResolvedValue(mockPayment);

    await expect(paymentsService.create(mockBooking.userId, { bookingId: mockBooking.id, method: 'CARD' })).resolves.toEqual(mockPayment);
    expect(prisma.payment.create).toHaveBeenCalledWith({
      data: { booking: { connect: { id: mockBooking.id } }, amount: mockBooking.totalPrice, method: 'CARD' },
    });
  });

  it('возвращает 404, если бронирование для платежа не найдено', async () => {
    (prisma.booking.findUnique as any).mockResolvedValue(null);
    await expect(paymentsService.create(mockBooking.userId, { bookingId: 'missing', method: 'CARD' })).rejects.toMatchObject({ status: 404 });
  });

  it('не даёт создать платёж для чужого бронирования', async () => {
    (prisma.booking.findUnique as any).mockResolvedValue(mockBooking);
    await expect(paymentsService.create('other-user', { bookingId: mockBooking.id, method: 'CARD' })).rejects.toMatchObject({ status: 403 });
  });

  it('не даёт создать второй платёж для одного бронирования', async () => {
    (prisma.booking.findUnique as any).mockResolvedValue(mockBooking);
    (prisma.payment.findUnique as any).mockResolvedValue(mockPayment);
    await expect(paymentsService.create(mockBooking.userId, { bookingId: mockBooking.id, method: 'CARD' })).rejects.toMatchObject({ status: 409 });
  });

  it('возвращает 404 при смене статуса отсутствующего платежа', async () => {
    (prisma.payment.findUnique as any).mockResolvedValue(null);
    await expect(paymentsService.updateStatus('missing', 'COMPLETED')).rejects.toMatchObject({ status: 404 });
  });
});
