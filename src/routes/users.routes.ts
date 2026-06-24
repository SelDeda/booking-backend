import { Router } from 'express';
import { usersService } from '../services/users.service';
import { authMiddleware } from '../middleware/auth.middleware';
import { requireRole } from '../middleware/role.middleware';
import { validateBody } from '../middleware/validate.middleware';
import { updateUserSchema } from '../schemas/user.schema';

export const usersRouter = Router();

/**
 * @openapi
 * /api/users:
 *   get:
 *     summary: Список пользователей (с пагинацией)
 *     tags: [Users]
 *     security: [{ BearerAuth: [] }]
 *     parameters:
 *       - in: query
 *         name: page
 *         schema: { type: integer }
 *       - in: query
 *         name: pageSize
 *         schema: { type: integer }
 *     responses:
 *       200: { description: OK }
 *       403: { description: Только ADMIN }
 */
usersRouter.get('/', authMiddleware, requireRole('ADMIN'), async (req, res, next) => {
  try {
    const page = Number(req.query.page) || 1;
    const pageSize = Number(req.query.pageSize) || 20;
    const result = await usersService.getMany(page, pageSize);
    res.json(result);
  } catch (e) {
    next(e);
  }
});

/**
 * @openapi
 * /api/users/{id}:
 *   get:
 *     summary: Профиль пользователя (без поля password)
 *     tags: [Users]
 *     security: [{ BearerAuth: [] }]
 *     parameters: [{ in: path, name: id, required: true, schema: { type: string } }]
 *     responses:
 *       200: { description: OK }
 *       404: { description: Не найден }
 */
usersRouter.get('/:id', authMiddleware, async (req, res, next) => {
  try {
    const user = await usersService.getById(req.params.id);
    res.json(user);
  } catch (e) {
    next(e);
  }
});

/**
 * @openapi
 * /api/users/{id}:
 *   patch:
 *     summary: Обновить свой профиль (name, avatar)
 *     tags: [Users]
 *     security: [{ BearerAuth: [] }]
 *     parameters: [{ in: path, name: id, required: true, schema: { type: string } }]
 *     responses:
 *       200: { description: OK }
 *       403: { description: Нельзя менять чужой профиль }
 */
usersRouter.patch('/:id', authMiddleware, validateBody(updateUserSchema), async (req, res, next) => {
  try {
    const user = await usersService.update(req.params.id, req.user!.userId, req.body);
    res.json(user);
  } catch (e) {
    next(e);
  }
});

/**
 * @openapi
 * /api/users/{id}:
 *   delete:
 *     summary: Удалить пользователя и все его данные
 *     tags: [Users]
 *     security: [{ BearerAuth: [] }]
 *     parameters: [{ in: path, name: id, required: true, schema: { type: string } }]
 *     responses:
 *       204: { description: Удалён }
 *       403: { description: Только ADMIN }
 */
usersRouter.delete('/:id', authMiddleware, requireRole('ADMIN'), async (req, res, next) => {
  try {
    await usersService.remove(req.params.id);
    res.status(204).send();
  } catch (e) {
    next(e);
  }
});
