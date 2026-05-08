import mongoose, { Schema, type Document } from 'mongoose';

export type OtpPurpose = 'signup' | 'login' | 'reset_password' | 'email_verify';

export interface IOtp extends Document {
  email: string;
  codeHash: string;
  purpose: OtpPurpose;
  expiresAt: Date;
}

const otpSchema = new Schema<IOtp>(
  {
    email: { type: String, required: true, lowercase: true, index: true },
    codeHash: { type: String, required: true },
    purpose: { type: String, enum: ['signup', 'login', 'reset_password', 'email_verify'], required: true },
    expiresAt: { type: Date, required: true, index: true }
  },
  { timestamps: false }
);

otpSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export const Otp = mongoose.model<IOtp>('Otp', otpSchema);
