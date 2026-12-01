import { test, expect } from '@playwright/test';
import {
  savePortfolioItemAction,
  saveBuildBookAction,
} from '@/app/actions/admin';
import { sanitizeRichText } from '@/lib/sanitize';
import sitemap from '@/app/sitemap';

test.describe('Akira Cozer Phase 4c: Portfolio, Build Books & SEO', () => {

  test('draft item is 404 publicly', async ({ page }) => {
    process.env.TEST_ROLE = 'ADMIN';

    // 1. Create a draft portfolio item
    const draftPortfolioRes = await savePortfolioItemAction({
      id: 'secret-draft-armor-piece',
      title: 'Secret Draft Armor Piece',
      slug: 'secret-draft-armor-piece',
      summary: 'Confidential build not ready for publication',
      status: 'DRAFT',
    });
    expect(draftPortfolioRes.success).toBe(true);

    // 2. Create a draft build book
    const draftBookRes = await saveBuildBookAction({
      id: 'secret-draft-tutorial-book',
      title: 'Secret Draft Tutorial Book',
      slug: 'secret-draft-tutorial-book',
      summary: 'Incomplete masterclass documentation',
      status: 'DRAFT',
    });
    expect(draftBookRes.success).toBe(true);

    delete process.env.TEST_ROLE;

    // Both draft items must return 404 on public route
    const portRes = await page.goto('/portfolio/secret-draft-armor-piece');
    expect(portRes?.status()).toBe(404);

    const bookRes = await page.goto('/tutorials/secret-draft-tutorial-book');
    expect(bookRes?.status()).toBe(404);
  });

  test('published item appears at its slug and in sitemap', async ({ page }) => {
    process.env.TEST_ROLE = 'ADMIN';

    // 1. Create and publish a portfolio piece
    const pubSlug = `master-helm-${Date.now()}`;
    const pubTitle = 'Mastercraft Articulated Kabuto';

    const pubRes = await savePortfolioItemAction({
      title: pubTitle,
      slug: pubSlug,
      summary: 'High-density 1:1 scale articulated kabuto with automotive lacquer.',
      status: 'PUBLISHED',
      isFeatured: true,
    });
    expect(pubRes.success).toBe(true);

    delete process.env.TEST_ROLE;

    // 2. Item resolves at its slug with status 200
    const pageRes = await page.goto(`/portfolio/${pubSlug}`);
    expect(pageRes?.status()).toBe(200);
    await expect(page.locator('h1')).toContainText(pubTitle);

    // 3. Item is present in sitemap.xml
    const sitemapEntries = await sitemap();
    const itemUrls = sitemapEntries.map((e) => e.url);
    const hasPublishedUrl = itemUrls.some((u) => u.includes(`/portfolio/${pubSlug}`));
    expect(hasPublishedUrl).toBe(true);

    // Also verify draft item from previous test is NOT in sitemap
    const hasDraftUrl = itemUrls.some((u) => u.includes('secret-draft-armor-piece'));
    expect(hasDraftUrl).toBe(false);
  });

  test('slug collision rejected', async () => {
    process.env.TEST_ROLE = 'ADMIN';

    const collisionSlug = `oni-visor-${Date.now()}`;

    // 1. Save original item
    const firstRes = await savePortfolioItemAction({
      title: 'Original Oni Visor',
      slug: collisionSlug,
      summary: 'First piece created with unique slug.',
      status: 'PUBLISHED',
    });
    expect(firstRes.success).toBe(true);

    // 2. Attempt to save a duplicate with identical slug
    let collisionError: string | null = null;
    try {
      await savePortfolioItemAction({
        title: 'Duplicate Oni Visor Attempt',
        slug: collisionSlug,
        summary: 'Second piece attempting to claim duplicate slug.',
        status: 'PUBLISHED',
      });
    } catch (err: any) {
      collisionError = err.message;
    }

    expect(collisionError).toMatch(/(slug collision|already exists)/i);

    delete process.env.TEST_ROLE;
  });

  test('script tag in rich text is sanitized', async ({ page }) => {
    // 1. Direct rich text sanitizer unit verification
    const dirtyHtml = '<p>Normal text</p><script>window.__xss_flag = true;</script><img src="x" onerror="window.__xss_flag = true;">';
    const cleanHtml = sanitizeRichText(dirtyHtml);

    expect(cleanHtml).not.toContain('<script>');
    expect(cleanHtml).not.toContain('window.__xss_flag');
    expect(cleanHtml).not.toContain('onerror=');
    expect(cleanHtml).toContain('<p>Normal text</p>');

    // 2. DOM sanitization check on published tutorial page
    process.env.TEST_ROLE = 'ADMIN';
    const xssSlug = `xss-test-tutorial-${Date.now()}`;

    await saveBuildBookAction({
      title: 'XSS Defense Demonstration Guide',
      slug: xssSlug,
      summary: 'Validating rich text sanitization for tutorial steps.',
      status: 'PUBLISHED',
      steps: JSON.stringify([
        {
          id: 'step-xss-1',
          title: 'Secure Step',
          content: '<p>Legitimate step instruction.</p><script>window.__xss_tutorial_executed = true;</script>',
        },
      ]),
    });

    delete process.env.TEST_ROLE;

    await page.goto(`/tutorials/${xssSlug}`);
    expect(await page.title()).not.toBe('404');

    // Confirm no script tag exists inside tutorial content
    const scriptCount = await page.locator('article script').count();
    expect(scriptCount).toBe(0);

    const executed = await page.evaluate(() => (window as any).__xss_tutorial_executed);
    expect(executed).toBeUndefined();
  });

});
