import crypto from 'node:crypto';

export function hashToken(raw: string): string {
  return crypto.createHash('sha256').update(raw).digest('hex');
}

export function randomToken(bytes = 32): string {
  return crypto.randomBytes(bytes).toString('hex');
}

export function randomOtp(length = 6): string {
  const n = 10 ** length;
  const code = crypto.randomInt(0, n).toString().padStart(length, '0');
  return code;
}
