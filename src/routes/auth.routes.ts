import { Router } from 'express';
import { authService } from '../services/auth.service';
import { authMiddleware } from '../middleware/auth.middleware';
import { validateBody } from '../middleware/validate.middleware';
import { registerSchema, loginSchema, refreshSchema } from '../schemas/auth.schema';

export const authRouter = Router();

/**
 * @openapi
 * /api/auth/register:
 *   post:
 *     summary: Регистрация нового пользователя
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { $ref: '#/components/schemas/RegisterRequest' }
 *     responses:
 *       201: { description: Пользователь создан }
 *       409: { description: Email уже занят }
 */
authRouter.post('/register', validateBody(registerSchema), async (req, res, next) => {
  try {
    const result = await authService.register(req.body);
    res.status(201).json(result);
  } catch (e) {
    next(e);
  }
});

/**
 * @openapi
 * /api/auth/login:
 *   post:
 *     summary: Вход пользователя
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { $ref: '#/components/schemas/LoginRequest' }
 *     responses:
 *       200: { description: Успешный вход }
 *       401: { description: Неверный email или пароль }
 */
authRouter.post('/login', validateBody(loginSchema), async (req, res, next) => {
  try {
    const result = await authService.login(req.body);
    res.status(200).json(result);
  } catch (e) {
    next(e);
  }
});

/**
 * @openapi
 * /api/auth/refresh:
 *   post:
 *     summary: Обновить access-токен
 *     tags: [Auth]
 *     responses:
 *       200: { description: Новый access-токен }
 *       401: { description: Невалидный refresh-токен }
 */
authRouter.post('/refresh', validateBody(refreshSchema), (req, res, next) => {
  try {
    const result = authService.refresh(req.body.refreshToken);
    res.status(200).json(result);
  } catch (e) {
    next(e);
  }
});

/**
 * @openapi
 * /api/auth/logout:
 *   post:
 *     summary: Выход (инвалидация refresh-токена на клиенте)
 *     tags: [Auth]
 *     security: [{ BearerAuth: [] }]
 *     responses:
 *       204: { description: Успешный выход }
 */
authRouter.post('/logout', authMiddleware, (_req, res) => {
  res.status(204).send();
});
