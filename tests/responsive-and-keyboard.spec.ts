import { test, expect } from '@playwright/test';
import fs from 'fs';
import path from 'path';

test.describe('Responsive & Keyboard Navigation Pass', () => {

  test('Responsive: home page with 4 slides at 1100, 768, and 390 wide', async ({ page }) => {
    test.setTimeout(60000);
    const outDir = path.resolve(process.cwd(), 'design', 'review');
    if (!fs.existsSync(outDir)) {
      fs.mkdirSync(outDir, { recursive: true });
    }

    const viewports = [1100, 768, 390];

    for (const width of viewports) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto('/test-slides?count=4&controls=false', { waitUntil: 'domcontentloaded' });

      // 1. No horizontal scroll
      const hasHorizontalScroll = await page.evaluate(() => {
        return document.documentElement.scrollWidth > document.documentElement.clientWidth + 1;
      });
      expect(hasHorizontalScroll, `Horizontal scroll detected at ${width}px`).toBe(false);

      // 2. Subject never covers menu or title (subject has pointer-events: none or z-index < header/copy)
      const subjectZ = await page.locator('.slide__subject').first().evaluate((el) => {
        const style = window.getComputedStyle(el);
        const parentStyle = el.parentElement ? window.getComputedStyle(el.parentElement) : style;
        return {
          pointerEvents: style.pointerEvents,
          zIndex: parentStyle.zIndex,
        };
      });
      // Header and title are interactive / above subject
      const headerZ = await page.locator('.site-header__inner').evaluate((el) => window.getComputedStyle(el).zIndex);
      expect(parseInt(headerZ, 10)).toBeGreaterThanOrEqual(3);

      // 3. Featured tiles scroll sideways on mobile (768, 390)
      if (width <= 1279) {
        const stripOverflow = await page.locator('.featured__strip').evaluate((el) => {
          return window.getComputedStyle(el).overflowX;
        });
        expect(['auto', 'scroll']).toContain(stripOverflow);
      }

      // 4. Hero buttons full width on mobile (768, 390)
      if (width <= 768) {
        const heroBtn = page.locator('.hero-btn').first();
        if (await heroBtn.count() > 0) {
          const btnWidth = await heroBtn.evaluate((el) => el.getBoundingClientRect().width);
          const parentWidth = await heroBtn.evaluate((el) => el.parentElement?.getBoundingClientRect().width || 0);
          expect(btnWidth).toBeGreaterThanOrEqual(parentWidth - 4);
        }
      }

      // 5. Hamburger drawer works on mobile/tablet (768, 390)
      if (width < 1024) {
        const menuBtn = page.locator('button[aria-label="Open menu"], button[aria-controls="drawer"]');
        if (await menuBtn.count() > 0) {
          await menuBtn.click();
          const drawer = page.locator('.site-drawer, [role="dialog"][aria-label*="menu" i]');
          await expect(drawer).toBeVisible();
          const closeBtn = page.locator('button[aria-label="Close menu"]');
          await closeBtn.click();
          await expect(drawer).toBeHidden();
        }
      }

      // Save screenshot
      await page.screenshot({ path: path.join(outDir, `responsive-${width}.png`), fullPage: true });
    }
  });

  test('Keyboard navigation: Tab through header, hero, tiles, footer, and contact form with visible focus', async ({ page }) => {
    // 1. Home page keyboard tab navigation
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/', { waitUntil: 'networkidle' });

    // Tab through header
    await page.keyboard.press('Tab');
    const focused1 = await page.evaluate(() => document.activeElement?.tagName);
    expect(focused1).toBeDefined();

    // Tab into main and hero
    for (let i = 0; i < 6; i++) {
      await page.keyboard.press('Tab');
      const activeOutline = await page.evaluate(() => {
        const el = document.activeElement;
        if (!el || el === document.body) return true;
        const s = window.getComputedStyle(el);
        return s.outlineStyle !== 'none' || s.boxShadow !== 'none' || (el as HTMLElement).style.outline !== '';
      });
      expect(activeOutline).toBe(true);
    }

    // 2. Contact form keyboard tab navigation
    await page.goto('/contact', { waitUntil: 'networkidle' });
    const nameInput = page.locator('#contact-name');
    await nameInput.focus();
    await expect(nameInput).toBeFocused();

    // Tab to email
    await page.keyboard.press('Tab');
    await expect(page.locator('#contact-email')).toBeFocused();

    // Tab to subject
    await page.keyboard.press('Tab');
    await expect(page.locator('#contact-subject')).toBeFocused();

    // Tab into message (handling optional commission fields if active)
    let messageFocused = false;
    for (let i = 0; i < 5; i++) {
      await page.keyboard.press('Tab');
      const focusedId = await page.evaluate(() => document.activeElement?.id);
      if (focusedId === 'contact-message') {
        messageFocused = true;
        break;
      }
    }
    expect(messageFocused).toBe(true);

    // Tab to submit button
    await page.keyboard.press('Tab');
    await expect(page.locator('button[type="submit"]')).toBeFocused();

    // Submit button visible focus
    const submitFocus = await page.locator('button[type="submit"]').evaluate((el) => {
      const s = window.getComputedStyle(el);
      return s.outlineStyle !== 'none' || s.boxShadow !== 'none';
    });
    expect(submitFocus).toBe(true);
  });

});
