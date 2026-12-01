import { test, expect } from '@playwright/test';
import sharp from 'sharp';

function hexToRgb(hex: string) {
  const clean = hex.replace('#', '');
  return {
    r: parseInt(clean.substring(0, 2), 16),
    g: parseInt(clean.substring(2, 4), 16),
    b: parseInt(clean.substring(4, 6), 16),
  };
}

async function getPixelColor(imageBuffer: Buffer, x: number, y: number, viewportWidth = 1672, viewportHeight = 941) {
  const { data, info } = await sharp(imageBuffer)
    .raw()
    .toBuffer({ resolveWithObject: true });
  const scaleX = info.width / viewportWidth;
  const scaleY = info.height / viewportHeight;
  const targetX = Math.min(Math.round(x * scaleX), info.width - 1);
  const targetY = Math.min(Math.round(y * scaleY), info.height - 1);
  const idx = (targetY * info.width + targetX) * info.channels;
  return {
    r: data[idx],
    g: data[idx + 1],
    b: data[idx + 2],
  };
}

function assertColorTolerance(actual: { r: number; g: number; b: number }, expectedHex: string, tolerance: number, label: string) {
  const expected = hexToRgb(expectedHex);
  const diffR = Math.abs(actual.r - expected.r);
  const diffG = Math.abs(actual.g - expected.g);
  const diffB = Math.abs(actual.b - expected.b);

  const passed = diffR <= tolerance && diffG <= tolerance && diffB <= tolerance;
  expect(
    passed,
    `Pixel ${label}: expected ${expectedHex} (rgb ${expected.r},${expected.g},${expected.b}), got rgb(${actual.r},${actual.g},${actual.b}) with max diff (${diffR},${diffG},${diffB}) > ${tolerance}`
  ).toBe(true);
}

