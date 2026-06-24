import { Router } from 'express';
import { reviewsService } from '../services/reviews.service';
import { authMiddleware } from '../middleware/auth.middleware';
import { validateBody } from '../middleware/validate.middleware';
import { createReviewSchema, updateReviewSchema } from '../schemas/review.schema';

export const reviewsRouter = Router();

/**
 * @openapi
 * /api/reviews:
 *   get:
 *     summary: Отзывы по объекту
 *     tags: [Reviews]
 *     parameters: [{ in: query, name: listingId, required: true, schema: { type: string } }]
 *     responses:
 *       200: { description: OK }
 */
reviewsRouter.get('/', async (req, res, next) => {
  try {
    res.json(await reviewsService.getByListing(String(req.query.listingId)));
  } catch (e) {
    next(e);
  }
});

/**
 * @openapi
 * /api/reviews:
 *   post:
 *     summary: Оставить отзыв
 *     tags: [Reviews]
 *     security: [{ BearerAuth: [] }]
 *     responses:
 *       201: { description: Создан }
 *       409: { description: Отзыв уже существует }
 */
reviewsRouter.post('/', authMiddleware, validateBody(createReviewSchema), async (req, res, next) => {
  try {
    res.status(201).json(await reviewsService.create(req.user!.userId, req.body));
  } catch (e) {
    next(e);
  }
});

/**
 * @openapi
 * /api/reviews/{id}:
 *   patch:
 *     summary: Изменить свой отзыв
 *     tags: [Reviews]
 *     security: [{ BearerAuth: [] }]
 *     parameters: [{ in: path, name: id, required: true, schema: { type: string } }]
 *     responses:
 *       200: { description: OK }
 */
reviewsRouter.patch('/:id', authMiddleware, validateBody(updateReviewSchema), async (req, res, next) => {
  try {
    res.json(await reviewsService.update(req.params.id, req.user!.userId, req.body));
  } catch (e) {
    next(e);
  }
});

/**
 * @openapi
 * /api/reviews/{id}:
 *   delete:
 *     summary: Удалить свой отзыв
 *     tags: [Reviews]
 *     security: [{ BearerAuth: [] }]
 *     parameters: [{ in: path, name: id, required: true, schema: { type: string } }]
 *     responses:
 *       204: { description: Удалён }
 */
reviewsRouter.delete('/:id', authMiddleware, async (req, res, next) => {
  try {
    await reviewsService.remove(req.params.id, req.user!.userId);
    res.status(204).send();
  } catch (e) {
    next(e);
  }
});
