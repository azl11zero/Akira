import { test, expect, Page } from '@playwright/test';
import fs from 'fs';
import path from 'path';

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

test.describe('Page architecture: Tutorials, New Cosplays, Featured', () => {

  test('1. Each route shows its heading, "Nothing here yet." empty state, and status 200', async ({ page }) => {
    // Tutorials
    const tutRes = await page.goto('/tutorials');
    expect(tutRes?.status()).toBe(200);
    const tutH1 = page.locator('h1');
    await expect(tutH1).toHaveText('Tutorials');
    await expect(tutH1).toHaveCSS('text-transform', 'uppercase');
    await expect(page.locator('text=Nothing here yet.')).toBeVisible();

    // New Cosplays
    const cosRes = await page.goto('/portfolio/cosplays');
    expect(cosRes?.status()).toBe(200);
    const cosH1 = page.locator('h1');
    await expect(cosH1).toHaveText('New Cosplays');
    await expect(cosH1).toHaveCSS('text-transform', 'uppercase');
    await expect(page.locator('text=Nothing here yet.')).toBeVisible();

    // Featured
    const featRes = await page.goto('/featured');
    expect(featRes?.status()).toBe(200);
    const featH1 = page.locator('h1');
    await expect(featH1).toHaveText('Featured');
    await expect(featH1).toHaveCSS('text-transform', 'uppercase');
    await expect(page.locator('text=Nothing here yet.')).toBeVisible();
    await expect(page.locator('main a[href^="mailto:"]')).toContainText('Email your photos');
  });

  test('2. /dev/pages renders fixtures with correct variants and column counts across viewports', async ({ page }) => {
    // A. Tutorials preview (variant "stack": single column max-width 960px)
    for (const width of [1440, 900, 390]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto('/dev/pages?page=tutorials');
      await expect(page.locator('h1')).toHaveText('Tutorials');

      const stackContainer = page.locator('.max-w-\\[960px\\]');
      await expect(stackContainer).toBeVisible();

      // Verify PDF row
      const pdfTitle = page.locator('h3:has-text("Sample blueprint handbook")');
      await expect(pdfTitle).toBeVisible();
      await expect(page.locator('text=PDF, 2.4 MB')).toBeVisible();
      const viewLink = page.locator('a:has-text("View")');
      await expect(viewLink).toHaveAttribute('target', '_blank');
      await expect(viewLink).toHaveAttribute('rel', 'noopener noreferrer');
      const dlLink = page.locator('a:has-text("Download")');
      expect(await dlLink.getAttribute('download')).not.toBeNull();
    }

    // B. Cosplays preview (variant "masonry": 3 cols at 1100px+, 2 at 600px+, 1 below)
    // 1440 wide -> 3 columns
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/dev/pages?page=cosplays');
    await expect(page.locator('h1')).toHaveText('New Cosplays');
    let colCount = await page.locator('.item-flow-masonry').evaluate((el) => window.getComputedStyle(el).columnCount);
    expect(colCount).toBe('3');

    // 900 wide -> 2 columns
    await page.setViewportSize({ width: 900, height: 900 });
    colCount = await page.locator('.item-flow-masonry').evaluate((el) => window.getComputedStyle(el).columnCount);
    expect(colCount).toBe('2');

    // 390 wide -> 1 column
    await page.setViewportSize({ width: 390, height: 800 });
    colCount = await page.locator('.item-flow-masonry').evaluate((el) => window.getComputedStyle(el).columnCount);
    expect(colCount).toBe('1');

    // C. Featured preview (variant "grid": 3 cols at 1024px+, 2 at 600px+, 1 below, 4:5 crop)
    // 1440 wide -> 3 columns
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/dev/pages?page=featured');
    await expect(page.locator('h1')).toHaveText('Featured');
    let gridCols = await page.locator('.item-flow-grid').evaluate((el) => window.getComputedStyle(el).gridTemplateColumns.split(' ').length);
    expect(gridCols).toBe(3);

    // 900 wide -> 2 columns
    await page.setViewportSize({ width: 900, height: 900 });
    gridCols = await page.locator('.item-flow-grid').evaluate((el) => window.getComputedStyle(el).gridTemplateColumns.split(' ').length);
    expect(gridCols).toBe(2);

    // 390 wide -> 1 column
    await page.setViewportSize({ width: 390, height: 800 });
    gridCols = await page.locator('.item-flow-grid').evaluate((el) => window.getComputedStyle(el).gridTemplateColumns.split(' ').length);
    expect(gridCols).toBe(1);

    // Check 4:5 crop on grid images
    const firstImg = page.locator('.item-flow-grid img').first();
    await expect(firstImg).toHaveClass(/aspect-\[4\/5\]/);
  });

  test('3. Lightbox client keyboard behaviour: open, navigate Left/Right, Esc close, focus returns to thumbnail', async ({ page }) => {
    await page.setViewportSize({ width: 1200, height: 800 });
    await page.goto('/dev/pages?page=featured');

    const firstThumbnail = page.locator('figure[role="button"]').first();
    await firstThumbnail.focus();
    await firstThumbnail.click();

    const dialog = page.locator('dialog');
    await expect(dialog).toBeVisible();
    await expect(dialog.locator('text=1 of 6')).toBeVisible();

    // Right arrow navigates to next image
    await page.keyboard.press('ArrowRight');
    await expect(dialog.locator('text=2 of 6')).toBeVisible();
    await expect(dialog.locator('text=Sample image 2')).toBeVisible();

    // Left arrow navigates back to previous image
    await page.keyboard.press('ArrowLeft');
    await expect(dialog.locator('text=1 of 6')).toBeVisible();
    await expect(dialog.locator('text=Sample image 1')).toBeVisible();

    // Esc closes dialog and focus returns to thumbnail
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();

    const isFocused = await firstThumbnail.evaluate((el) => document.activeElement === el);
    expect(isFocused).toBe(true);
  });

  test('4. /dev/pages returns 404 in production builds', async ({ page }) => {
    const res = await page.goto('/dev/pages?mockProd=1');
    expect(res?.status()).toBe(404);
  });

  test('5. No horizontal scroll at 390 wide on all three real pages and previews', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });

    const routes = [
      '/tutorials',
      '/portfolio/cosplays',
      '/featured',
      '/dev/pages?page=tutorials',
      '/dev/pages?page=cosplays',
      '/dev/pages?page=featured',
    ];

    for (const route of routes) {
      await page.goto(route);
      const isOverflown = await page.evaluate(() => {
        return document.documentElement.scrollWidth > document.documentElement.clientWidth + 1;
      });
      expect(isOverflown, `Horizontal overflow detected at 390px on ${route}`).toBe(false);
    }
  });

  test('6. Axe accessibility 0 violations on three real pages and previews at 1440 and 390 wide', async ({ page }) => {
    const routes = [
      '/tutorials',
      '/portfolio/cosplays',
      '/featured',
      '/dev/pages?page=tutorials',
      '/dev/pages?page=cosplays',
      '/dev/pages?page=featured',
    ];

    for (const width of [1440, 390]) {
      await page.setViewportSize({ width, height: width === 1440 ? 900 : 844 });
      for (const route of routes) {
        await page.goto(route);
        await checkAxe(page, `${route} at ${width}px`);
      }
    }
  });

  test('7. Save screenshots of the three previews at 1440 and 390 wide to design/review/', async ({ page }) => {
    const reviewDir = path.resolve(process.cwd(), 'design', 'review');
    if (!fs.existsSync(reviewDir)) {
      fs.mkdirSync(reviewDir, { recursive: true });
    }

    const pages = ['tutorials', 'cosplays', 'featured'];

    for (const pageName of pages) {
      // 1440 wide
      await page.setViewportSize({ width: 1440, height: 900 });
      await page.goto(`/dev/pages?page=${pageName}`);
      await page.screenshot({
        path: path.join(reviewDir, `preview-${pageName}-1440.png`),
        fullPage: true,
      });

      // 390 wide
      await page.setViewportSize({ width: 390, height: 844 });
      await page.goto(`/dev/pages?page=${pageName}`);
      await page.screenshot({
        path: path.join(reviewDir, `preview-${pageName}-390.png`),
        fullPage: true,
      });
    }

    for (const pageName of pages) {
      expect(fs.existsSync(path.join(reviewDir, `preview-${pageName}-1440.png`))).toBe(true);
      expect(fs.existsSync(path.join(reviewDir, `preview-${pageName}-390.png`))).toBe(true);
    }
  });

});
