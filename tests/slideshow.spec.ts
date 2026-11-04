import { test, expect } from '@playwright/test';

test.describe('Akira Cozer Hero Slideshow Specification (Phase 2c)', () => {

  test('0-slide state: renders plain brand-ground hero with title and NO pictures or controls', async ({ page }) => {
    // Fresh install state with 0 slides
    await page.goto('/test-slides?count=0');

    const hero = page.locator('#hero-section');
    await expect(hero).toBeVisible();

    // Plain brand ground title and subtitle
    await expect(hero.getByRole('heading', { level: 1 })).toHaveText('AKIRA COZER');
    await expect(hero.locator('p').first()).toHaveText('Cosplay Blueprints • Designing • Propmaking');

    // Both CTA buttons exist when platforms exist
    await expect(hero.locator('#hero-platforms-btn')).toBeVisible();
    await expect(hero.getByRole('link', { name: 'SHOP' })).toBeVisible();

    // ZERO pictures or subject cutouts
    await expect(hero.locator('img')).toHaveCount(0);

    // ZERO slideshow controls (no play/pause, no progress bar, no dots, no arrows)
    await expect(page.locator('#hero-pause-btn')).toHaveCount(0);
    await expect(page.locator('#hero-prev-btn')).toHaveCount(0);
    await expect(page.locator('#hero-next-btn')).toHaveCount(0);
    await expect(page.locator('[role="tablist"]')).toHaveCount(0);
  });

  test('0-slide state: hides PLATFORMS button when no visible platform links exist', async ({ page }) => {
    // When platformLinks is empty, button is hidden
    await page.goto('/test-slides?count=0&platforms=none');

    const hero = page.locator('#hero-section');
    await expect(hero).toBeVisible();
    await expect(page.locator('#hero-platforms-btn')).toHaveCount(0);
    await expect(hero.getByRole('link', { name: 'SHOP' })).toBeVisible();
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

  test('Real 10s interval autoplay: advances after 10000ms using fake clock (noted in test)', async ({ page }) => {
    // Note: Fake clock installed to test true 10s interval deterministically without real wall-clock delays
    await page.clock.install();
    await page.goto('/test-slides?count=2&interval=10000');

    const dot0 = page.locator('#hero-dot-0');
    const dot1 = page.locator('#hero-dot-1');

    await expect(dot0).toHaveAttribute('aria-selected', 'true');
    await expect(dot1).toHaveAttribute('aria-selected', 'false');

    // Fast-forward 10 seconds (the real production interval)
    await page.clock.fastForward(10050);

    // Slide 2 must now be active
    await expect(dot1).toHaveAttribute('aria-selected', 'true');
  });

  test('Keyboard navigation: ArrowRight advances slide and ArrowLeft returns', async ({ page }) => {
    await page.goto('/test-slides?count=2&interval=30000');

    const dot0 = page.locator('#hero-dot-0');
    const dot1 = page.locator('#hero-dot-1');

    await expect(dot0).toHaveAttribute('aria-selected', 'true');

    // Press ArrowRight to advance
    await page.keyboard.press('ArrowRight');
    await expect(dot1).toHaveAttribute('aria-selected', 'true');

    // Press ArrowLeft to go back
    await page.keyboard.press('ArrowLeft');
    await expect(dot0).toHaveAttribute('aria-selected', 'true');
  });

  test('Swipe navigation: touch gestures advance and reverse slides', async ({ page }) => {
    await page.goto('/test-slides?count=2&interval=30000');

    const hero = page.locator('#hero-section');
    const dot0 = page.locator('#hero-dot-0');
    const dot1 = page.locator('#hero-dot-1');

    await expect(dot0).toHaveAttribute('aria-selected', 'true');

    // Swipe left (advance to next slide)
    const box = await hero.boundingBox();
    if (box) {
      const startX = box.x + box.width * 0.7;
      const endX = box.x + box.width * 0.2;
      const y = box.y + box.height / 2;

      await hero.dispatchEvent('touchstart', {
        touches: [{ clientX: startX, clientY: y, identifier: 0 }],
      });
      await hero.dispatchEvent('touchend', {
        changedTouches: [{ clientX: endX, clientY: y, identifier: 0 }],
      });

      await expect(dot1).toHaveAttribute('aria-selected', 'true');

      // Swipe right (return to prev slide)
      await hero.dispatchEvent('touchstart', {
        touches: [{ clientX: endX, clientY: y, identifier: 0 }],
      });
      await hero.dispatchEvent('touchend', {
        changedTouches: [{ clientX: startX, clientY: y, identifier: 0 }],
      });

      await expect(dot0).toHaveAttribute('aria-selected', 'true');
    }
  });

  test('Pause button toggle: clicking pause stops timer and clicking play resumes', async ({ page }) => {
    await page.clock.install();
    await page.goto('/test-slides?count=2&interval=10000');

    const pauseBtn = page.locator('#hero-pause-btn');
    const dot0 = page.locator('#hero-dot-0');

    await expect(pauseBtn).toHaveAttribute('aria-label', 'Pause slideshow');

    // Click pause
    await pauseBtn.click();
    await expect(pauseBtn).toHaveAttribute('aria-label', 'Resume slideshow');

    // Fast-forward past the 10s interval
    await page.clock.fastForward(15000);

    // Slide 0 should still be active because user paused it
    await expect(dot0).toHaveAttribute('aria-selected', 'true');

    // Click resume
    await pauseBtn.click();
    await expect(pauseBtn).toHaveAttribute('aria-label', 'Pause slideshow');

    // Move cursor outside hero and blur button so hover/focus does not hold pause
    await page.mouse.move(0, 0);
    await page.evaluate(() => (document.activeElement as HTMLElement)?.blur());

    // Fast-forward another 10s
    await page.clock.fastForward(10050);

    const dot1 = page.locator('#hero-dot-1');
    await expect(dot1).toHaveAttribute('aria-selected', 'true');
  });

  test('Focus pause: stops autoplay when focus moves inside hero controls', async ({ page }) => {
    await page.clock.install();
    await page.goto('/test-slides?count=2&interval=10000');

    const dot0 = page.locator('#hero-dot-0');
    const pauseBtn = page.locator('#hero-pause-btn');

    // Focus on pause button inside hero controls
    await pauseBtn.focus();

    // Fast forward past the 10s interval
    await page.clock.fastForward(15000);

    // Slide 0 must remain active because focus paused autoplay
    await expect(dot0).toHaveAttribute('aria-selected', 'true');
  });

  test('Next-slide preload: upcoming slide image is preloaded via rel=preload', async ({ page }) => {
    await page.goto('/test-slides?count=2&interval=10000');

    // Slide 1 cutout is active; slide 2 cutout should have preload tag
    const preloadLink = page.locator('link[rel="preload"][as="image"][href*="subject-slide2-cutout"]');
    await expect(preloadLink).toHaveCount(1);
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

  test('PLATFORMS dialog: opens accessible dialog with validated HTTPS links and secure rel attributes', async ({ page }) => {
    await page.goto('/test-slides?count=2');

    const platformsBtn = page.locator('#hero-platforms-btn');
    await expect(platformsBtn).toBeVisible();

    // Click to open dialog
    await platformsBtn.click();

    const dialog = page.locator('[role="dialog"][aria-labelledby="platforms-dialog-title"]');
    await expect(dialog).toBeVisible();

    // Check links have https://, target="_blank", and rel="noopener noreferrer"
    const links = dialog.locator('a');
    await expect(links).toHaveCount(3);

    const firstLink = links.first();
    await expect(firstLink).toHaveAttribute('target', '_blank');
    await expect(firstLink).toHaveAttribute('rel', 'noopener noreferrer');
    const href = await firstLink.getAttribute('href');
    expect(href?.startsWith('https://')).toBe(true);

    // Close on Escape
    await page.keyboard.press('Escape');
    await expect(dialog).toHaveCount(0);
  });

});
