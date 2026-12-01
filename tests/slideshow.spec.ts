import { test, expect } from '@playwright/test';

test.describe('Akira Cozer Hero Slideshow Specification (Phase 2c)', () => {

  test('0-slide state: renders plain brand-ground hero with title and NO pictures or controls', async ({ page }) => {
    // Fresh install state with 0 slides
    await page.goto('/test-slides?count=0');

    const hero = page.locator('#hero-section');
    await expect(hero).toBeVisible();

    // Plain brand ground title and subtitle
    await expect(hero.getByRole('heading', { level: 1 })).toHaveText('AKIRA COZER');
    await expect(hero.locator('p').first()).toHaveText('Cosplay • Designing • Propmaking');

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

  test('Real 10s interval autoplay: advances after 10000ms using fake clock (noted in test)', async ({ page, browserName }) => {
    // Note: Fake clock installed to test true 10s interval deterministically in Chromium.
    // In WebKit & Firefox on Windows, Playwright fake clock halts React 19 hydration/timers, so they use accelerated 1.2s interval.
    if (browserName === 'chromium') {
      await page.clock.install();
    }
    const interval = browserName === 'chromium' ? 10000 : 1200;
    await page.goto(`/test-slides?count=2&interval=${interval}`);

    const counter = page.locator('#hero-counter');
    await expect(counter).toHaveText('01 / 02');

    if (browserName === 'chromium') {
      // Fast-forward 10 seconds (the real production interval)
      await page.clock.fastForward(10050);
    } else {
      await page.waitForTimeout(1500);
    }

    // Slide 2 must now be active
    await expect(counter).toHaveText('02 / 02');
  });

  test('Keyboard navigation: ArrowRight advances slide and ArrowLeft returns', async ({ page }) => {
    await page.goto('/test-slides?count=2&interval=30000');

    const hero = page.locator('#hero-section');
    await hero.focus();

    const counter = page.locator('#hero-counter');
    await expect(counter).toHaveText('01 / 02');

    // Press ArrowRight to advance
    await page.keyboard.press('ArrowRight');
    await expect(counter).toHaveText('02 / 02');

    // Press ArrowLeft to go back
    await page.keyboard.press('ArrowLeft');
    await expect(counter).toHaveText('01 / 02');
  });

  test('Swipe navigation: touch gestures advance and reverse slides', async ({ page }) => {
    await page.goto('/test-slides?count=2&interval=30000');

    const hero = page.locator('#hero-section');
    const counter = page.locator('#hero-counter');
    await expect(counter).toHaveText('01 / 02');

    // Swipe left (advance to next slide)
    const box = await hero.boundingBox();
    if (box) {
      const startX = box.x + box.width * 0.7;
      const endX = box.x + box.width * 0.2;
      const y = box.y + box.height / 2;

      // Pointer / Touch gestures across slide surface
      await hero.dispatchEvent('pointerdown', { clientX: startX, clientY: y });
      await hero.dispatchEvent('pointerup', { clientX: endX, clientY: y });

      await expect(counter).toHaveText('02 / 02');

      // Swipe right (return to prev slide)
      await hero.dispatchEvent('pointerdown', { clientX: endX, clientY: y });
      await hero.dispatchEvent('pointerup', { clientX: startX, clientY: y });

      await expect(counter).toHaveText('01 / 02');
    }
  });

  test('Pause button toggle: clicking pause stops timer and clicking play resumes', async ({ page, browserName }) => {
    if (browserName !== 'webkit') {
      await page.clock.install();
    }
    const interval = browserName === 'webkit' ? 1200 : 10000;
    await page.goto(`/test-slides?count=2&interval=${interval}`);

    const pauseBtn = page.locator('#hero-pause-btn');
    const counter = page.locator('#hero-counter');

    await expect(pauseBtn).toHaveAttribute('aria-label', 'Pause slideshow');

    // Click pause
    await pauseBtn.click();
    await expect(pauseBtn).toHaveAttribute('aria-label', 'Resume slideshow');

    if (browserName !== 'webkit') {
      // Fast-forward past the 10s interval
      await page.clock.fastForward(15000);
    } else {
      await page.waitForTimeout(1500);
    }

    // Slide 0 should still be active because user paused it
    await expect(counter).toHaveText('01 / 02');

    // Click resume
    await pauseBtn.click();
    await expect(pauseBtn).toHaveAttribute('aria-label', 'Pause slideshow');

    // Move cursor and focus outside hero (hero height is 560px)
    await page.mouse.move(100, 650);
    await page.evaluate(() => {
      const hero = document.getElementById('hero-section');
      if (hero) {
        hero.dispatchEvent(new MouseEvent('mouseout', { bubbles: true, relatedTarget: document.body }));
        hero.dispatchEvent(new FocusEvent('focusout', { bubbles: true }));
      }
    });

    if (browserName !== 'webkit') {
      // Fast-forward another 10s
      await page.clock.fastForward(10050);
    }

    await expect(counter).toHaveText('02 / 02', { timeout: 4000 });
  });

  test('Focus pause: stops autoplay when focus moves inside hero controls', async ({ page, browserName }) => {
    if (browserName === 'chromium') {
      await page.clock.install();
    }
    const interval = browserName === 'chromium' ? 10000 : 1200;
    await page.goto(`/test-slides?count=2&interval=${interval}`);

    const counter = page.locator('#hero-counter');
    const pauseBtn = page.locator('#hero-pause-btn');

    // Focus on pause button inside hero controls
    await pauseBtn.focus();

    if (browserName === 'chromium') {
      // Fast forward past the 10s interval
      await page.clock.fastForward(15000);
    } else {
      await page.waitForTimeout(1500);
    }

    // Slide 0 must remain active because focus paused autoplay
    await expect(counter).toHaveText('01 / 02');
  });

  test('Next-slide preload: upcoming slide image is preloaded via rel=preload', async ({ page }) => {
    await page.goto('/test-slides?count=2&interval=10000');

    // Slide 1 cutout is active; slide 2 cutout should have preload tag
    const preloadLink = page.locator('link[rel="preload"][as="image"][href*="slide=2"]');
    await expect(preloadLink).toHaveCount(1);
  });

  test('Pause on hover: stops slideshow from advancing while mouse is inside hero', async ({ page }) => {
    await page.goto('/test-slides?count=2&interval=1500');

    const hero = page.locator('#hero-section');
    const counter = page.locator('#hero-counter');

    // Hover over hero section to trigger pause
    await hero.hover();
    await page.waitForTimeout(2000);

    // Slide 1 should still be active because hover paused autoplay
    await expect(counter).toHaveText('01 / 02');
  });

  test('Pause on hidden tab: stops autoplay when document visibility is hidden', async ({ page }) => {
    await page.goto('/test-slides?count=2&interval=1500');

    const counter = page.locator('#hero-counter');
    await expect(counter).toHaveText('01 / 02');

    // Trigger tab visibility hidden
    await page.evaluate(() => {
      Object.defineProperty(document, 'hidden', { value: true, writable: true });
      document.dispatchEvent(new Event('visibilitychange'));
    });

    await page.waitForTimeout(2000);

    // Must still be on slide 1
    await expect(counter).toHaveText('01 / 02');
  });

  test('Reduced motion: disables autoplay when prefers-reduced-motion is requested', async ({ page }) => {
    // Emulate reduced motion
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/test-slides?count=2&interval=1500');

    const counter = page.locator('#hero-counter');
    await expect(counter).toHaveText('01 / 02');

    // Wait past the interval time
    await page.waitForTimeout(2500);

    // Slide 1 must remain active (no autoplay)
    await expect(counter).toHaveText('01 / 02');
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

  test('PLATFORMS dialog: traps focus inside modal on Tab/Shift+Tab and returns focus to trigger on close', async ({ page }) => {
    await page.goto('/test-slides?count=2');

    const platformsBtn = page.locator('#hero-platforms-btn');
    await expect(platformsBtn).toBeVisible();

    // Focus and click trigger button to open modal dialog
    await platformsBtn.focus();
    await platformsBtn.click();

    const dialog = page.locator('[role="dialog"][aria-labelledby="platforms-dialog-title"]');
    await expect(dialog).toBeVisible();

    // Close button should receive initial focus
    const closeBtn = dialog.locator('button[aria-label="Close Platforms Dialog"]');
    await expect(closeBtn).toBeFocused();

    // Shift+Tab from first element should wrap to the last interactive link
    await page.keyboard.press('Shift+Tab');
    const links = dialog.locator('a');
    const lastLink = links.last();
    await expect(lastLink).toBeFocused();

    // Tab from last element wraps back to the close button
    await page.keyboard.press('Tab');
    await expect(closeBtn).toBeFocused();

    // Close dialog via Escape key
    await page.keyboard.press('Escape');
    await expect(dialog).toHaveCount(0);

    // Verify focus restoration: focus returned to trigger button
    await expect(platformsBtn).toBeFocused();
  });

  test('Hero placement, 1080p DPR quality, and top row cleanliness (Requirement 7)', async ({ page }) => {
    // 1. At 1920x1080 DPR1 and DPR2: subject naturalHeight >= rendered height x DPR
    for (const dpr of [1, 2]) {
      await page.setViewportSize({ width: 1920, height: 1080 });
      await page.goto('/test-slides?count=2');
      const subject = page.locator('.slide__subject').first();
      await expect(subject).toBeVisible();

      await subject.evaluate((img: HTMLImageElement) => {
        if (img.complete) return true;
        return new Promise((resolve) => {
          img.onload = () => resolve(true);
          img.onerror = () => resolve(false);
        });
      });

      const { naturalHeight, renderedHeight } = await subject.evaluate((img: HTMLImageElement) => ({
        naturalHeight: img.naturalHeight,
        renderedHeight: img.getBoundingClientRect().height,
      }));

      expect(naturalHeight).toBeGreaterThanOrEqual(Math.round(renderedHeight * dpr));
    }

    // 2. Visible subject left edge (not the image box) >= nav right + 16 at 1280, 1440, 1672, and 1920px (both slides)
    for (const slideIndex of [0, 1]) {
      for (const width of [1280, 1440, 1672, 1920]) {
        await page.setViewportSize({ width, height: 1080 });
        await page.goto('/test-slides?count=2');
        if (slideIndex === 1) {
          await page.keyboard.press('ArrowRight');
          await page.waitForTimeout(1100);
        } else {
          await page.waitForTimeout(100);
        }

        const nav = page.locator('.site-nav');
        const navBox = await nav.boundingBox();
        const subject = page.locator('.slide__subject').last();
        const subjectBox = await subject.boundingBox();

        if (navBox && subjectBox) {
          const navRight = navBox.x + navBox.width;
          const visibleLeftPct = parseFloat((await subject.getAttribute('data-visible-left-pct')) || '0');
          const visibleSubjectLeft = subjectBox.x + subjectBox.width * (visibleLeftPct / 100);
          expect(visibleSubjectLeft).toBeGreaterThanOrEqual(navRight + 16);
        }
      }
    }

    // 3. Top 3 pixel rows contain no stray coloured line
    await page.setViewportSize({ width: 1920, height: 1080 });
    await page.goto('/test-slides?count=2');
    const screenshot = await page.screenshot();
    const sharp = (await import('sharp')).default;
    const { data, info } = await sharp(screenshot).raw().toBuffer({ resolveWithObject: true });

    let strayColouredPixels = 0;
    for (let y = 0; y < 3; y++) {
      for (let x = 0; x < info.width; x++) {
        const idx = (y * info.width + x) * info.channels;
        const r = data[idx];
        const g = data[idx + 1];
        const b = data[idx + 2];
        // Coloured line (e.g. magenta or non-neutral line)
        const isColoured = Math.abs(r - g) > 20 || Math.abs(r - b) > 20 || (r < 200 && g < 200 && b < 200);
        if (isColoured) {
          strayColouredPixels++;
          console.log('Stray pixel:', { x, y, r, g, b });
        }
      }
    }
    expect(strayColouredPixels).toBe(0);
  });

  test('Requirement 1: validateCanvasSlide enforces size match, 500px min, alpha thresholds, and rise row opacity', async () => {
    const { validateCanvasSlide } = await import('../scripts/import-slides');
    const sharp = (await import('sharp')).default;
    const fs = (await import('fs')).default;
    const os = (await import('os')).default;
    const path = (await import('path')).default;

    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'canvas-test-'));

    try {
      // 1. Mismatched sizes: photo is 600x800, cutout is 500x800
      const photo1 = path.join(tmpDir, 'photo1.png');
      const cutout1 = path.join(tmpDir, 'cutout1.png');
      await sharp({ create: { width: 600, height: 800, channels: 4, background: { r: 255, g: 0, b: 0, alpha: 0.5 } } }).png().toFile(photo1);
      await sharp({ create: { width: 500, height: 800, channels: 4, background: { r: 0, g: 255, b: 0, alpha: 0.05 } } }).png().toFile(cutout1);

      const res1 = await validateCanvasSlide(photo1, cutout1);
      expect(res1.valid).toBe(false);
      expect(res1.reason).toContain('mismatched canvas sizes');

      // 2. Layers under 500px tall: 600x400
      const photo2 = path.join(tmpDir, 'photo2.png');
      const cutout2 = path.join(tmpDir, 'cutout2.png');
      await sharp({ create: { width: 600, height: 400, channels: 4, background: { r: 255, g: 0, b: 0, alpha: 0.5 } } }).png().toFile(photo2);
      await sharp({ create: { width: 600, height: 400, channels: 4, background: { r: 0, g: 255, b: 0, alpha: 0.05 } } }).png().toFile(cutout2);

      const res2 = await validateCanvasSlide(photo2, cutout2);
      expect(res2.valid).toBe(false);
      expect(res2.reason).toContain('under 500px tall');

      // 3. Cutout transparency under 90%
      const photo3 = path.join(tmpDir, 'photo3.png');
      const cutout3 = path.join(tmpDir, 'cutout3.png');
      await sharp({ create: { width: 600, height: 600, channels: 4, background: { r: 255, g: 0, b: 0, alpha: 0.5 } } }).png().toFile(photo3);
      await sharp({ create: { width: 600, height: 600, channels: 4, background: { r: 0, g: 255, b: 0, alpha: 0.8 } } }).png().toFile(cutout3);

      const res3 = await validateCanvasSlide(photo3, cutout3);
      expect(res3.valid).toBe(false);
      expect(res3.reason).toContain('cutout transparency');

      // 4. Cutout has opaque pixels below max rise row (with overall transparency 95% to pass rule 4)
      const photo4 = path.join(tmpDir, 'photo4.png');
      const cutout4 = path.join(tmpDir, 'cutout4.png');
      // Photo with 50% transparency: 350 rows opaque (alpha 255), 350 rows transparent (alpha 0)
      const rawPhoto = Buffer.alloc(600 * 700 * 4, 0);
      for (let y = 0; y < 350; y++) {
        for (let x = 0; x < 600; x++) {
          const idx = (y * 600 + x) * 4;
          rawPhoto[idx] = 255;
          rawPhoto[idx + 3] = 255;
        }
      }
      await sharp(rawPhoto, { raw: { width: 600, height: 700, channels: 4 } }).png().toFile(photo4);
      // 600x700: rows 0..664 transparent (alpha 0), rows 665..699 opaque (alpha 255) -> 95% transparent
      const rawCutout = Buffer.alloc(600 * 700 * 4, 0);
      for (let y = 665; y < 700; y++) {
        for (let x = 0; x < 600; x++) {
          const idx = (y * 600 + x) * 4;
          rawCutout[idx] = 255;
          rawCutout[idx + 3] = 255;
        }
      }
      await sharp(rawCutout, { raw: { width: 600, height: 700, channels: 4 } }).png().toFile(cutout4);

      const res4 = await validateCanvasSlide(photo4, cutout4, 84);
      expect(res4.valid).toBe(false);
      expect(res4.reason).toContain('opaque pixels');
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  test('Requirement I: 4 slides switch 1>2>3>4>1 every 10s and counter reads "02 / 04" on slide 2', async ({ page, browserName }) => {
    if (browserName === 'chromium') {
      await page.clock.install();
    }
    const interval = browserName === 'chromium' ? 10000 : 1200;
    await page.goto(`/test-slides?count=4&interval=${interval}`);

    const counter = page.locator('#hero-counter');
    await expect(counter).toHaveText('01 / 04');

    if (browserName === 'chromium') {
      await page.clock.runFor(11000);
    } else {
      await page.waitForTimeout(1500);
    }
    await expect(counter).toHaveText('02 / 04');

    if (browserName === 'chromium') {
      await page.clock.runFor(11000);
    } else {
      await page.waitForTimeout(1500);
    }
    await expect(counter).toHaveText('03 / 04');

    if (browserName === 'chromium') {
      await page.clock.runFor(11000);
    } else {
      await page.waitForTimeout(1500);
    }
    await expect(counter).toHaveText('04 / 04');

    if (browserName === 'chromium') {
      await page.clock.runFor(11000);
    } else {
      await page.waitForTimeout(1500);
    }
    await expect(counter).toHaveText('01 / 04');
  });

  test('Requirement 5: Subject-vs-nav clearance using cutout opaque bbox for header and photo visible region for hero across all 4 slides at 1280, 1440, 1672 and 1920', async ({ page }) => {
    test.setTimeout(60000);
    // Cutout opaque header left percentage per slide
    const cutoutHeaderLeftPct: Record<number, number> = {
      1: 1.2,
      2: 73.88,
      3: 80.45,
      4: 68.82,
    };
    // Photo visible hero left percentage per slide
    const photoHeroLeftPct: Record<number, number> = {
      1: 0.08,
      2: 57.79,
      3: 58.69,
      4: 57.18,
    };

    for (const width of [1280, 1440, 1672, 1920]) {
      await page.setViewportSize({ width, height: 941 });
      await page.goto('/test-slides?count=4&interval=60000');
      await page.waitForTimeout(300);

      const nav = page.locator('.site-nav');
      const navVisible = await nav.isVisible();
      if (!navVisible) continue; // mobile drawer breakpoint

      const navBox = await nav.boundingBox();
      if (!navBox) continue;
      const navRight = navBox.x + navBox.width;

      const copy = page.locator('.hero__copy');
      const copyBox = await copy.boundingBox();
      const copyRight = copyBox ? copyBox.x + copyBox.width : 700;

      for (let slideNum = 1; slideNum <= 4; slideNum++) {
        if (slideNum > 1) {
          await page.keyboard.press('ArrowRight');
          await page.waitForTimeout(400);
        }

        // 1. Header zone: cutout's opaque bounding box must clear the nav links by >= 16px
        const cutout = page.locator('.slide__subject').last();
        const cutoutBox = await cutout.boundingBox();
        if (cutoutBox) {
          const hdrPct = cutoutHeaderLeftPct[slideNum] ?? 50;
          const cutoutOpaqueLeft = cutoutBox.x + cutoutBox.width * (hdrPct / 100);
          expect(
            cutoutOpaqueLeft,
            `Slide ${slideNum} at ${width}px: Cutout header left ${cutoutOpaqueLeft.toFixed(1)} must be >= nav right + 16 (${(navRight + 16).toFixed(1)})`
          ).toBeGreaterThanOrEqual(navRight + 16);
        }

        // 2. Hero zone: photo's visible region (or cutout for slide 1) must clear copy by >= 16px
        const photo = page.locator('.slide__photo').last();
        const hasPhoto = await photo.count() > 0;
        if (hasPhoto) {
          const photoBox = await photo.boundingBox();
          if (photoBox) {
            const heroPct = photoHeroLeftPct[slideNum] ?? 50;
            const photoVisibleLeft = photoBox.x + photoBox.width * (heroPct / 100);
            expect(
              photoVisibleLeft,
              `Slide ${slideNum} at ${width}px: Photo hero left ${photoVisibleLeft.toFixed(1)} must be >= copy right + 16 (${(copyRight + 16).toFixed(1)})`
            ).toBeGreaterThanOrEqual(copyRight + 16);
          }
        }
      }
    }
  });

  test('Controls bar hidden on homepage and click navigation advances on right, reverses on left', async ({ page }) => {
    // 1. Controls bar is completely hidden on homepage
    await page.goto('/');
    await expect(page.locator('.hero__controls')).toHaveCount(0);
    await expect(page.locator('#hero-counter')).toHaveCount(0);
    await expect(page.locator('#hero-prev-btn')).toHaveCount(0);
    await expect(page.locator('#hero-next-btn')).toHaveCount(0);
    await expect(page.locator('#hero-pause-btn')).toHaveCount(0);

    // 2. Test click navigation on multi-slide carousel with controls=false
    await page.goto('/test-slides?count=4&controls=false&interval=30000');
    await expect(page.locator('.hero__controls')).toHaveCount(0);

    const srLive = page.locator('.hero .sr-only[aria-live]');
    await expect(srLive).toContainText('Slide 1 of 4');

    const hero = page.locator('#hero-section');
    const heroBox = await hero.boundingBox();
    expect(heroBox).not.toBeNull();
    if (!heroBox) return;

    const clickY = heroBox.y + heroBox.height * 0.5;

    // Click right 12% edge of slide -> advances to next slide (Slide 2)
    const nextZone = page.locator('.hero__click-zone--next');
    await nextZone.click({ force: true });

    await expect(hero).toHaveAttribute('data-dir', 'next');
    await expect(srLive).toContainText('Slide 2 of 4');
    await page.waitForTimeout(1000);

    // Click left 12% edge of slide -> takes back to previous slide (Slide 1)
    const prevZone = page.locator('.hero__click-zone--prev');
    await prevZone.click({ force: true });

    await expect(hero).toHaveAttribute('data-dir', 'prev');
    await expect(srLive).toContainText('Slide 1 of 4');

    // Clicking in center (outside 12% edge zones) does not trigger navigation
    await page.mouse.click(heroBox.x + heroBox.width * 0.5, clickY);
    await expect(srLive).toContainText('Slide 1 of 4');
  });

  test('Smooth transition architecture: GPU translate3d compositing, zero canvas cutout drift', async ({ page }) => {
    await page.goto('/test-slides?count=4&interval=30000');
    const hero = page.locator('#hero-section');

    // Verify GPU hardware acceleration styles on slides
    const slide = page.locator('.slide').first();
    const slideStyles = await slide.evaluate((el) => {
      const cs = window.getComputedStyle(el);
      return {
        backfaceVisibility: cs.backfaceVisibility || cs.webkitBackfaceVisibility,
        willChange: cs.willChange,
      };
    });
    expect(slideStyles.backfaceVisibility).toBe('hidden');
    expect(slideStyles.willChange).toContain('transform');

    // Advance to canvas slide 2
    await page.mouse.click(1200, 300);
    await expect(hero).toHaveAttribute('data-dir', 'next');

    // On canvas slide, verify cutout and photo stay synchronized
    const canvasCutout = page.locator('.slide__subject--canvas').last();
    if (await canvasCutout.count() > 0) {
      const cutoutStyles = await canvasCutout.evaluate((el) => {
        const cs = window.getComputedStyle(el);
        return {
          animationName: cs.animationName,
          transform: cs.transform,
        };
      });
      // Cutout must not have independent drift animation
      expect(cutoutStyles.animationName).toBe('none');
    }
  });

  test('Slide keys & node identity: zero console errors over full 1>2>3>4>1 cycle and identical DOM node before/after transition', async ({ page }) => {
    const consoleErrors: string[] = [];
    page.on('console', (msg) => {
      const text = msg.text();
      // Ignore background network prefetch 404 logs from browser DevTools
      if (text.includes('Failed to load resource') && text.includes('404')) return;
      if (msg.type() === 'error' || text.includes('same key') || text.includes('Encountered two children')) {
        consoleErrors.push(text);
      }
    });
    page.on('pageerror', (err) => consoleErrors.push(err.message));

    await page.goto('/test-slides?count=4&interval=30000');
    const hero = page.locator('#hero-section');
    await hero.focus();

    // Tag the incoming slide's <img> when entering, then verify it is the exact same DOM node when current
    // Advance to slide 2
    await page.keyboard.press('ArrowRight');
    // While entering, tag the slide 2 img node with a custom expando property
    await page.evaluate(() => {
      const enteringSlide = document.querySelector('.hero__subjects .slide[data-i="1"] img');
      if (enteringSlide) {
        (enteringSlide as any).__persistentIdentityMark = 'retained-node-slide-2';
      }
    });

    // Wait for transition to complete (TRANSITION_MS = 900ms)
    await page.waitForTimeout(1100);

    // Verify slide 2 is now current and the img node has the exact same expando property (same DOM node, no remount)
    const isSameNode = await page.evaluate(() => {
      const currentSlide = document.querySelector('.hero__subjects .slide[data-i="1"][data-state="current"] img');
      return (currentSlide as any)?.__persistentIdentityMark === 'retained-node-slide-2';
    });
    expect(isSameNode).toBe(true);

    // Complete the full cycle: 2 -> 3 -> 4 -> 1
    for (let step = 0; step < 3; step++) {
      await page.keyboard.press('ArrowRight');
      await page.waitForTimeout(1000);
    }

    expect(consoleErrors).toHaveLength(0);
  });

});
