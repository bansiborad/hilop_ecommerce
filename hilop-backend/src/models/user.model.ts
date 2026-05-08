import bcrypt from 'bcryptjs';
import mongoose, { Schema, type Document } from 'mongoose';

export const userRoles = ['customer', 'admin', 'super_admin'] as const;
export type UserRole = (typeof userRoles)[number];

export interface IUser extends Document {
  email: string;
  passwordHash?: string;
  firstName: string;
  lastName: string;
  phone?: string;
  avatarUrl?: string;
  emailVerified: boolean;
  phoneVerified: boolean;
  role: UserRole;
  blocked: boolean;
  oauthProvider?: 'google' | 'apple';
  oauthId?: string;
  biometricEnabled: boolean;
  lastLoginAt?: Date;
  createdAt: Date;
  updatedAt: Date;
  comparePassword(candidate: string): Promise<boolean>;
}

const userSchema = new Schema<IUser>(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    passwordHash: { type: String, select: false },
    firstName: { type: String, required: true, trim: true },
    lastName: { type: String, required: true, trim: true },
    phone: { type: String, trim: true, sparse: true },
    avatarUrl: String,
    emailVerified: { type: Boolean, default: false },
    phoneVerified: { type: Boolean, default: false },
    role: { type: String, enum: userRoles, default: 'customer', index: true },
    blocked: { type: Boolean, default: false, index: true },
    oauthProvider: { type: String, enum: ['google', 'apple'] },
    oauthId: String,
    biometricEnabled: { type: Boolean, default: false },
    lastLoginAt: Date
  },
  { timestamps: true }
);

userSchema.index({ email: 1 }, { unique: true });
userSchema.index({ oauthProvider: 1, oauthId: 1 }, { sparse: true });

userSchema.methods.comparePassword = async function (candidate: string): Promise<boolean> {
  const hash = this.passwordHash as string | undefined;
  if (!hash) return false;
  return bcrypt.compare(candidate, hash);
};

export const User = mongoose.model<IUser>('User', userSchema);
