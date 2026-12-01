import { z } from 'zod';

const envSchema = z.object({
  DATABASE_URL: z.string().url().optional(),
  BETTER_AUTH_SECRET: z.string().min(16).default('akira-cozer-ultra-secure-phase3-secret-key-2026'),
  BETTER_AUTH_URL: z.string().url().default('http://localhost:3000'),
  NEXT_PUBLIC_APP_URL: z.string().url().default('https://akiracozer.com'),
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  STORAGE_PROVIDER: z.enum(['s3', 'r2', 'local']).default('r2'),
  PAYMENT_PROVIDER: z.string().default('stripe'),
  NEXT_PUBLIC_SENTRY_DSN: z.string().optional(),
});

export type Env = z.infer<typeof envSchema>;

let validatedEnv: Env | null = null;

export function getValidatedEnv(): Env {
  if (validatedEnv) return validatedEnv;

  const result = envSchema.safeParse(process.env);
  if (!result.success) {
    const errorDetails = result.error.issues
      .map((i) => `  - ${i.path.join('.')}: ${i.message}`)
      .join('\n');
    console.error(`[ENV VALIDATION ERROR] Invalid environment configuration:\n${errorDetails}`);
    if (process.env.NODE_ENV === 'production' && !process.env.PLAYWRIGHT) {
      throw new Error(`Failed to boot: Invalid environment configuration:\n${errorDetails}`);
    }
    // In dev / test fallback to default parse
    validatedEnv = envSchema.parse({
      ...process.env,
      BETTER_AUTH_SECRET: process.env.BETTER_AUTH_SECRET || 'akira-cozer-ultra-secure-phase3-secret-key-2026',
    });
    return validatedEnv;
  }

  validatedEnv = result.data;
  return validatedEnv;
}

// Auto-run validation at boot
getValidatedEnv();
