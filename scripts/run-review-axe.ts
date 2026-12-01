import { chromium } from '@playwright/test';
import { PrismaClient } from '@prisma/client';
import * as fs from 'fs';
import * as path from 'path';

const testDbUrl =
  process.env.DATABASE_URL_TEST ||
  'postgresql://postgres:postgres@localhost:5432/akiracozer_test?schema=public';

const prisma = new PrismaClient({
  datasources: { db: { url: testDbUrl } },
});

const solidRedSvg =
  'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600"><rect width="800" height="600" fill="%238f0a0a"/></svg>';
const solidBlueSvg =
  'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600"><rect width="800" height="600" fill="%23041b84"/></svg>';

async function seedTestFixtures() {
  console.log('Seeding test fixtures in test DB:', testDbUrl.replace(/:[^:@]+@/, ':***@'));

  // 1. Portfolio Item
  await prisma.portfolioItem.upsert({
    where: { slug: 'test-fixture-kabuto' },
    update: {
      title: '[TEST FIXTURE] Mastercraft Kabuto',
      summary: 'High-density articulated stage build fixture for craftsmanship testing.',
      status: 'PUBLISHED',
      type: 'COSPLAY',
      coverImage: solidRedSvg,
      year: 2026,
      series: 'Ghost Atelier',
    },
    create: {
      id: 'test-fixture-kabuto',
      slug: 'test-fixture-kabuto',
      title: '[TEST FIXTURE] Mastercraft Kabuto',
      summary: 'High-density articulated stage build fixture for craftsmanship testing.',
      status: 'PUBLISHED',
      type: 'COSPLAY',
      coverImage: solidRedSvg,
      year: 2026,
      series: 'Ghost Atelier',
      body: '<p>Test fixture detailed craftsmanship documentation content with step-by-step breakdown.</p>',
    },
  });

  // 2. Build Book
  await prisma.buildBook.upsert({
    where: { slug: 'test-fixture-buildbook' },
    update: {
      title: '[TEST FIXTURE] High-Density EVA Foam Masterclass',
      summary: 'Comprehensive foam forming and hardening masterclass test fixture.',
      status: 'PUBLISHED',
      coverImage: solidBlueSvg,
      difficulty: 'INTERMEDIATE',
      estimatedHours: 14,
      materials: JSON.stringify([
        { name: 'EVA Foam 10mm High-Density', quantity: '2 sheets', note: '100kg/m3' },
        { name: 'Contact Cement', quantity: '500ml', note: 'Neoprene grade' },
      ]),
      steps: JSON.stringify([
        {
          id: 'step-1',
          title: 'Pattern Layout & Precision Beveling',
          content: '<p>Transfer full-scale blueprint patterns onto high-density EVA sheet with silver gel pen.</p>',
          imageUrl: solidBlueSvg,
        },
      ]),
    },
    create: {
      id: 'test-fixture-buildbook',
      slug: 'test-fixture-buildbook',
      title: '[TEST FIXTURE] High-Density EVA Foam Masterclass',
      summary: 'Comprehensive foam forming and hardening masterclass test fixture.',
      status: 'PUBLISHED',
      coverImage: solidBlueSvg,
      difficulty: 'INTERMEDIATE',
      estimatedHours: 14,
      materials: JSON.stringify([
        { name: 'EVA Foam 10mm High-Density', quantity: '2 sheets', note: '100kg/m3' },
        { name: 'Contact Cement', quantity: '500ml', note: 'Neoprene grade' },
      ]),
      steps: JSON.stringify([
        {
          id: 'step-1',
          title: 'Pattern Layout & Precision Beveling',
          content: '<p>Transfer full-scale blueprint patterns onto high-density EVA sheet with silver gel pen.</p>',
          imageUrl: solidBlueSvg,
        },
      ]),
    },
  });

  // 3. Featured Build
  const existingBuild = await prisma.featuredBuild.findFirst({
    where: { builderName: '[TEST FIXTURE] Artisan Builder' },
  });
  if (existingBuild) {
    await prisma.featuredBuild.update({
      where: { id: existingBuild.id },
      data: {
        caption: 'Mastercraft articulated armor constructed using Akira blueprints.',
        image: solidRedSvg,
        permissionConfirmed: true,
        status: 'PUBLISHED',
      },
    });
  } else {
    await prisma.featuredBuild.create({
      data: {
        builderName: '[TEST FIXTURE] Artisan Builder',
        caption: 'Mastercraft articulated armor constructed using Akira blueprints.',
        image: solidRedSvg,
        alt: '[TEST FIXTURE] Armor Build',
        permissionConfirmed: true,
        status: 'PUBLISHED',
        sortOrder: 1,
      },
    });
  }

  // 4. Terms ContentBlock
  await prisma.contentBlock.upsert({
    where: { key: 'terms' },
    update: {
      title: 'Terms of Service',
      published: true,
      body: JSON.stringify([
        {
          id: 'b1',
          type: 'text',
          title: 'Personal License Only',
          content: '<p>All Akira Cozer digital blueprints, 3D printing STL files, and patterns are licensed exclusively for private personal fabrication and stage competition wear. Commercial casting, resale, distribution, or unauthorized mass manufacture is strictly prohibited.</p>',
        },
      ]),
    },
    create: {
      key: 'terms',
      title: 'Terms of Service',
      published: true,
      body: JSON.stringify([
        {
          id: 'b1',
          type: 'text',
          title: 'Personal License Only',
          content: '<p>All Akira Cozer digital blueprints, 3D printing STL files, and patterns are licensed exclusively for private personal fabrication and stage competition wear. Commercial casting, resale, distribution, or unauthorized mass manufacture is strictly prohibited.</p>',
        },
      ]),
    },
  });

  // 5. Privacy ContentBlock
  await prisma.contentBlock.upsert({
    where: { key: 'privacy' },
    update: {
      title: 'Privacy Policy',
      published: true,
      body: JSON.stringify([
        {
          id: 'b1',
          type: 'text',
          title: 'Customer Data Governance',
          content: '<p>We collect essential account and order information solely to deliver digital downloads and manage artisan commissions. We never monetize or sell personal identity data to third-party advertising networks.</p>',
        },
      ]),
    },
    create: {
      key: 'privacy',
      title: 'Privacy Policy',
      published: true,
      body: JSON.stringify([
        {
          id: 'b1',
          type: 'text',
          title: 'Customer Data Governance',
          content: '<p>We collect essential account and order information solely to deliver digital downloads and manage artisan commissions. We never monetize or sell personal identity data to third-party advertising networks.</p>',
        },
      ]),
    },
  });

  console.log('Test fixtures successfully seeded.');
}

