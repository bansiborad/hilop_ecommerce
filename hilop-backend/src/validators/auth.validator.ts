import { z } from 'zod';

export const verifySignupSchema = z.object({
  email: z.string().email(),
  code: z.string().length(6)
});

export const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8).max(128),
  firstName: z.string().min(1).max(80),
  lastName: z.string().min(1).max(80),
  phone: z.string().optional()
});

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
  deviceId: z.string().optional()
});

export const refreshSchema = z.object({
  refreshToken: z.string().min(10)
});

export const otpRequestSchema = z.object({
  email: z.string().email(),
  purpose: z.enum(['signup', 'login', 'reset_password', 'email_verify'])
});

export const otpVerifySchema = z.object({
  email: z.string().email(),
  code: z.string().length(6),
  purpose: z.enum(['signup', 'login', 'reset_password', 'email_verify'])
});

export const forgotPasswordSchema = z.object({
  email: z.string().email()
});

export const resetPasswordSchema = z.object({
  email: z.string().email(),
  code: z.string().length(6),
  newPassword: z.string().min(8).max(128)
});

export const socialLoginSchema = z.object({
  provider: z.enum(['google', 'apple']),
  idToken: z.string().min(10),
  email: z.string().email().optional(),
  firstName: z.string().optional(),
  lastName: z.string().optional()
});
