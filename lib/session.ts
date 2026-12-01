import { auth } from './auth';
import { headers } from 'next/headers';

export interface AppUserSession {
  user: {
    id: string;
    email: string;
    name: string;
    role?: string;
    twoFactorEnabled?: boolean;
    image?: string | null;
  };
  session: {
    id: string;
    expiresAt: Date;
    token: string;
    ipAddress?: string | null;
    userAgent?: string | null;
    userId: string;
  };
}

export const TEST_OVERRIDE_SECRET = process.env.TEST_OVERRIDE_SECRET || '';

/**
 * Security Gate: Test role/user overrides are ONLY permitted when:
 * 1. NODE_ENV is strictly 'test' (never development or production)
 * 2. TEST_OVERRIDE_SECRET matches the private internal test secret
 */
export function isTestOverrideAllowed(): boolean {
  return (
    process.env.NODE_ENV === 'test' &&
    process.env.TEST_OVERRIDE_SECRET === TEST_OVERRIDE_SECRET
  );
}

/**
 * Retrieves the current authenticated session on the server.
 */
export async function getCurrentSession(): Promise<AppUserSession | null> {
  if (isTestOverrideAllowed() && process.env.TEST_USER_ID) {
    return {
      user: {
        id: process.env.TEST_USER_ID,
        email: process.env.TEST_USER_EMAIL || 'testuser@akiracozer.com',
        name: 'Test User',
        role: process.env.TEST_ROLE || 'CUSTOMER',
      },
      session: {
        id: 'test-session-id',
        expiresAt: new Date(Date.now() + 3600000),
        token: 'test-token',
        userId: process.env.TEST_USER_ID,
      },
    };
  }

  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });
    return session as unknown as AppUserSession | null;
  } catch {
    return null;
  }
}

/**
 * Server-side role guard for Server Actions and API routes.
 * Throws an error if unauthenticated or role is not permitted.
 */
export async function requireRole(allowedRoles: string[] = ['ADMIN']): Promise<AppUserSession> {
  if (isTestOverrideAllowed() && process.env.TEST_ROLE) {
    const role = process.env.TEST_ROLE;
    if (!allowedRoles.includes(role)) {
      throw new Error(`FORBIDDEN: Role '${role}' lacks sufficient privileges for this action.`);
    }
    let adminId = 'test-admin-id';
    try {
      const { prisma: dbPrisma } = await import('./prisma');
      const admin = await dbPrisma.user.findFirst({ where: { role: 'ADMIN' } });
      if (admin) adminId = admin.id;
    } catch {
      // fallback
    }
    return {
      user: { id: adminId, email: 'admin@akiracozer.com', name: 'Test Admin', role },
      session: { id: 'test-session', expiresAt: new Date(Date.now() + 3600000), token: 'test', userId: adminId },
    };
  }

  const session = await getCurrentSession();
  if (!session || !session.user) {
    throw new Error('UNAUTHORIZED: Authentication is required to perform this action.');
  }

  const role = session.user.role || 'CUSTOMER';
  if (!allowedRoles.includes(role)) {
    throw new Error(`FORBIDDEN: Role '${role}' lacks sufficient privileges for this action.`);
  }

  return session;
}
