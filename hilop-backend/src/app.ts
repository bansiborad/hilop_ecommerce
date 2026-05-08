import compression from 'compression';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import express, { type Application } from 'express';
import helmet from 'helmet';
import hpp from 'hpp';
import mongoSanitize from 'express-mongo-sanitize';
import morgan from 'morgan';
import { env } from './config/env';
import { ApiError, errorHandler } from './middlewares/error.middleware';
import { rateLimiter } from './middlewares/rateLimiter.middleware';
import { securityHeaders } from './middlewares/security.middleware';
import { routes } from './routes/index';
import { stream } from './utils/logger';

export function createApp(): Application {
  const app = express();

  app.set('trust proxy', 1);
  app.use(helmet({ contentSecurityPolicy: env.NODE_ENV === 'production' }));
  app.use(securityHeaders);
  app.use(compression());
  app.use(
    cors({
      origin: env.CORS_ORIGINS,
      credentials: true
    })
  );
  app.use(express.json({ limit: '2mb' }));
  app.use(express.urlencoded({ extended: true, limit: '2mb' }));
  app.use(cookieParser(env.COOKIE_SECRET));
  app.use(mongoSanitize());
  app.use(hpp());
  app.use(rateLimiter);

  if (env.NODE_ENV !== 'test') {
    app.use(morgan('combined', { stream }));
  }

  app.get('/health', (_req, res) => {
    res.status(200).json({ status: 'ok', service: 'hilop-api', ts: new Date().toISOString() });
  });

  app.use('/api/v1', routes);

  app.use((_req, _res, next) => next(new ApiError('Route not found', 404)));
  app.use(errorHandler);

  return app;
}
