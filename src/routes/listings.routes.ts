import { Router } from 'express';
import { listingsService } from '../services/listings.service';
import { authMiddleware } from '../middleware/auth.middleware';
import { requireRole } from '../middleware/role.middleware';
import { validateBody, validateQuery } from '../middleware/validate.middleware';
import { createListingSchema, updateListingSchema, listingQuerySchema } from '../schemas/listing.schema';

export const listingsRouter = Router();

/**
 * @openapi
 * /api/listings:
 *   get:
 *     summary: Список объектов с фильтрами и пагинацией
 *     tags: [Listings]
 *     parameters:
 *       - in: query
 *         name: categoryId
 *         schema: { type: string }
 *       - in: query
 *         name: priceMax
 *         schema: { type: number }
 *       - in: query
 *         name: dateFrom
 *         schema: { type: string }
 *       - in: query
 *         name: dateTo
 *         schema: { type: string }
 *     responses:
 *       200: { description: OK }
 */
listingsRouter.get('/', validateQuery(listingQuerySchema), async (req, res, next) => {
  try {
    const { categoryId, priceMax, dateFrom, dateTo, page, pageSize } = req.query as any;
    const result = await listingsService.getMany(
      { categoryId, priceMax, dateFrom, dateTo },
      page || 1,
      pageSize || 12,
    );
    res.json(result);
  } catch (e) {
    next(e);
  }
});

/**
 * @openapi
 * /api/listings/{id}:
 *   get:
 *     summary: Объект бронирования (с удобствами и средним рейтингом)
 *     tags: [Listings]
 *     parameters: [{ in: path, name: id, required: true, schema: { type: string } }]
 *     responses:
 *       200: { description: OK }
 *       404: { description: Не найден }
 */
listingsRouter.get('/:id', async (req, res, next) => {
  try {
    const listing = await listingsService.getById(req.params.id);
    res.json(listing);
  } catch (e) {
    next(e);
  }
});

/**
 * @openapi
 * /api/listings:
 *   post:
 *     summary: Создать объект (OWNER/ADMIN)
 *     tags: [Listings]
 *     security: [{ BearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { $ref: '#/components/schemas/CreateListingRequest' }
 *     responses:
 *       201: { description: Создан }
 *       403: { description: Недостаточно прав }
 */
listingsRouter.post(
  '/',
  authMiddleware,
  requireRole('OWNER', 'ADMIN'),
  validateBody(createListingSchema),
  async (req, res, next) => {
    try {
      const listing = await listingsService.create(req.user!.userId, req.user!.role, req.body);
      res.status(201).json(listing);
    } catch (e) {
      next(e);
    }
  },
);

/**
 * @openapi
 * /api/listings/{id}:
 *   patch:
 *     summary: Изменить свой объект (или ADMIN)
 *     tags: [Listings]
 *     security: [{ BearerAuth: [] }]
 *     parameters: [{ in: path, name: id, required: true, schema: { type: string } }]
 *     responses:
 *       200: { description: OK }
 *       403: { description: Не владелец }
 *       404: { description: Не найден }
 */
listingsRouter.patch(
  '/:id',
  authMiddleware,
  requireRole('OWNER', 'ADMIN'),
  validateBody(updateListingSchema),
  async (req, res, next) => {
    try {
      const listing = await listingsService.update(req.params.id, req.user!.userId, req.user!.role, req.body);
      res.json(listing);
    } catch (e) {
      next(e);
    }
  },
);

/**
 * @openapi
 * /api/listings/{id}:
 *   delete:
 *     summary: Деактивировать объект (isActive=false), не удаляется физически
 *     tags: [Listings]
 *     security: [{ BearerAuth: [] }]
 *     parameters: [{ in: path, name: id, required: true, schema: { type: string } }]
 *     responses:
 *       200: { description: Деактивирован }
 *       403: { description: Не владелец }
 */
listingsRouter.delete('/:id', authMiddleware, requireRole('OWNER', 'ADMIN'), async (req, res, next) => {
  try {
    const listing = await listingsService.remove(req.params.id, req.user!.userId, req.user!.role);
    res.json(listing);
  } catch (e) {
    next(e);
  }
});