test.describe('Akira Cozer Phase 8 Fix-up: Colour Lock & Credits', () => {

  test('Colour lock: Slides 1-4 pixel colors match reference within per-channel tolerance 14 and tile fill equals accent', async ({ page }) => {
    // Exact desktop measurement viewport
    await page.setViewportSize({ width: 1672, height: 941 });
    await page.goto('/test-slides?count=4');

    // Wait for stage to render
    const stage = page.locator('.stage, #hero-section');
    await expect(stage.first()).toBeVisible();
    await page.waitForSelector('.slide__bg');
    await page.waitForTimeout(500);

    // 1. Assert Slide 1 colour lock
    const screenshotS1 = await page.screenshot();
    const s1Points = [
      { x: 30, y: 120, hex: '#14343f' },
      { x: 300, y: 150, hex: '#123143' },
      { x: 600, y: 570, hex: '#0e0a21' },
      { x: 30, y: 580, hex: '#13100f' },
      { x: 900, y: 500, hex: '#1f113c' },
    ];

    for (const pt of s1Points) {
      const color = await getPixelColor(screenshotS1, pt.x, pt.y);
      assertColorTolerance(color, pt.hex, 14, `S1 (${pt.x}, ${pt.y})`);
    }

    // Assert: computed tile background = slide 1 accent (#041b84)
    const tileShape = page.locator('.tile__shape').first();
    await expect(tileShape).toBeVisible();
    const tileFillS1 = await tileShape.evaluate((el) => window.getComputedStyle(el).backgroundColor);
    expect(tileFillS1).toMatch(/rgb\(4,\s*27,\s*132\)|#041b84/i);

    // Assert: featured title colour = #8f0a0a
    const featuredTitle = page.locator('.featured__title');
    await expect(featuredTitle).toBeVisible();
    const titleColor = await featuredTitle.evaluate((el) => window.getComputedStyle(el).color);
    expect(titleColor).toMatch(/rgb\(143,\s*10,\s*10\)|#8f0a0a/i);

    // Advance to Slide 2
    const nextBtn = page.locator('button[aria-label="Next slide"]');
    if (await nextBtn.isVisible()) {
      await nextBtn.click();
    } else {
      await page.keyboard.press('ArrowRight');
    }
    await page.waitForTimeout(1100);

    // 2. Assert Slide 2 colour lock
    const screenshotS2 = await page.screenshot();
    const s2Points = [
      { x: 30, y: 120, hex: '#61140f' },
      { x: 300, y: 150, hex: '#4e100c' },
      { x: 30, y: 400, hex: '#490f0b' },
      { x: 300, y: 570, hex: '#3c0c09' },
      { x: 600, y: 570, hex: '#120302' },
      { x: 800, y: 570, hex: '#020000' },
    ];
    for (const pt of s2Points) {
      const color = await getPixelColor(screenshotS2, pt.x, pt.y);
      assertColorTolerance(color, pt.hex, 14, `S2 (${pt.x}, ${pt.y})`);
    }
    const tileFillS2 = await tileShape.evaluate((el) => window.getComputedStyle(el).backgroundColor);
    expect(tileFillS2).toMatch(/rgb\(109,\s*0,\s*0\)|#6d0000/i);

    // Advance to Slide 3
    if (await nextBtn.isVisible()) {
      await nextBtn.click();
    } else {
      await page.keyboard.press('ArrowRight');
    }
    await page.waitForTimeout(1100);

    // 3. Assert Slide 3 colour lock
    const screenshotS3 = await page.screenshot();
    const s3Points = [
      { x: 30, y: 120, hex: '#0d0204' },
      { x: 300, y: 150, hex: '#140b0e' },
      { x: 600, y: 150, hex: '#243730' },
      { x: 30, y: 400, hex: '#090f05' },
      { x: 300, y: 570, hex: '#07230d' },
      { x: 600, y: 570, hex: '#113e21' },
      { x: 800, y: 570, hex: '#1d432c' },
    ];
    for (const pt of s3Points) {
      const color = await getPixelColor(screenshotS3, pt.x, pt.y);
      assertColorTolerance(color, pt.hex, 14, `S3 (${pt.x}, ${pt.y})`);
    }
    const tileFillS3 = await tileShape.evaluate((el) => window.getComputedStyle(el).backgroundColor);
    expect(tileFillS3).toMatch(/rgb\(2,\s*66,\s*49\)|#024231/i);

    // Advance to Slide 4
    if (await nextBtn.isVisible()) {
      await nextBtn.click();
    } else {
      await page.keyboard.press('ArrowRight');
    }
    await page.waitForTimeout(1100);

    // 4. Assert Slide 4 colour lock
    const screenshotS4 = await page.screenshot();
    const s4Points = [
      { x: 30, y: 120, hex: '#010103' },
      { x: 300, y: 150, hex: '#070312' },
      { x: 600, y: 150, hex: '#13092e' },
      { x: 30, y: 400, hex: '#16082c' },
      { x: 300, y: 570, hex: '#2d0b48' },
      { x: 600, y: 570, hex: '#1b0627' },
      { x: 800, y: 570, hex: '#26083a' },
    ];
    for (const pt of s4Points) {
      const color = await getPixelColor(screenshotS4, pt.x, pt.y);
      assertColorTolerance(color, pt.hex, 14, `S4 (${pt.x}, ${pt.y})`);
    }
    const tileFillS4 = await tileShape.evaluate((el) => window.getComputedStyle(el).backgroundColor);
    expect(tileFillS4).toMatch(/rgb\(44,\s*11,\s*72\)|#2c0b48/i);
  });

  test('Credits: footer shows owner and creator names with creatorUrl Instagram link', async ({ page }) => {
    await page.goto('/');

    const footer = page.locator('footer');
    await expect(footer).toBeVisible();

    // Verify footer shows ownerName ("Akira Cozer") and creatorName ("lowres.0p")
    await expect(footer).toContainText('Akira Cozer');
    await expect(footer).toContainText('lowres.0p');
    await expect(footer).toContainText('Owner: Akira Cozer');
    await expect(footer).toContainText('Creator:');

    // Verify creator link with Instagram icon, target="_blank", rel="noopener noreferrer"
    const creatorLink = footer.locator('a[href*="instagram.com/lowres.0p"]');
    await expect(creatorLink).toBeVisible();
    await expect(creatorLink).toHaveAttribute('href', 'https://www.instagram.com/lowres.0p/');
    await expect(creatorLink).toHaveAttribute('target', '_blank');
    await expect(creatorLink).toHaveAttribute('rel', 'noopener noreferrer');
    await expect(creatorLink.locator('svg')).toBeVisible();

    // Verify <meta name="author" content={ownerName}>
    const authorMeta = page.locator('meta[name="author"]');
    await expect(authorMeta).toHaveAttribute('content', 'Akira Cozer');

    // Verify JSON-LD WebSite contains Person owner and Person creator
    const jsonLdContent = await page.locator('script[type="application/ld+json"]').textContent();
    expect(jsonLdContent).toBeTruthy();
    const parsedJsonLd = JSON.parse(jsonLdContent!);
    expect(parsedJsonLd.author?.name || parsedJsonLd.owner?.name).toBe('Akira Cozer');
    expect(parsedJsonLd.creator?.name).toBe('lowres.0p');
    expect(parsedJsonLd.creator?.url).toBe('https://www.instagram.com/lowres.0p/');
  });

});
