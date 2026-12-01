import { test, expect, Page } from '@playwright/test';
import fs from 'fs';
import path from 'path';
import { PrismaClient } from '@prisma/client';
import { execSync } from 'child_process';

const testDbUrl =
  process.env.DATABASE_URL_TEST ||
  process.env.DATABASE_URL ||
  'postgresql://postgres:postgres@localhost:5432/akiracozer_test?schema=public';

const prisma = new PrismaClient({
  datasources: { db: { url: testDbUrl } },
});

const axeScriptPath = require.resolve('axe-core/axe.min.js');
const axeSource = fs.readFileSync(axeScriptPath, 'utf8');

async function checkAxe(page: Page, contextName: string) {
  await page.evaluate(axeSource);
  const results = await page.evaluate(async () => {
    // @ts-ignore
    return await axe.run(document, {
      runOnly: {
        type: 'tag',
        values: ['wcag2a', 'wcag2aa'],
      },
    });
  });
  if (results.violations.length > 0) {
    console.error(`Axe violations on ${contextName}:`, JSON.stringify(results.violations, null, 2));
  }
  expect(results.violations, `Axe accessibility violations on ${contextName}`).toEqual([]);
}

const P1_TEXT =
  'Hey there! I am Akira, a self-taught cosplayer based in Bangladesh. I started out in 2018, and what started as a hobby quickly turned into a passion. From sewing costumes and making props to experimenting with electronics and bringing fictional characters to life, I love challenging myself and learning something new everyday.';

const P2_TEXT =
  "My work is a mix of cosplay, designing, craftsmanship and a little bit of madness. I enjoy sharing my builds, tutorials, patterns and behind-the-scenes experiments with my audience. Whether it's a simple accessory or an unnecessarily ambitious prop, there's always something fun to make!";

const P3_TEXT =
  "This little corner of the internet is where I share my creations, hoping to inspire you to make something of your own. Have a look around, stay a while and let's make something cool!";

