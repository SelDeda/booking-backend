import express from 'express';
import cors from 'cors';
import swaggerUi from 'swagger-ui-express';
import { swaggerSpec } from './swagger.config';
import { errorHandler } from './middleware/errorHandler.middleware';

import { authRouter } from './routes/auth.routes';
import { usersRouter } from './routes/users.routes';
import { listingsRouter } from './routes/listings.routes';
import { bookingsRouter } from './routes/bookings.routes';
import { categoriesRouter } from './routes/categories.routes';
import { reviewsRouter } from './routes/reviews.routes';
import { paymentsRouter } from './routes/payments.routes';
import { amenitiesRouter } from './routes/amenities.routes';
import { notificationsRouter } from './routes/notifications.routes';

export function createApp() {
  const app = express();

  app.use(cors({ origin: process.env.CORS_ORIGIN || '*' }));
  app.use(express.json());

  app.get('/api/health', (_req, res) => res.json({ status: 'ok' }));

  app.get('/api/docs.json', (_req, res) => res.json(swaggerSpec));
  app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

  app.use('/api/auth', authRouter);
  app.use('/api/users', usersRouter);
  app.use('/api/listings', listingsRouter);
  app.use('/api/bookings', bookingsRouter);
  app.use('/api/categories', categoriesRouter);
  app.use('/api/reviews', reviewsRouter);
  app.use('/api/payments', paymentsRouter);
  app.use('/api/amenities', amenitiesRouter);
  app.use('/api/notifications', notificationsRouter);

  app.use(errorHandler);

  return app;
}
