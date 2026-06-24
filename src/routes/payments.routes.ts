import { Router } from 'express';
import { paymentsService } from '../services/payments.service';
import { authMiddleware } from '../middleware/auth.middleware';
import { requireRole } from '../middleware/role.middleware';
import { validateBody } from '../middleware/validate.middleware';
import { createPaymentSchema, updatePaymentStatusSchema } from '../schemas/payment.schema';

export const paymentsRouter = Router();

/**
 * @openapi
 * /api/payments/{id}:
 *   get:
 *     summary: Получить платёж
 *     tags: [Payments]
 *     security: [{ BearerAuth: [] }]
 *     parameters: [{ in: path, name: id, required: true, schema: { type: string } }]
 *     responses:
 *       200: { description: OK }
 */
paymentsRouter.get('/:id', authMiddleware, async (req, res, next) => {
  try {
    res.json(await paymentsService.getById(req.params.id, req.user!.userId));
  } catch (e) {
    next(e);
  }
});

/**
 * @openapi
 * /api/payments:
 *   post:
 *     summary: Создать платёж по бронированию
 *     tags: [Payments]
 *     security: [{ BearerAuth: [] }]
 *     responses:
 *       201: { description: Создан }
 */
paymentsRouter.post('/', authMiddleware, validateBody(createPaymentSchema), async (req, res, next) => {
  try {
    res.status(201).json(await paymentsService.create(req.user!.userId, req.body));
  } catch (e) {
    next(e);
  }
});

/**
 * @openapi
 * /api/payments/{id}/status:
 *   patch:
 *     summary: Изменить статус платежа (ADMIN)
 *     tags: [Payments]
 *     security: [{ BearerAuth: [] }]
 *     parameters: [{ in: path, name: id, required: true, schema: { type: string } }]
 *     responses:
 *       200: { description: OK }
 *       400: { description: Недопустимый переход статуса }
 */
paymentsRouter.patch(
  '/:id/status',
  authMiddleware,
  requireRole('ADMIN'),
  validateBody(updatePaymentStatusSchema),
  async (req, res, next) => {
    try {
      res.json(await paymentsService.updateStatus(req.params.id, req.body.status));
    } catch (e) {
      next(e);
    }
  },
);
