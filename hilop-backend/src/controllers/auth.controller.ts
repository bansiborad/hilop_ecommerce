import type { Request, Response, NextFunction } from 'express';
import { ApiError } from '../middlewares/error.middleware';
import { User } from '../models/user.model';
import { hashPassword, issueRefreshToken, revokeAllRefreshTokens, rotateRefreshToken, signAccessToken } from '../services/token.service';
import { createAndSendOtp, verifyOtp } from '../services/otp.service';

export async function register(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { email, password, firstName, lastName, phone } = req.body as {
      email: string;
      password: string;
      firstName: string;
      lastName: string;
      phone?: string;
    };
    const exists = await User.findOne({ email });
    if (exists) throw new ApiError('Email already registered', 409);
    const passwordHash = await hashPassword(password);
    const user = await User.create({
      email,
      passwordHash,
      firstName,
      lastName,
      phone,
      emailVerified: false
    });
    await createAndSendOtp(email, 'signup');
    res.status(201).json({
      success: true,
      message: 'Account created. Verify OTP sent to your email.',
      data: { userId: user.id }
    });
  } catch (e) {
    next(e);
  }
}

export async function verifySignupOtp(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { email, code } = req.body as { email: string; code: string };
    const ok = await verifyOtp(email, code, 'signup');
    if (!ok) throw new ApiError('Invalid or expired OTP', 400);
    const user = await User.findOne({ email });
    if (!user) throw new ApiError('User not found', 404);
    user.emailVerified = true;
    await user.save();
    const accessToken = signAccessToken({ sub: user.id, role: user.role });
    const { token: refreshToken } = await issueRefreshToken(user.id);
    res.json({
      success: true,
      data: {
        user: {
          id: user.id,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          role: user.role
        },
        accessToken,
        refreshToken
      }
    });
  } catch (e) {
    next(e);
  }
}

export async function login(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { email, password } = req.body as { email: string; password: string };
    const user = await User.findOne({ email }).select('+passwordHash');
    if (!user?.passwordHash) throw new ApiError('Invalid credentials', 401);
    const match = await user.comparePassword(password);
    if (!match) throw new ApiError('Invalid credentials', 401);
    if (user.blocked) throw new ApiError('Account suspended', 403);
    user.lastLoginAt = new Date();
    await user.save();
    const accessToken = signAccessToken({ sub: user.id, role: user.role });
    const { token: refreshToken } = await issueRefreshToken(user.id);
    res.json({
      success: true,
      data: {
        user: {
          id: user.id,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          role: user.role
        },
        accessToken,
        refreshToken
      }
    });
  } catch (e) {
    next(e);
  }
}

export async function refresh(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { refreshToken } = req.body as { refreshToken: string };
    const rotated = await rotateRefreshToken(refreshToken);
    if (!rotated) throw new ApiError('Invalid refresh token', 401);
    res.json({ success: true, data: rotated });
  } catch (e) {
    next(e);
  }
}

export async function logout(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (req.userId) await revokeAllRefreshTokens(req.userId);
    res.json({ success: true, message: 'Logged out' });
  } catch (e) {
    next(e);
  }
}

export async function requestOtp(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { email, purpose } = req.body as { email: string; purpose: 'signup' | 'login' | 'reset_password' | 'email_verify' };
    await createAndSendOtp(email, purpose);
    res.json({ success: true, message: 'OTP sent if account exists' });
  } catch (e) {
    next(e);
  }
}

export async function forgotPassword(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { email } = req.body as { email: string };
    const user = await User.findOne({ email });
    if (user) await createAndSendOtp(email, 'reset_password');
    res.json({ success: true, message: 'If an account exists, a reset code was sent.' });
  } catch (e) {
    next(e);
  }
}

export async function resetPassword(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { email, code, newPassword } = req.body as { email: string; code: string; newPassword: string };
    const ok = await verifyOtp(email, code, 'reset_password');
    if (!ok) throw new ApiError('Invalid or expired code', 400);
    const user = await User.findOne({ email });
    if (!user) throw new ApiError('User not found', 404);
    user.passwordHash = await hashPassword(newPassword);
    await user.save();
    await revokeAllRefreshTokens(user.id);
    res.json({ success: true, message: 'Password updated. Please sign in again.' });
  } catch (e) {
    next(e);
  }
}

/** Placeholder: verify Google/Apple tokens server-side in production */
export async function socialLogin(req: Request, _res: Response, next: NextFunction): Promise<void> {
  try {
    const { provider, idToken } = req.body as { provider: 'google' | 'apple'; idToken: string };
    void idToken;
    throw new ApiError(
      `Social login for ${provider} requires OAuth client configuration (Google / Apple Sign-In)`,
      501
    );
  } catch (e) {
    next(e);
  }
}
