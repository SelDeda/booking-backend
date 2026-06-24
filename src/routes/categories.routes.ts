import { Router } from 'express';
import { categoriesService } from '../services/categories.service';
import { authMiddleware } from '../middleware/auth.middleware';
import { requireRole } from '../middleware/role.middleware';
import { validateBody } from '../middleware/validate.middleware';
import { categorySchema, updateCategorySchema } from '../schemas/category.schema';

export const categoriesRouter = Router();

/**
 * @openapi
 * /api/categories:
 *   get:
 *     summary: Список категорий
 *     tags: [Categories]
 *     responses:
 *       200: { description: OK }
 */
categoriesRouter.get('/', async (_req, res, next) => {
  try {
    res.json(await categoriesService.getMany());
  } catch (e) {
    next(e);
  }
});

/**
 * @openapi
 * /api/categories:
 *   post:
 *     summary: Создать категорию (ADMIN)
 *     tags: [Categories]
 *     security: [{ BearerAuth: [] }]
 *     responses:
 *       201: { description: Создана }
 */
categoriesRouter.post('/', authMiddleware, requireRole('ADMIN'), validateBody(categorySchema), async (req, res, next) => {
  try {
    res.status(201).json(await categoriesService.create(req.body));
  } catch (e) {
    next(e);
  }
});

/**
 * @openapi
 * /api/categories/{id}:
 *   patch:
 *     summary: Изменить категорию (ADMIN)
 *     tags: [Categories]
 *     security: [{ BearerAuth: [] }]
 *     parameters: [{ in: path, name: id, required: true, schema: { type: string } }]
 *     responses:
 *       200: { description: OK }
 */
categoriesRouter.patch('/:id', authMiddleware, requireRole('ADMIN'), validateBody(updateCategorySchema), async (req, res, next) => {
  try {
    res.json(await categoriesService.update(req.params.id, req.body));
  } catch (e) {
    next(e);
  }
});

/**
 * @openapi
 * /api/categories/{id}:
 *   delete:
 *     summary: Удалить категорию (ADMIN)
 *     tags: [Categories]
 *     security: [{ BearerAuth: [] }]
 *     parameters: [{ in: path, name: id, required: true, schema: { type: string } }]
 *     responses:
 *       204: { description: Удалена }
 */
categoriesRouter.delete('/:id', authMiddleware, requireRole('ADMIN'), async (req, res, next) => {
  try {
    await categoriesService.remove(req.params.id);
    res.status(204).send();
  } catch (e) {
    next(e);
  }
});
