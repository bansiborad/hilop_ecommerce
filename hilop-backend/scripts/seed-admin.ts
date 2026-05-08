/**
 * Create super_admin user: npm run seed:admin
 * Uses MONGODB_URI from .env; override with SEED_ADMIN_EMAIL / SEED_ADMIN_PASSWORD
 */
import 'dotenv/config';
import mongoose from 'mongoose';
import { User } from '../src/models/user.model';
import { hashPassword } from '../src/services/token.service';

async function main(): Promise<void> {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.error('MONGODB_URI missing');
    process.exit(1);
  }
  await mongoose.connect(uri);
  const email = process.env.SEED_ADMIN_EMAIL ?? 'admin@hilop.com';
  const password = process.env.SEED_ADMIN_PASSWORD ?? 'ChangeMe123!Secure';
  const exists = await User.findOne({ email });
  if (exists) {
    console.log('Admin already exists:', email);
    await mongoose.disconnect();
    return;
  }
  const passwordHash = await hashPassword(password);
  await User.create({
    email,
    passwordHash,
    firstName: 'Hilop',
    lastName: 'Admin',
    emailVerified: true,
    role: 'super_admin',
    blocked: false,
  });
  console.log('Created super_admin:', email);
  console.log('Use password from SEED_ADMIN_PASSWORD or default ChangeMe123!Secure');
  await mongoose.disconnect();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
