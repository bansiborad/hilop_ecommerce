import jwt, { type SignOptions } from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { env } from '../config/env';
import { RefreshToken } from '../models/refreshToken.model';
import { User } from '../models/user.model';
import type { UserRole } from '../models/user.model';
import { hashToken, randomToken } from '../utils/crypto.util';

export interface AccessPayload {
  sub: string;
  role: UserRole;
}

export function signAccessToken(payload: AccessPayload): string {
  return jwt.sign(payload, env.JWT_ACCESS_SECRET, {
    expiresIn: env.JWT_ACCESS_EXPIRES
  } as SignOptions);
}

export async function issueRefreshToken(userId: string): Promise<{ token: string; expiresAt: Date }> {
  const raw = randomToken(48);
  const tokenHash = hashToken(raw);
  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + 7);

  await RefreshToken.create({
    user: userId,
    tokenHash,
    expiresAt
  });

  return { token: raw, expiresAt };
}

export async function rotateRefreshToken(
  oldRaw: string
): Promise<{ accessToken: string; refreshToken: string } | null> {
  const tokenHash = hashToken(oldRaw);
  const existing = await RefreshToken.findOne({ tokenHash });
  if (!existing || existing.expiresAt < new Date()) {
    if (existing) await existing.deleteOne();
    return null;
  }
  const userId = existing.user.toString();
  await existing.deleteOne();

  const user = await User.findById(userId);
  if (!user || user.blocked) return null;

  const accessToken = signAccessToken({ sub: userId, role: user.role });
  const { token: refreshToken } = await issueRefreshToken(userId);
  return { accessToken, refreshToken };
}

export async function revokeAllRefreshTokens(userId: string): Promise<void> {
  await RefreshToken.deleteMany({ user: userId });
}

export async function hashPassword(plain: string): Promise<string> {
  return bcrypt.hash(plain, 12);
}
