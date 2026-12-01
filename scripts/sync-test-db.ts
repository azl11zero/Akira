import { execSync } from 'child_process';

const testDbUrl =
  process.env.DATABASE_URL_TEST ||
  process.env.DATABASE_URL ||
  'postgresql://postgres:postgres@localhost:5432/akiracozer_test?schema=public';

async function main() {
  console.log('[db:test:sync] Syncing schema to test DB:', testDbUrl.replace(/:[^:@]+@/, ':***@'));
  execSync('npx.cmd prisma db push --accept-data-loss', {
    env: { ...process.env, DATABASE_URL: testDbUrl },
    stdio: 'inherit',
  });

  console.log('[db:test:sync] Seeding test DB...');
  execSync('npx.cmd tsx prisma/seed.ts', {
    env: { ...process.env, DATABASE_URL: testDbUrl },
    stdio: 'inherit',
  });

  // Copy media and hero slides from dev to test DB if dev DB has them
  try {
    const devDbUrl = process.env.DATABASE_URL_DEV || 'postgresql://postgres:postgres@localhost:5432/akiracozer?schema=public';
    const { PrismaClient } = require('@prisma/client');
    const devDb = new PrismaClient({ datasources: { db: { url: devDbUrl } } });
    const testDb = new PrismaClient({ datasources: { db: { url: testDbUrl } } });
    const media = await devDb.media.findMany();
    for (const m of media) {
      await testDb.media.upsert({ where: { id: m.id }, update: m, create: m });
    }
    const slides = await devDb.heroSlide.findMany();
    for (const s of slides) {
      await testDb.heroSlide.upsert({ where: { id: s.id }, update: s, create: s });
    }
    await devDb.$disconnect();
    await testDb.$disconnect();
  } catch {}

  console.log('[db:test:sync] Test DB sync and seed complete.');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
