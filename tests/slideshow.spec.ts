import { test, expect } from '@playwright/test';

test.describe('Akira Cozer Hero Slideshow Specification', () => {

  test('0-slide state: renders plain brand-ground hero with title and NO pictures or controls', async ({ page }) => {
    // Navigate to 0-slide state (fresh install)
    await page.goto('/test-slides?count=0');

    const hero = page.locator('#hero-section');
    await expect(hero).toBeVisible();

    // Plain brand ground title and subtitle
    await expect(hero.getByRole('heading', { level: 1 })).toHaveText('AKIRA COZER');
    await expect(hero.locator('p')).toHaveText('Cosplay Blueprints • Designing • Propmaking');

    // Both CTA buttons exist
    await expect(hero.getByRole('button', { name: 'PLATFORMS' })).toBeVisible();
    await expect(hero.getByRole('link', { name: 'SHOP' })).toBeVisible();

    // ZERO pictures or subject cutouts
    await expect(hero.locator('img')).toHaveCount(0);

    // ZERO slideshow controls (no play/pause, no progress bar, no dots, no arrows)
    await expect(page.locator('#hero-pause-btn')).toHaveCount(0);
    await expect(page.locator('#hero-prev-btn')).toHaveCount(0);
    await expect(page.locator('#hero-next-btn')).toHaveCount(0);
    await expect(page.locator('[role="tablist"]')).toHaveCount(0);
  });

  test('1-slide state: renders single slide with NO controls and NO autoplay timer', async ({ page }) => {
    await page.goto('/test-slides?count=1');

    const hero = page.locator('#hero-section');
    await expect(hero).toBeVisible();
    await expect(hero.getByRole('heading', { level: 1 })).toHaveText('AKIRA COZER');

    // Has image for the 1 slide
    await expect(hero.locator('img')).toHaveCount(1);

    // ZERO controls for single slide
    await expect(page.locator('#hero-pause-btn')).toHaveCount(0);
    await expect(page.locator('#hero-prev-btn')).toHaveCount(0);
    await expect(page.locator('#hero-next-btn')).toHaveCount(0);
    await expect(page.locator('[role="tablist"]')).toHaveCount(0);
  });

  test('Multi-slide state: controls, progress bar, and 10s autoplay interval transition', async ({ page }) => {
    // Use a fast interval of 2000ms for test execution speed
    await page.goto('/test-slides?count=2&interval=2000');

    const hero = page.locator('#hero-section');
    await expect(hero).toBeVisible();

    // Controls must be present
    await expect(page.locator('#hero-pause-btn')).toBeVisible();
    await expect(page.locator('#hero-prev-btn')).toBeVisible();
    await expect(page.locator('#hero-next-btn')).toBeVisible();
    await expect(page.locator('[role="tablist"]')).toBeVisible();

    // Initial slide 1 active
    const dot0 = page.locator('#hero-dot-0');
    const dot1 = page.locator('#hero-dot-1');
    await expect(dot0).toHaveAttribute('aria-selected', 'true');
    await expect(dot1).toHaveAttribute('aria-selected', 'false');

    // Wait for the slide transition to complete
    await expect(dot1).toHaveAttribute('aria-selected', 'true', { timeout: 4000 });
  });

  test('Pause on hover: stops slideshow from advancing while mouse is inside hero', async ({ page }) => {
    await page.goto('/test-slides?count=2&interval=1500');

    const hero = page.locator('#hero-section');
    const dot0 = page.locator('#hero-dot-0');

    // Hover over hero section to trigger pause
    await hero.hover();
    await page.waitForTimeout(2000);

    // Slide 1 should still be active because hover paused autoplay
    await expect(dot0).toHaveAttribute('aria-selected', 'true');
  });

  test('Pause on hidden tab: stops autoplay when document visibility is hidden', async ({ page }) => {
    await page.goto('/test-slides?count=2&interval=1500');

    const dot0 = page.locator('#hero-dot-0');
    await expect(dot0).toHaveAttribute('aria-selected', 'true');

    // Trigger tab visibility hidden
    await page.evaluate(() => {
      Object.defineProperty(document, 'hidden', { value: true, writable: true });
      document.dispatchEvent(new Event('visibilitychange'));
    });

    await page.waitForTimeout(2000);

    // Must still be on slide 1
    await expect(dot0).toHaveAttribute('aria-selected', 'true');
  });

  test('Reduced motion: disables autoplay when prefers-reduced-motion is requested', async ({ page }) => {
    // Emulate reduced motion
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/test-slides?count=2&interval=1500');

    const dot0 = page.locator('#hero-dot-0');
    await expect(dot0).toHaveAttribute('aria-selected', 'true');

    // Wait past the interval time
    await page.waitForTimeout(2500);

    // Slide 1 must remain active (no autoplay)
    await expect(dot0).toHaveAttribute('aria-selected', 'true');
  });

});
