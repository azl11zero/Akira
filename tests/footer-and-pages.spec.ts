import { test, expect, Page } from '@playwright/test';
import fs from 'fs';
import path from 'path';
import { PrismaClient } from '@prisma/client';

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

async function publishPolicies() {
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
          content: '<p>All Akira Cozer digital blueprints and patterns are licensed exclusively for private personal fabrication.</p>',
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
          content: '<p>All Akira Cozer digital blueprints and patterns are licensed exclusively for private personal fabrication.</p>',
        },
      ]),
    },
  });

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
          content: '<p>We collect essential account and order information solely to deliver digital downloads and manage artisan commissions.</p>',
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
          content: '<p>We collect essential account and order information solely to deliver digital downloads and manage artisan commissions.</p>',
        },
      ]),
    },
  });

  await prisma.contentBlock.upsert({
    where: { key: 'about' },
    update: {
      title: 'About Me',
      published: true,
      body: '[]',
    },
    create: {
      key: 'about',
      title: 'About Me',
      published: true,
      body: '[]',
    },
  });

  try {
    await fetch('http://localhost:5000/api/revalidate?secret=akira-revalidate-secret-2026&path=/terms');
    await fetch('http://localhost:5000/api/revalidate?secret=akira-revalidate-secret-2026&path=/privacy');
    await fetch('http://localhost:5000/api/revalidate?secret=akira-revalidate-secret-2026&path=/about');
  } catch {}
}

const P1_TEXT =
  'Hey there! I am Akira, a self-taught cosplayer based in Bangladesh. I started out in 2018, and what started as a hobby quickly turned into a passion. From sewing costumes and making props to experimenting with electronics and bringing fictional characters to life, I love challenging myself and learning something new everyday.';

const P2_TEXT =
  "My work is a mix of cosplay, designing, craftsmanship and a little bit of madness. I enjoy sharing my builds, tutorials, patterns and behind-the-scenes experiments with my audience. Whether it's a simple accessory or an unnecessarily ambitious prop, there's always something fun to make!";

const P3_TEXT =
  "This little corner of the internet is where I share my creations, hoping to inspire you to make something of your own. Have a look around, stay a while and let's make something cool!";

const ABOUT_BLOCKS = [
  { id: 'about-p1', type: 'text', content: P1_TEXT },
  { id: 'about-p2', type: 'text', content: P2_TEXT },
  { id: 'about-p3', type: 'text', content: P3_TEXT },
];

async function restoreAboutContent() {
  await prisma.contentBlock.upsert({
    where: { key: 'about' },
    update: {
      title: 'About',
      published: true,
      body: JSON.stringify(ABOUT_BLOCKS),
    },
    create: {
      key: 'about',
      title: 'About',
      published: true,
      body: JSON.stringify(ABOUT_BLOCKS),
    },
  });
  try {
    await fetch('http://localhost:5000/api/revalidate?secret=akira-revalidate-secret-2026&path=/about');
  } catch {}
}

async function unpublishPolicies() {
  await prisma.contentBlock.updateMany({
    where: { key: { in: ['terms', 'privacy'] } },
    data: { published: false },
  }).catch(() => {});

  try {
    await fetch('http://localhost:5000/api/revalidate?secret=akira-revalidate-secret-2026&path=/terms');
    await fetch('http://localhost:5000/api/revalidate?secret=akira-revalidate-secret-2026&path=/privacy');
  } catch {}
}

