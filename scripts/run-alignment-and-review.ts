import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';
import sharp from 'sharp';

async function main() {
  const reviewDir = path.join(process.cwd(), 'design', 'review');
  if (!fs.existsSync(reviewDir)) {
    fs.mkdirSync(reviewDir, { recursive: true });
  }

  // 1. Create canvas fixture with 4px marker at hero-top row
  // For rise = 84: 1672 wide x 615 tall (531 + 84).
  // The hero-top row is at y = 84.
  // We place a 4px marker from y = 82 to y = 85, across the right half (e.g. x = 800 to 1672).
  const fixtureW = 1672;
  const fixtureH = 615;
  const fixtureRise = 84;
  const markerY = 84; // hero-top row

  const rawPixels = Buffer.alloc(fixtureW * fixtureH * 4, 0); // transparent background

  // Fill lower part (y >= 84) with opaque dark colour (hero content)
  for (let y = markerY; y < fixtureH; y++) {
    for (let x = 600; x < fixtureW; x++) {
      const idx = (y * fixtureW + x) * 4;
      rawPixels[idx] = 40;     // R
      rawPixels[idx + 1] = 40; // G
      rawPixels[idx + 2] = 40; // B
      rawPixels[idx + 3] = 255;// A
    }
  }

  // Draw 4px marker around hero-top row (y = 82..85) in bright red (255, 0, 0, 255)
  for (let y = markerY - 2; y <= markerY + 1; y++) {
    for (let x = 700; x < fixtureW; x++) {
      const idx = (y * fixtureW + x) * 4;
      rawPixels[idx] = 255;   // R
      rawPixels[idx + 1] = 0; // G
      rawPixels[idx + 2] = 0; // B
      rawPixels[idx + 3] = 255;// A
    }
  }

  const fixtureBuf = await sharp(rawPixels, {
    raw: { width: fixtureW, height: fixtureH, channels: 4 },
  }).png().toBuffer();

  const fixturePath = path.join(process.cwd(), 'public', 'uploads', 'alignment_fixture.png');
  fs.writeFileSync(fixturePath, fixtureBuf);
  console.log('Created alignment fixture at', fixturePath);

  const browser = await chromium.launch({ headless: true });

  // 2. Alignment test across widths: 1100, 1280, 1366, 1440, 1672, 1920, 2560
  const widths = [1100, 1280, 1366, 1440, 1672, 1920, 2560];
  const alignmentResults: any[] = [];

  for (const width of widths) {
    const page = await browser.newPage({ viewport: { width, height: 900 } });
    await page.goto('http://localhost:5000/');
    await page.waitForSelector('#hero-section');

    // Inject the fixture image as the active slide canvas to test pure sizing and alignment
    const result = await page.evaluate(
      ({ fixtureUrl, riseVal }) => {
        const hero = document.getElementById('hero-section');
        const subjects = document.getElementById('subjects');
        if (!hero || !subjects) return { error: 'elements not found' };

        const heroBox = hero.getBoundingClientRect();

        // Inject test slide image
        const testImg = document.createElement('img');
        testImg.className = 'slide__subject slide__subject--canvas';
        testImg.src = fixtureUrl;
        testImg.style.setProperty('--rise-n', String(riseVal));
        subjects.appendChild(testImg);

        // Wait for render layout
        const imgBox = testImg.getBoundingClientRect();

        // The marker in the fixture is at y = 84 / 615 of image height
        const markerScreenY = imgBox.y + (84 / 615) * imgBox.height;
        const heroTop = heroBox.y;
        const diffY = Math.abs(markerScreenY - heroTop);
        const diffRight = Math.abs((imgBox.x + imgBox.width) - window.innerWidth);
        const hasHScroll = document.documentElement.scrollWidth > window.innerWidth;

        testImg.remove();

        return {
          width: window.innerWidth,
          heroTop,
          markerScreenY,
          diffY,
          imageRight: imgBox.x + imgBox.width,
          diffRight,
          scrollWidth: document.documentElement.scrollWidth,
          hasHScroll,
          pass: diffY <= 2 && diffRight <= 1 && !hasHScroll,
        };
      },
      { fixtureUrl: '/uploads/alignment_fixture.png', riseVal: fixtureRise }
    );

    alignmentResults.push(result);
    console.log(
      `Width ${width}px: diffY=${result.diffY?.toFixed(2)}px (<=2px), diffRight=${result.diffRight?.toFixed(2)}px (<=1px), hScroll=${result.hasHScroll} -> ${result.pass ? 'PASS' : 'FAIL'}`
    );
    await page.close();
  }

  // 3. Screenshots of slides 2-4 at 1440 and 1920 to design/review/
  // In the 30px band around header/hero line, report fully white pixel rows where canvas is opaque
  const reviewWidths = [1440, 1920];
  const slideBreaks: Record<string, number> = {};

  for (const rw of reviewWidths) {
    const page = await browser.newPage({ viewport: { width: rw, height: 950 } });
    await page.goto('http://localhost:5000/');
    await page.waitForSelector('#hero-section');

    const hero = page.locator('#hero-section');
    await hero.focus();

    for (const slideNum of [2, 3, 4]) {
      // Navigate to the target slide
      // Slide 1 is current initially (0).
      // Key ArrowRight (slideNum - 1) times from start
      await page.goto('http://localhost:5000/');
      await page.waitForSelector('#hero-section');
      const h = page.locator('#hero-section');
      await h.focus();

      for (let s = 1; s < slideNum; s++) {
        await page.keyboard.press('ArrowRight');
        await page.waitForTimeout(1100);
      }

      await page.waitForTimeout(500);

      // Screenshot to design/review/
      const screenshotFilename = `slide-${slideNum}-${rw}w.png`;
      const screenshotPath = path.join(reviewDir, screenshotFilename);
      await page.screenshot({ path: screenshotPath });
      console.log(`Saved screenshot: ${screenshotPath}`);

      // Inspect 30px band around header/hero line: [heroTop - 15, heroTop + 15]
      const heroBox = await h.boundingBox();
      const heroTop = heroBox ? Math.round(heroBox.y) : 72;

      // Crop the 30px band around the subject's right region
      const imgBuf = fs.readFileSync(screenshotPath);
      const shot = sharp(imgBuf);
      const meta = await shot.metadata();
      const bandTop = Math.max(0, heroTop - 15);
      const bandHeight = 30;

      // Extract band pixels in the subject region (right 40% of screen)
      const subjectLeft = Math.round((meta.width || rw) * 0.55);
      const subjectWidth = Math.round((meta.width || rw) * 0.45);

      const bandCrop = await shot
        .extract({ left: subjectLeft, top: bandTop, width: subjectWidth, height: bandHeight })
        .raw()
        .toBuffer();

      // Check if any row is "fully white" across the opaque region of the subject
      let fullyWhiteRows = 0;
      for (let row = 0; row < bandHeight; row++) {
        let whitePixels = 0;
        let totalExamined = 0;
        for (let col = 0; col < subjectWidth; col++) {
          const idx = (row * subjectWidth + col) * 4;
          const r = bandCrop[idx];
          const g = bandCrop[idx + 1];
          const b = bandCrop[idx + 2];
          // Pure white header background is #ffffff (255, 255, 255)
          if (r >= 250 && g >= 250 && b >= 250) {
            whitePixels++;
          }
          totalExamined++;
        }
        // If an entire row across the subject area is 100% white, that's a break!
        if (whitePixels === totalExamined && totalExamined > 0) {
          fullyWhiteRows++;
        }
      }

      const key = `slide-${slideNum}-${rw}w`;
      slideBreaks[key] = fullyWhiteRows;
      console.log(`Band check for ${key} (heroTop=${heroTop}): fully white rows = ${fullyWhiteRows}`);
    }

    await page.close();
  }

  await browser.close();

  console.log('\n--- ALIGNMENT SUMMARY ---');
  console.log(JSON.stringify({ alignmentResults, slideBreaks }, null, 2));
}

main().catch(console.error);
