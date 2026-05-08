import { Router } from 'express';
import * as auth from '../controllers/auth.controller';
import { authenticate } from '../middlewares/auth.middleware';
import { authLimiter } from '../middlewares/rateLimiter.middleware';
import { validateBody } from '../middlewares/validate.middleware';
import {
  forgotPasswordSchema,
  loginSchema,
  refreshSchema,
  registerSchema,
  resetPasswordSchema,
  socialLoginSchema,
  otpRequestSchema,
  verifySignupSchema
} from '../validators/auth.validator';

const r = Router();

r.post('/register', authLimiter, validateBody(registerSchema), auth.register);
r.post('/verify-signup', validateBody(verifySignupSchema), auth.verifySignupOtp);
r.post('/login', authLimiter, validateBody(loginSchema), auth.login);
r.post('/refresh', validateBody(refreshSchema), auth.refresh);
r.post('/logout', authenticate, auth.logout);
r.post('/otp/request', authLimiter, validateBody(otpRequestSchema), auth.requestOtp);
r.post('/forgot-password', authLimiter, validateBody(forgotPasswordSchema), auth.forgotPassword);
r.post('/reset-password', validateBody(resetPasswordSchema), auth.resetPassword);
r.post('/social', validateBody(socialLoginSchema), auth.socialLogin);

export const authRoutes = r;
