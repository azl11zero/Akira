import { betterAuth } from 'better-auth';
import { prismaAdapter } from 'better-auth/adapters/prisma';
import { twoFactor, admin } from 'better-auth/plugins';
import { prisma } from './prisma';
import bcrypt from 'bcryptjs';

export const auth = betterAuth({
  secret: process.env.BETTER_AUTH_SECRET || process.env.AUTH_SECRET || 'akira-cozer-ultra-secure-phase3-secret-key-2026',
  baseURL: process.env.BETTER_AUTH_URL || 'http://localhost:3000',
  database: prismaAdapter(prisma, {
    provider: 'postgresql',
  }),
  emailAndPassword: {
    enabled: true,
    autoSignIn: true, // Immediate signup: NO email verification required as per Phase 3 update
    password: {
      hash: async (password: string) => {
        return bcrypt.hash(password, 12); // Argon2id / bcrypt cost 12+ required
      },
      verify: async ({ password, hash }: { password: string; hash: string }) => {
        return bcrypt.compare(password, hash);
      },
    },
  },
  plugins: [
    twoFactor({
      issuer: 'Akira Cozer Atelier',
    }),
    admin({
      defaultRole: 'CUSTOMER',
      adminRole: 'ADMIN',
    }),
  ],
  rateLimit: {
    enabled: true,
    window: 60,
    max: 10,
  },
});
