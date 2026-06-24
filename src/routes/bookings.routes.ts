import { Router } from 'express';
import { bookingsService } from '../services/bookings.service';
import { authMiddleware } from '../middleware/auth.middleware';
import { validateBody } from '../middleware/validate.middleware';
import { createBookingSchema, updateBookingSchema } from '../schemas/booking.schema';

export const bookingsRouter = Router();

/**
 * @openapi
 * /api/bookings:
 *   get:
 *     summary: Список своих бронирований
 *     tags: [Bookings]
 *     security: [{ BearerAuth: [] }]
 *     responses:
 *       200: { description: OK }
 *       401: { description: Не авторизован }
 */
bookingsRouter.get('/', authMiddleware, async (req, res, next) => {
  try {
    const bookings = await bookingsService.getByUser(req.user!.userId);
    res.json(bookings);
  } catch (e) {
    next(e);
  }
});

/**
 * @openapi
 * /api/bookings/{id}:
 *   get:
 *     summary: Своё бронирование (с листингом и платежом)
 *     tags: [Bookings]
 *     security: [{ BearerAuth: [] }]
 *     parameters: [{ in: path, name: id, required: true, schema: { type: string } }]
 *     responses:
 *       200: { description: OK }
 *       403: { description: Доступ запрещён }
 *       404: { description: Не найдено }
 */
bookingsRouter.get('/:id', authMiddleware, async (req, res, next) => {
  try {
    const booking = await bookingsService.getById(req.params.id, req.user!.userId);
    res.json(booking);
  } catch (e) {
    next(e);
  }
});

/**
 * @openapi
 * /api/bookings:
 *   post:
 *     summary: Создать бронирование
 *     tags: [Bookings]
 *     security: [{ BearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { $ref: '#/components/schemas/CreateBookingRequest' }
 *     responses:
 *       201: { description: Бронирование создано }
 *       401: { description: Не авторизован }
 *       404: { description: Объект не найден или неактивен }
 *       409: { description: Даты недоступны }
 */
bookingsRouter.post('/', authMiddleware, validateBody(createBookingSchema), async (req, res, next) => {
  try {
    const booking = await bookingsService.create(req.user!.userId, req.body);
    res.status(201).json(booking);
  } catch (e) {
    next(e);
  }
});

/**
 * @openapi
 * /api/bookings/{id}:
 *   patch:
 *     summary: Изменить даты бронирования (только PENDING)
 *     tags: [Bookings]
 *     security: [{ BearerAuth: [] }]
 *     parameters: [{ in: path, name: id, required: true, schema: { type: string } }]
 *     responses:
 *       200: { description: OK }
 *       400: { description: Не PENDING }
 *       409: { description: Конфликт дат }
 */
bookingsRouter.patch('/:id', authMiddleware, validateBody(updateBookingSchema), async (req, res, next) => {
  try {
    const booking = await bookingsService.update(req.params.id, req.user!.userId, req.body);
    res.json(booking);
  } catch (e) {
    next(e);
  }
});

/**
 * @openapi
 * /api/bookings/{id}:
 *   delete:
 *     summary: Отменить бронирование (status=CANCELLED, не удаляется)
 *     tags: [Bookings]
 *     security: [{ BearerAuth: [] }]
 *     parameters: [{ in: path, name: id, required: true, schema: { type: string } }]
 *     responses:
 *       200: { description: Отменено }
 *       403: { description: Чужое бронирование }
 *       400: { description: Уже отменено/завершено }
 */
bookingsRouter.delete('/:id', authMiddleware, async (req, res, next) => {
  try {
    const booking = await bookingsService.cancel(req.params.id, req.user!.userId);
    res.json(booking);
  } catch (e) {
    next(e);
  }
});
