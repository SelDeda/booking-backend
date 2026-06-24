import { Router } from 'express';
import { amenitiesService } from '../services/amenities.service';
import { authMiddleware } from '../middleware/auth.middleware';
import { requireRole } from '../middleware/role.middleware';
import { validateBody } from '../middleware/validate.middleware';
import { amenitySchema } from '../schemas/amenity.schema';

export const amenitiesRouter = Router();

/**
 * @openapi
 * /api/amenities:
 *   get:
 *     summary: Список удобств
 *     tags: [Amenities]
 *     responses:
 *       200: { description: OK }
 */
amenitiesRouter.get('/', async (_req, res, next) => {
  try {
    res.json(await amenitiesService.getMany());
  } catch (e) {
    next(e);
  }
});

/**
 * @openapi
 * /api/amenities:
 *   post:
 *     summary: Создать удобство (ADMIN)
 *     tags: [Amenities]
 *     security: [{ BearerAuth: [] }]
 *     responses:
 *       201: { description: Создано }
 */
amenitiesRouter.post('/', authMiddleware, requireRole('ADMIN'), validateBody(amenitySchema), async (req, res, next) => {
  try {
    res.status(201).json(await amenitiesService.create(req.body));
  } catch (e) {
    next(e);
  }
});

/**
 * @openapi
 * /api/amenities/{id}:
 *   delete:
 *     summary: Удалить удобство (ADMIN)
 *     tags: [Amenities]
 *     security: [{ BearerAuth: [] }]
 *     parameters: [{ in: path, name: id, required: true, schema: { type: string } }]
 *     responses:
 *       204: { description: Удалено }
 */
amenitiesRouter.delete('/:id', authMiddleware, requireRole('ADMIN'), async (req, res, next) => {
  try {
    await amenitiesService.remove(req.params.id);
    res.status(204).send();
  } catch (e) {
    next(e);
  }
});
