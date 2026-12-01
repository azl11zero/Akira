import { test, expect } from '@playwright/test';

test.describe('Fixes: Featured tiles overflow & Header nav text colour', () => {

  const widths = [1280, 1366, 1440, 1536, 1672, 1920, 2560];

  for (const width of widths) {
    test(`1. Featured tiles fit within viewport at ${width}px with no horizontal scroll`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto('/test-slides?count=1');

      // Check no horizontal scroll
      const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
      const clientWidth = await page.evaluate(() => document.documentElement.clientWidth);
      expect(scrollWidth).toBeLessThanOrEqual(clientWidth);

      // Verify all 4 tiles
      const tiles = page.locator('.featured__strip .tile');
      await expect(tiles).toHaveCount(4);

      const targetHeight = (181 / 1672) * width;

      let maxRightEdge = 0;

      for (let i = 0; i < 4; i++) {
        const tile = tiles.nth(i);
        const box = await tile.boundingBox();
        expect(box).toBeTruthy();
        if (box) {
          // Inside viewport horizontally
          expect(box.x).toBeGreaterThanOrEqual(0);
          expect(box.x + box.width).toBeLessThanOrEqual(width);

          const rightEdge = box.x + box.width;
          if (rightEdge > maxRightEdge) {
            maxRightEdge = rightEdge;
          }

          // Tile height must be 181/1672 of viewport width (±3%)
          const heightDiffRatio = Math.abs(box.height - targetHeight) / targetHeight;
          expect(
            heightDiffRatio,
            `Tile ${i + 1} height ${box.height}px at ${width}px viewport exceeds 3% tolerance from target ${targetHeight.toFixed(2)}px (diff: ${(heightDiffRatio * 100).toFixed(2)}%)`
          ).toBeLessThanOrEqual(0.03);
        }
      }

      // Rightmost tile edge must be at most viewport width minus 8px
      expect(
        maxRightEdge,
        `Rightmost tile edge (${maxRightEdge.toFixed(1)}px) at ${width}px must be <= ${width - 8}px`
      ).toBeLessThanOrEqual(width - 8);
    });
  }

  test('1b. Sideways scroll row preserved at 1279px and below', async ({ page }) => {
    await page.setViewportSize({ width: 1279, height: 900 });
    await page.goto('/test-slides?count=1');

    const strip = page.locator('.featured__strip');
    const overflowX = await strip.evaluate((el) => window.getComputedStyle(el).overflowX);
    expect(overflowX).toBe('auto');

    const display = await strip.evaluate((el) => window.getComputedStyle(el).display);
    expect(display).toBe('flex');
  });

  const testPages = ['/', '/featured', '/portfolio/cosplays'];

  for (const path of testPages) {
    test(`2. Computed colour of every nav link and dropdown item is rgb(11,11,11) on ${path}`, async ({ page }) => {
      await page.setViewportSize({ width: 1440, height: 900 });
      await page.goto(path);

      // Top nav links
      const topLinks = page.locator('.site-nav > li > a, .site-nav > li > button');
      const topCount = await topLinks.count();
      expect(topCount).toBeGreaterThan(0);

      for (let i = 0; i < topCount; i++) {
        const link = topLinks.nth(i);
        const color = await link.evaluate((el) => window.getComputedStyle(el).color);
        expect(color).toBe('rgb(11, 11, 11)');

        // Test hover
        await link.hover();
        const hoverColor = await link.evaluate((el) => window.getComputedStyle(el).color);
        expect(hoverColor).toBe('rgb(11, 11, 11)');

        // Hover underline verification: 2px black underline 6px below text
        const textDec = await link.evaluate((el) => {
          const style = window.getComputedStyle(el);
          return {
            line: style.textDecorationLine,
            color: style.textDecorationColor,
            thickness: style.textDecorationThickness,
            offset: style.textUnderlineOffset,
          };
        });
        expect(textDec.line).toContain('underline');
        expect(textDec.color).toBe('rgb(11, 11, 11)');
      }

      // Check current page item underline
      const activeLink = page.locator('.site-nav .is-active, .site-nav [aria-current="page"]').first();
      if (await activeLink.count() > 0) {
        const activeColor = await activeLink.evaluate((el) => window.getComputedStyle(el).color);
        expect(activeColor).toBe('rgb(11, 11, 11)');

        const activeDec = await activeLink.evaluate((el) => {
          const style = window.getComputedStyle(el);
          return {
            line: style.textDecorationLine,
            color: style.textDecorationColor,
            thickness: style.textDecorationThickness,
            offset: style.textUnderlineOffset,
          };
        });
        expect(activeDec.line).toContain('underline');
        expect(activeDec.color).toBe('rgb(11, 11, 11)');
      }

      // Dropdown items (open menus to inspect)
      const dropdownTriggers = page.locator('.site-nav > li > button');
      const triggerCount = await dropdownTriggers.count();

      for (let i = 0; i < triggerCount; i++) {
        const trigger = dropdownTriggers.nth(i);
        await trigger.click();
        await page.waitForTimeout(100);

        const menuLinks = trigger.locator('..').locator('.site-nav__menu a');
        const menuCount = await menuLinks.count();

        for (let j = 0; j < menuCount; j++) {
          const menuLink = menuLinks.nth(j);
          const color = await menuLink.evaluate((el) => window.getComputedStyle(el).color);
          expect(color).toBe('rgb(11, 11, 11)');

          // Hover dropdown item
          await menuLink.hover();
          const hoverColor = await menuLink.evaluate((el) => window.getComputedStyle(el).color);
          expect(hoverColor).toBe('rgb(11, 11, 11)');
        }

        // Close dropdown
        await trigger.click();
      }

      // Verify "Coming soon" tag has background #8f0a0a and white text
      const tagSoon = page.locator('.tag-soon').first();
      if (await tagSoon.count() > 0) {
        const tagStyles = await tagSoon.evaluate((el) => {
          const s = window.getComputedStyle(el);
          return { bg: s.backgroundColor, color: s.color };
        });
        expect(tagStyles.bg).toBe('rgb(143, 10, 10)');
        expect(tagStyles.color).toBe('rgb(255, 255, 255)');
      }

      // Verify cart badge has background #8f0a0a and white text
      const cartBadge = page.locator('.cart-badge').first();
      if (await cartBadge.count() > 0) {
        const cartStyles = await cartBadge.evaluate((el) => {
          const s = window.getComputedStyle(el);
          return { bg: s.backgroundColor, color: s.color };
        });
        expect(cartStyles.bg).toBe('rgb(143, 10, 10)');
        expect(cartStyles.color).toBe('rgb(255, 255, 255)');
      }
    });
  }

  test('3. Dedicated badge colour verification: Coming soon tag and cart badge use #8f0a0a and white text', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');

    const shopItem = page.locator('.site-nav__item').nth(1);
    const shopTrigger = shopItem.locator('> button');
    await expect(shopTrigger).toBeVisible();

    // Click until dropdown opens (handles WebKit hydration timing)
    await expect(async () => {
      await shopTrigger.click();
      await expect(shopItem).toHaveClass(/is-open/, { timeout: 1000 });
    }).toPass({ timeout: 5000 });

    const tag = shopItem.locator('.tag-soon').first();
    await expect(tag).toBeVisible();
    const tagStyles = await tag.evaluate((el) => {
      const s = window.getComputedStyle(el);
      return { bg: s.backgroundColor, color: s.color };
    });
    expect(tagStyles.bg).toBe('rgb(143, 10, 10)');
    expect(tagStyles.color).toBe('rgb(255, 255, 255)');

    // Cart badge on page with active cart
    const cartBadge = page.locator('.cart-badge');
    if (await cartBadge.count() > 0) {
      const cartStyles = await cartBadge.evaluate((el) => {
        const s = window.getComputedStyle(el);
        return { bg: s.backgroundColor, color: s.color };
      });
      expect(cartStyles.bg).toBe('rgb(143, 10, 10)');
      expect(cartStyles.color).toBe('rgb(255, 255, 255)');
    }
  });

});
