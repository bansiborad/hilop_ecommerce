import rateLimit from 'express-rate-limit';
import { env } from '../config/env';

const windowMs = 15 * 60 * 1000;
const max = env.NODE_ENV === 'production' ? 300 : 2000;

export const rateLimiter = rateLimit({
  windowMs,
  max,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many requests, please try again later.' }
});

export const authLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 20,
  message: { success: false, message: 'Too many auth attempts. Try again later.' }
});
