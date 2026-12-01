import { prisma } from './prisma';

export interface RateLimitResult {
  success: boolean;
  remaining?: number;
  delayMs?: number;
  blockedUntil?: Date;
  message?: string;
}

// In-memory fallback if database connection is unavailable during build/CI
const fallbackMemoryStore = new Map<string, { attempts: number; lastAttempt: number; blockedUntil?: number }>();

/**
 * Calculate progressive delay in milliseconds based on failed attempt count:
 * 1-2 attempts: 0s
 * 3 attempts: 1s
 * 4 attempts: 2s
 * 5 attempts: 4s
 * 6 attempts: 8s
 * 7+ attempts: min(60s, 2^(attempts - 3))
 */
export function calculateProgressiveDelayMs(attempts: number): number {
  if (attempts < 3) return 0;
  const seconds = Math.min(60, Math.pow(2, attempts - 3));
  return seconds * 1000;
}

/**
 * Checks progressive rate limits against the database store.
 * Supports progressive delay and optional window threshold checks.
 * @param key unique identifier: e.g. `${ip}:${identity}:${action}`
 */
export async function checkRateLimit(
  key: string,
  maxAttempts?: number,
  windowMs?: number,
  lockoutMs?: number
): Promise<RateLimitResult> {
  const now = new Date();

  // If maxAttempts is specified (e.g. rate-limit threshold guard)
  if (typeof maxAttempts === 'number') {
    const entry = fallbackMemoryStore.get(key) || { attempts: 0, lastAttempt: now.getTime() };
    if (entry.blockedUntil && entry.blockedUntil > now.getTime()) {
      return {
        success: false,
        remaining: 0,
        message: 'Too many attempts. Account locked.',
      };
    }

    // If outside window, reset
    if (windowMs && now.getTime() - entry.lastAttempt > windowMs) {
      entry.attempts = 0;
    }

    entry.attempts += 1;
    entry.lastAttempt = now.getTime();

    if (entry.attempts > maxAttempts) {
      const lockDuration = lockoutMs || 60000;
      entry.blockedUntil = now.getTime() + lockDuration;
      fallbackMemoryStore.set(key, entry);
      return {
        success: false,
        remaining: 0,
        message: 'Too many attempts. Account locked.',
      };
    }

    fallbackMemoryStore.set(key, entry);
    return {
      success: true,
      remaining: Math.max(0, maxAttempts - entry.attempts),
    };
  }

  try {
    const record = await prisma.rateLimitRecord.findUnique({
      where: { key },
    });

    if (record && record.blockedUntil && record.blockedUntil > now) {
      const waitSeconds = Math.ceil((record.blockedUntil.getTime() - now.getTime()) / 1000);
      return {
        success: false,
        blockedUntil: record.blockedUntil,
        message: `Too many attempts. Progressive delay active: please wait ${waitSeconds}s before retrying.`,
      };
    }

    return { success: true };
  } catch {
    // Fallback to in-memory store if DB is unavailable
    const entry = fallbackMemoryStore.get(key);
    if (entry && entry.blockedUntil && entry.blockedUntil > now.getTime()) {
      const waitSeconds = Math.ceil((entry.blockedUntil - now.getTime()) / 1000);
      return {
        success: false,
        blockedUntil: new Date(entry.blockedUntil),
        message: `Too many attempts. Please wait ${waitSeconds}s before retrying.`,
      };
    }
    return { success: true };
  }
}

/**
 * Records a failed attempt in the database, applying progressive delay.
 */
export async function recordFailedAttempt(key: string): Promise<number> {
  const now = new Date();

  try {
    const existing = await prisma.rateLimitRecord.findUnique({ where: { key } });
    const attempts = (existing?.failedAttempts || 0) + 1;
    const delayMs = calculateProgressiveDelayMs(attempts);
    const blockedUntil = delayMs > 0 ? new Date(now.getTime() + delayMs) : null;

    await prisma.rateLimitRecord.upsert({
      where: { key },
      create: {
        key,
        failedAttempts: 1,
        lastAttemptAt: now,
        blockedUntil,
      },
      update: {
        failedAttempts: attempts,
        lastAttemptAt: now,
        blockedUntil,
      },
    });

    return delayMs;
  } catch {
    // Fallback in-memory
    const entry = fallbackMemoryStore.get(key) || { attempts: 0, lastAttempt: now.getTime() };
    entry.attempts += 1;
    entry.lastAttempt = now.getTime();
    const delayMs = calculateProgressiveDelayMs(entry.attempts);
    entry.blockedUntil = delayMs > 0 ? now.getTime() + delayMs : undefined;
    fallbackMemoryStore.set(key, entry);
    return delayMs;
  }
}

/**
 * Resets the rate limit counter upon successful authentication.
 */
export async function resetRateLimit(key: string): Promise<void> {
  try {
    await prisma.rateLimitRecord.deleteMany({
      where: { key },
    });
  } catch {
    // Ignore error if record doesn't exist
  }
  fallbackMemoryStore.delete(key);
}
