import bcrypt from 'bcryptjs';
import { env } from '../config/env';
import { Otp } from '../models/otp.model';
import type { OtpPurpose } from '../models/otp.model';
import { randomOtp } from '../utils/crypto.util';
import { sendMail } from './email.service';

const EXPIRY_MS = () => (env.OTP_EXPIRY_MINUTES ?? 10) * 60 * 1000;

export async function createAndSendOtp(email: string, purpose: OtpPurpose): Promise<string> {
  const code = randomOtp(6);
  const codeHash = await bcrypt.hash(code, 10);
  const expiresAt = new Date(Date.now() + EXPIRY_MS());

  await Otp.deleteMany({ email, purpose });
  await Otp.create({ email, codeHash, purpose, expiresAt });

  await sendMail({
    to: email,
    subject: 'Your Hilop verification code',
    text: `Your code is ${code}. It expires in ${env.OTP_EXPIRY_MINUTES ?? 10} minutes.`,
    html: `<p>Your Hilop verification code is <strong>${code}</strong>.</p>`
  });

  return code;
}

export async function verifyOtp(
  email: string,
  code: string,
  purpose: OtpPurpose
): Promise<boolean> {
  const record = await Otp.findOne({ email, purpose }).sort({ expiresAt: -1 });
  if (!record || record.expiresAt < new Date()) return false;
  const ok = await bcrypt.compare(code, record.codeHash);
  if (ok) await record.deleteOne();
  return ok;
}