async function main() {
  await seedTestFixtures();

  const outDir = path.resolve(process.cwd(), 'design', 'review');
  if (!fs.existsSync(outDir)) {
    fs.mkdirSync(outDir, { recursive: true });
  }

  const axeScriptPath = require.resolve('axe-core/axe.min.js');
  const axeSource = fs.readFileSync(axeScriptPath, 'utf8');

  const pages = [
    { name: 'about', url: '/about' },
    { name: 'portfolio', url: '/portfolio' },
    { name: 'portfolio-slug', url: '/portfolio/test-fixture-kabuto' },
    { name: 'tutorials', url: '/tutorials' },
    { name: 'tutorials-slug', url: '/tutorials/test-fixture-buildbook' },
    { name: 'featured', url: '/featured' },
    { name: 'contact', url: '/contact' },
    { name: 'terms', url: '/terms' },
    { name: 'privacy', url: '/privacy' },
    { name: 'login', url: '/login' },
  ];

  const browser = await chromium.launch();
  const axeResults: Record<string, number> = {};

  try {
    for (const p of pages) {
      // 1440 width
      const context1440 = await browser.newContext({
        viewport: { width: 1440, height: 900 },
      });
      const page1440 = await context1440.newPage();
      await page1440.goto(`http://localhost:5000${p.url}`, { waitUntil: 'networkidle' });
      const imgPath1440 = path.join(outDir, `${p.name}-1440.png`);
      await page1440.screenshot({ path: imgPath1440, fullPage: true });

      // Run axe on 1440 desktop view
      await page1440.evaluate(axeSource);
      const results: any = await page1440.evaluate(async () => {
        // @ts-ignore
        return await axe.run();
      });
      axeResults[p.name] = results.violations?.length || 0;
      if (results.violations?.length > 0) {
        console.log(`[Axe Violations on ${p.name}]`, results.violations.map((v: any) => `${v.id}: ${v.description} (${v.nodes.length} nodes)`));
      }
      await context1440.close();

      // 390 width
      const context390 = await browser.newContext({
        viewport: { width: 390, height: 844 },
      });
      const page390 = await context390.newPage();
      await page390.goto(`http://localhost:5000${p.url}`, { waitUntil: 'networkidle' });
      const imgPath390 = path.join(outDir, `${p.name}-390.png`);
      await page390.screenshot({ path: imgPath390, fullPage: true });
      await context390.close();
    }

    console.log('\n--- AXE ACCESSIBILITY VIOLATION COUNTS ---');
    for (const [name, count] of Object.entries(axeResults)) {
      console.log(`${name}: ${count} violations`);
    }
    console.log('------------------------------------------');
  } finally {
    await browser.close();
    await prisma.$disconnect();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