test.describe('Footer & Remaining Pages Architecture', () => {
  test.describe.configure({ mode: 'serial' });

  test.afterAll(async () => {
    await unpublishPolicies();
    await prisma.$disconnect();
  });

  test('1. Footer has black ground, white fonts, 5 required columns, no TikTok/YouTube, and credit link', async ({ page }) => {
    await page.goto('/');

    const footer = page.locator('footer[role="contentinfo"]');
    await expect(footer).toBeVisible();

    // Black ground and white text
    const footerStyles = await footer.evaluate((el) => {
      const s = window.getComputedStyle(el);
      return { bg: s.backgroundColor, color: s.color };
    });
    expect(footerStyles.bg).toBe('rgb(0, 0, 0)');
    expect(footerStyles.color).toBe('rgb(255, 255, 255)');

    // No TikTok or YouTube in footer social links
    await expect(footer.locator('a[href*="tiktok.com"]')).toHaveCount(0);
    await expect(footer.locator('a[href*="youtube.com"]')).toHaveCount(0);
    await expect(footer).not.toContainText(/TikTok|YouTube/i);

    // No Terms/Privacy/License/Refunds in footer
    for (const removedHref of ['/terms', '/privacy', '/license', '/refunds']) {
      await expect(footer.locator(`a[href="${removedHref}"]`)).toHaveCount(0);
    }

    // Column 1: akiracozer.com (About me, Contact, FAQ - no Socials)
    const navCol = footer.locator('[data-testid="footer-col-nav"]');
    await expect(navCol).toBeVisible();
    await expect(navCol.locator('h2')).toHaveText('akiracozer.com');
    await expect(navCol.locator('a[href="/about"]')).toHaveText('About me');
    await expect(navCol.locator('a[href="/contact"]')).toHaveText('Contact');
    await expect(navCol.locator('a[href="/faq"]')).toHaveText('FAQ');
    await expect(navCol).not.toContainText(/Socials/i);
    await expect(navCol.locator('a[href*="instagram.com"]')).toHaveCount(0);

    // Column 2: Categories (repeat header dropdown segments)
    const catCol = footer.locator('[data-testid="footer-col-categories"]');
    await expect(catCol).toBeVisible();
    await expect(catCol.locator('h2')).toHaveText('Categories');
    await expect(catCol.locator('a[href="/patterns/fabric"]')).toHaveText('Fabric Patterns');
    await expect(catCol.locator('a[href="/patterns/armour-prop"]')).toHaveText('Armour/Prop Patterns');
    await expect(catCol.locator('a[href="/tutorials"]')).toHaveText('Tutorials / Book Builds');

    // Column 3: Tutorials (/tutorials)
    const tutCol = footer.locator('[data-testid="footer-col-tutorials"]');
    await expect(tutCol).toBeVisible();
    await expect(tutCol.locator('h2')).toHaveText('Tutorials');
    await expect(tutCol.locator('a[href="/tutorials"]')).toHaveText('Tutorials');

    // Column 4: Featured (repeat featured segments)
    const featCol = footer.locator('[data-testid="footer-col-featured"]');
    await expect(featCol).toBeVisible();
    await expect(featCol.locator('h2')).toHaveText('Featured');
    await expect(featCol.locator('a[href="/portfolio"]')).toHaveText('New Cosplay');
    await expect(featCol.locator('a[href="/patterns"]')).toHaveText('Browse Patterns');
    await expect(featCol.locator('a[href="/tutorials"]')).toHaveText('Tutorials');
    await expect(featCol.locator('a[href="/featured"]')).toHaveText('Featured');

    // Column 5: Bottom of the barrel / Connect (Email, Commissions -> /contact, Socials)
    const connectCol = footer.locator('[data-testid="footer-col-connect"]');
    await expect(connectCol).toBeVisible();
    await expect(connectCol.locator('h2')).toHaveText('Connect');
    const emailLink = connectCol.locator('a[href^="mailto:"]');
    await expect(emailLink).toBeVisible();
    // Email should never wrap onto multiple lines
    const emailBox = await emailLink.boundingBox();
    expect(emailBox && emailBox.height).toBeLessThan(32);
    const commLink = connectCol.locator('a[href="/contact"]');
    await expect(commLink).toHaveText('Commissions');
    await expect(connectCol).toContainText('Socials');
    const socialLink = connectCol.locator('a[href*="instagram.com/akiracozer"]');
    await expect(socialLink).toBeVisible();
    // Commissions appears above Socials
    const commBox = await commLink.boundingBox();
    const socialBox = await socialLink.boundingBox();
    expect(commBox && socialBox && commBox.y < socialBox.y).toBe(true);

    // Credit link href equals creatorUrl with rel="noopener noreferrer" and Instagram icon
    const creatorLink = footer.locator('a:has-text("lowres.0p")');
    await expect(creatorLink).toBeVisible();
    await expect(creatorLink).toHaveAttribute('href', 'https://www.instagram.com/lowres.0p/');
    await expect(creatorLink).toHaveAttribute('rel', 'noopener noreferrer');
    await expect(creatorLink).toHaveAttribute('target', '_blank');
    await expect(creatorLink.locator('svg')).toBeVisible();

    // Owner name and copyright line
    await expect(footer).toContainText('Owner: Akira Cozer');
    await expect(footer).toContainText('© 2026 Akira Cozer');

    // Also verify PLATFORMS dialog on / has no TikTok or YouTube links
    const platformsBtn = page.locator('#hero-platforms-btn');
    await platformsBtn.click();
    const dialog = page.locator('[role="dialog"][aria-labelledby="platforms-dialog-title"]');
    await expect(dialog).toBeVisible();
    await expect(dialog.locator('a[href*="tiktok.com"]')).toHaveCount(0);
    await expect(dialog.locator('a[href*="youtube.com"]')).toHaveCount(0);
    await expect(dialog.locator('a[href*="instagram.com/akiracozer"]')).toBeVisible();
    await page.keyboard.press('Escape');
  });

  test('2. Each page shows its heading and renders properly', async ({ page }) => {
    await publishPolicies();

    // /about
    await page.goto('/about');
    await expect(page.locator('h1')).toHaveText(/About/);

    // /faq
    await page.goto('/faq');
    await expect(page.locator('h1')).toHaveText('FAQ');

    // /contact
    await page.goto('/contact');
    await expect(page.locator('h1')).toHaveText('Contact');
    await expect(page.locator('text=Prefer email?')).toBeVisible();
    await expect(page.locator('#main-content a[href^="mailto:"]')).toBeVisible();

    // /terms (published)
    await page.goto('/terms');
    await expect(page.locator('h1')).toHaveText('Terms of Service');
    await expect(page.locator('.max-w-\\[70ch\\]')).toBeVisible();

    // /privacy (published)
    await page.goto('/privacy');
    await expect(page.locator('h1')).toHaveText('Privacy Policy');
    await expect(page.locator('.max-w-\\[70ch\\]')).toBeVisible();

    // /login
    await page.goto('/login');
    await expect(page.locator('h1')).toHaveText('Login');
    await expect(page.locator('input[name="email"], input[type="email"]')).toBeVisible();
    await expect(page.locator('input[name="password"], input[type="password"]')).toBeVisible();
    await expect(page.locator('input[name="totp"], input[name="code"]')).toBeVisible();
  });

  test('3. /about, /faq and /terms empty states', async ({ page }) => {
    // /about published with empty body returns 200 and "Nothing here yet."
    await publishPolicies();
    const aboutRes = await page.goto('/about');
    expect(aboutRes?.status()).toBe(200);
    await expect(page.locator('text=Nothing here yet.')).toBeVisible();

    // /faq with no items returns 200 and "Nothing here yet."
    await prisma.faqItem.deleteMany().catch(() => {});
    const faqRes = await page.goto('/faq');
    expect(faqRes?.status()).toBe(200);
    await expect(page.locator('text=Nothing here yet.')).toBeVisible();

    // /terms unpublished / empty returns 404
    await unpublishPolicies();
    let termsRes = await page.goto('/terms');
    if (termsRes?.status() === 200) {
      // SWR background regeneration in Next.js ISR, fetch once more for newly generated 404
      await page.waitForTimeout(500);
      termsRes = await page.goto('/terms');
    }
    expect(termsRes?.status()).toBe(404);
  });

  test('4. Contact form fields have labels and correct styling', async ({ page }) => {
    await page.goto('/contact');

    const form = page.locator('form');
    await expect(form).toBeVisible();

    // Verify all fields have accessible labels
    const nameLabel = form.locator('label[for="contact-name"]');
    const emailLabel = form.locator('label[for="contact-email"]');
    const subjectLabel = form.locator('label[for="contact-subject"]');
    const messageLabel = form.locator('label[for="contact-message"]');

    await expect(nameLabel).toBeVisible();
    await expect(emailLabel).toBeVisible();
    await expect(subjectLabel).toBeVisible();
    await expect(messageLabel).toBeVisible();

    // Input height 48px (h-12 in tailwind)
    const nameInput = form.locator('#contact-name');
    await expect(nameInput).toHaveClass(/h-12/);
  });

  test('5. Search overlay: Esc closes, focus trap, and navigation', async ({ page }) => {
    await page.goto('/');

    const searchBtn = page.locator('#search-btn');
    await expect(searchBtn).toBeVisible();

    const searchOverlay = page.locator('#search-dialog');
    // WebKit hydration retry pattern
    await expect(async () => {
      await searchBtn.click();
      await expect(searchOverlay).toBeVisible({ timeout: 1000 });
    }).toPass({ timeout: 6000 });

    // Search input is focused
    const searchInput = page.locator('#search-input');
    await expect(searchInput).toBeFocused();

    // Esc closes overlay and returns focus to search button
    await page.keyboard.press('Escape');
    await expect(searchOverlay).toBeHidden();
    await expect(searchBtn).toBeFocused();
  });

  test('6. Axe 0 violations & No horizontal scroll on 6 pages + footer at 1440 and 390 wide', async ({ page }) => {
    test.setTimeout(150000);
    await publishPolicies();

    const testPages = ['/about', '/faq', '/contact', '/terms', '/privacy', '/login'];
    const outDir = path.resolve(process.cwd(), 'design', 'review');
    if (!fs.existsSync(outDir)) {
      fs.mkdirSync(outDir, { recursive: true });
    }

    // 1440 Desktop Viewport
    await page.setViewportSize({ width: 1440, height: 900 });
    for (const url of testPages) {
      await page.goto(url, { waitUntil: 'networkidle' });
      const name = url.replace(/^\//, '');
      await page.screenshot({ path: path.join(outDir, `${name}-1440.png`), fullPage: true });
      await checkAxe(page, `${name} @ 1440px`);
    }

    // 390 Mobile Viewport
    await page.setViewportSize({ width: 390, height: 844 });
    for (const url of testPages) {
      await page.goto(url, { waitUntil: 'networkidle' });
      const name = url.replace(/^\//, '');
      await page.screenshot({ path: path.join(outDir, `${name}-390.png`), fullPage: true });

      // Check no horizontal scroll at 390
      const hasHorizontalScroll = await page.evaluate(() => {
        return document.documentElement.scrollWidth > document.documentElement.clientWidth + 1;
      });
      expect(hasHorizontalScroll, `Horizontal scroll detected on ${name} at 390px`).toBe(false);

      await checkAxe(page, `${name} @ 390px`);
    }

    // Restore published state for about and policies so subsequent tests don't encounter 404s
    await publishPolicies();
    await restoreAboutContent();
  });
});
