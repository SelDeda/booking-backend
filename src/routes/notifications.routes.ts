import { Router } from 'express';
import { notificationsService } from '../services/notifications.service';
import { authMiddleware } from '../middleware/auth.middleware';

export const notificationsRouter = Router();

/**
 * @openapi
 * /api/notifications:
 *   get:
 *     summary: Уведомления текущего пользователя
 *     tags: [Notifications]
 *     security: [{ BearerAuth: [] }]
 *     responses:
 *       200: { description: OK }
 */
notificationsRouter.get('/', authMiddleware, async (req, res, next) => {
  try {
    res.json(await notificationsService.getByUser(req.user!.userId));
  } catch (e) {
    next(e);
  }
});

/**
 * @openapi
 * /api/notifications/{id}/read:
 *   patch:
 *     summary: Отметить уведомление прочитанным
 *     tags: [Notifications]
 *     security: [{ BearerAuth: [] }]
 *     parameters: [{ in: path, name: id, required: true, schema: { type: string } }]
 *     responses:
 *       200: { description: OK }
 */
notificationsRouter.patch('/:id/read', authMiddleware, async (req, res, next) => {
  try {
    res.json(await notificationsService.markRead(req.params.id, req.user!.userId));
  } catch (e) {
    next(e);
  }
});

/**
 * @openapi
 * /api/notifications/read-all:
 *   patch:
 *     summary: Отметить все уведомления прочитанными
 *     tags: [Notifications]
 *     security: [{ BearerAuth: [] }]
 *     responses:
 *       200: { description: OK }
 */
notificationsRouter.patch('/read-all', authMiddleware, async (req, res, next) => {
  try {
    res.json(await notificationsService.markAllRead(req.user!.userId));
  } catch (e) {
    next(e);
  }
});

/**
 * @openapi
 * /api/notifications/{id}:
 *   delete:
 *     summary: Удалить уведомление
 *     tags: [Notifications]
 *     security: [{ BearerAuth: [] }]
 *     parameters: [{ in: path, name: id, required: true, schema: { type: string } }]
 *     responses:
 *       204: { description: Удалено }
 */
notificationsRouter.delete('/:id', authMiddleware, async (req, res, next) => {
  try {
    await notificationsService.remove(req.params.id, req.user!.userId);
    res.status(204).send();
  } catch (e) {
    next(e);
  }
});