test.describe('About Page: Hero Slideshow & Content', () => {
  test.describe.configure({ mode: 'serial' });

  test.beforeAll(async () => {
    const existingNav = await prisma.navItem.findFirst({
      where: { location: 'footer', href: '/about' },
    });
    if (!existingNav) {
      await prisma.navItem.create({
        data: { label: 'About', href: '/about', location: 'footer', sortOrder: 1, visible: true },
      });
    }
  });

  test.beforeEach(async () => {
    const aboutBlocks = [
      { id: 'about-p1', type: 'text', content: P1_TEXT },
      { id: 'about-p2', type: 'text', content: P2_TEXT },
      { id: 'about-p3', type: 'text', content: P3_TEXT },
    ];
    await prisma.contentBlock.upsert({
      where: { key: 'about' },
      update: {
        body: JSON.stringify(aboutBlocks),
        published: true,
      },
      create: {
        key: 'about',
        title: 'About',
        published: true,
        body: JSON.stringify(aboutBlocks),
      },
    });
    try {
      await fetch('http://localhost:5000/api/revalidate?secret=akira-revalidate-secret-2026&path=/about');
      await fetch('http://localhost:5000/api/revalidate?secret=akira-revalidate-secret-2026&tag=about-content');
    } catch {}
  });

  test('hero has same number of slides on / and /about, exactly one h1 on /about, and titleAs="p"', async ({ page }) => {
    await page.goto('/');
    await page.waitForSelector('#hero-section');
    const homeSlideText = await page.locator('#hero-section .sr-only').filter({ hasText: /Slide \d+ of \d+/ }).first().textContent();

    await page.goto('/about');
    await page.waitForSelector('#hero-section');
    const aboutSlideText = await page.locator('#hero-section .sr-only').filter({ hasText: /Slide \d+ of \d+/ }).first().textContent();
    expect(aboutSlideText).toBe(homeSlideText);
    expect(aboutSlideText).toMatch(/Slide 1 of \d+/);

    // Exactly one h1 on the entire page
    const h1s = page.locator('h1');
    await expect(h1s).toHaveCount(1);
    await expect(h1s.first()).toHaveText('About');

    // Hero title on /about is a <p>, not a heading
    const heroTitle = page.locator('#hero-section .hero__title');
    await expect(heroTitle).toBeVisible();
    const tagName = await heroTitle.evaluate((el) => el.tagName.toLowerCase());
    expect(tagName).toBe('p');
  });

  test('renders the three paragraphs character-for-character', async ({ page }) => {
    await page.goto('/about');
    if ((await page.locator('.about-paragraph').count()) === 0) {
      await page.waitForTimeout(500);
      await page.goto('/about');
    }
    const paragraphs = page.locator('.about-paragraph');
    await expect(paragraphs).toHaveCount(3);
    await expect(paragraphs.nth(0)).toHaveText(P1_TEXT);
    await expect(paragraphs.nth(1)).toHaveText(P2_TEXT);
    await expect(paragraphs.nth(2)).toHaveText(P3_TEXT);
  });

  test('layout is two columns at 1440 and one at 390', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/about');
    await page.waitForSelector('.about-grid');

    const h1Box1440 = await page.locator('h1.about-title').boundingBox();
    const bodyBox1440 = await page.locator('.about-body-col').boundingBox();
    expect(h1Box1440).not.toBeNull();
    expect(bodyBox1440).not.toBeNull();
    // At 1440: side by side (two columns)
    expect(h1Box1440!.x + h1Box1440!.width).toBeLessThanOrEqual(bodyBox1440!.x + 10);

    // Save 1440 screenshot
    fs.mkdirSync('design/review', { recursive: true });
    await page.screenshot({ path: 'design/review/about-1440.png', fullPage: true });

    // Test 390 mobile layout
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/about');
    await page.waitForSelector('.about-grid');

    const h1Box390 = await page.locator('h1.about-title').boundingBox();
    const bodyBox390 = await page.locator('.about-body-col').boundingBox();
    expect(h1Box390).not.toBeNull();
    expect(bodyBox390).not.toBeNull();
    // At 390: stacked vertically (single column, heading above text)
    expect(h1Box390!.y + h1Box390!.height).toBeLessThanOrEqual(bodyBox390!.y + 5);

    // Save 390 screenshot
    await page.screenshot({ path: 'design/review/about-390.png', fullPage: true });
  });

  test('edge-click zones work on /about and clicks on title/buttons do not change slide', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/about');
    await page.waitForSelector('#hero-section');

    const heroSection = page.locator('#hero-section');
    const heroBox = await heroSection.boundingBox();
    expect(heroBox).not.toBeNull();

    // Check click on title does not advance slide
    const heroTitle = page.locator('#hero-section .hero__title');
    const initialSlideIdx = await page.locator('#bgs .slide[data-state]').first().getAttribute('data-i');
    await heroTitle.click();
    await page.waitForTimeout(300);
    const postTitleClickIdx = await page.locator('#bgs .slide[data-state]').first().getAttribute('data-i');
    expect(postTitleClickIdx).toBe(initialSlideIdx);

    // Click right edge zone (95% width) advances slide
    await page.mouse.click(heroBox!.x + heroBox!.width * 0.95, heroBox!.y + heroBox!.height * 0.5);
    await page.waitForTimeout(1100);
    const postEdgeClickIdx = await page.locator('#bgs .slide[data-state]').first().getAttribute('data-i');
    expect(postEdgeClickIdx).not.toBe(initialSlideIdx);
  });

  test('axe 0 violations at 1440 and 390, and no horizontal scroll at 390', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/about');
    await checkAxe(page, '/about at 1440');

    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/about');
    await checkAxe(page, '/about at 390');

    const noHScroll = await page.evaluate(() => {
      return document.documentElement.scrollWidth <= document.documentElement.clientWidth;
    });
    expect(noHScroll).toBe(true);
  });

  test('footer has About link and second seed run does not overwrite edited About text', async ({ page }) => {
    await page.goto('/about');
    const footerAbout = page.locator('footer a[href="/about"]');
    await expect(footerAbout).toBeVisible();

    // Edit About text in DB
    const editedP1 = 'Custom edited Akira cosplay journey text.';
    await prisma.contentBlock.update({
      where: { key: 'about' },
      data: {
        body: JSON.stringify([
          { id: 'about-p1', type: 'text', content: editedP1 },
        ]),
      },
    });

    // Run seed script (idempotency verification)
    execSync('npx.cmd tsx prisma/seed.ts', {
      env: { ...process.env, DATABASE_URL: testDbUrl },
      stdio: 'pipe',
    });

    // Verify DB still has edited text
    const reloaded = await prisma.contentBlock.findUnique({ where: { key: 'about' } });
    expect(reloaded?.body).toContain(editedP1);

    // Restore original text
    await prisma.contentBlock.update({
      where: { key: 'about' },
      data: {
        body: JSON.stringify([
          { id: 'about-p1', type: 'text', content: P1_TEXT },
          { id: 'about-p2', type: 'text', content: P2_TEXT },
          { id: 'about-p3', type: 'text', content: P3_TEXT },
        ]),
      },
    });
  });
});
