import compression from 'compression';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import express from 'express';
import rateLimit from 'express-rate-limit';
import helmet from 'helmet';
import { env } from './config/env.js';
import { errorHandler } from './middleware/error-handler.js';
import { notFoundHandler } from './middleware/not-found.js';
import { authRouter } from './routes/auth.routes.js';
import { healthRouter } from './routes/health.routes.js';
import { organizationRouter } from './routes/organization.routes.js';
import { aircraftRouter } from './routes/aircraft.routes.js';

export const app = express();

app.disable('x-powered-by');
app.use(helmet());
app.use(cors({ origin: env.CORS_ORIGIN, credentials: true }));
app.use(compression());
app.use(express.json({ limit: '1mb' }));
app.use(cookieParser());
app.use(express.urlencoded({ extended: false, limit: '1mb' }));

app.get('/api/v1', (_req, res) => {
  res.status(200).json({ success: true, data: { name: 'HangarIQ API', version: 'v1' } });
});

app.use('/api/v1/health', healthRouter);
app.use('/api/v1/auth', rateLimit({ windowMs: 15 * 60 * 1000, limit: 30, standardHeaders: true, legacyHeaders: false }), authRouter);
app.use('/api/v1/organizations', organizationRouter);
app.use('/api/v1/aircraft', aircraftRouter);
app.use(notFoundHandler);
app.use(errorHandler);
