import fs from 'fs';
import path from 'path';
import sharp from 'sharp';
import { chromium } from '@playwright/test';

interface CompareResult {
  slide: number;
  subjectMeanDiff: number;
  headerMeanDiff: number;
}

export async function runTemplateComparison(): Promise<CompareResult[]> {
  const browser = await chromium.launch();
  const context = await browser.newContext({
    viewport: { width: 1672, height: 941 },
    deviceScaleFactor: 1,
  });
  const page = await context.newPage();

  // Ensure design/review exists
  const reviewDir = path.join(process.cwd(), 'design', 'review');
  if (!fs.existsSync(reviewDir)) {
    fs.mkdirSync(reviewDir, { recursive: true });
  }

  const results: CompareResult[] = [];

  // Navigate to home page
  await page.goto('http://localhost:5000', { waitUntil: 'networkidle' });

  for (const slideNum of [2, 3, 4]) {
    // Navigate using arrow right or keyboard until slideNum is active
    // Slide 1 is active on load. Slide 2 needs 1 arrow right, slide 3 needs 2, slide 4 needs 3.
    // Refresh or go to slide
    await page.goto('http://localhost:5000', { waitUntil: 'networkidle' });
    const targetSteps = slideNum - 1;
    for (let s = 0; s < targetSteps; s++) {
      await page.keyboard.press('ArrowRight');
      await page.waitForTimeout(600);
    }
    // Wait for transition to complete
    await page.waitForTimeout(1200);

    const screenshotPath = path.join(reviewDir, `slide-${slideNum}-1672.png`);
    await page.screenshot({ path: screenshotPath });
    console.log(`[compare] Screenshot saved: ${screenshotPath}`);

    // Template reference path
    const templatePath = path.join(process.cwd(), 'design', 'reference', `template-${slideNum}.png`);
    if (!fs.existsSync(templatePath)) {
      console.warn(`[compare] Template not found: ${templatePath}`);
      continue;
    }

    // 1. Compare subject region: x 1250-1672, y 95-626
    // Width = 1672 - 1250 = 422, Height = 626 - 95 = 531
    const subjectRegion = { left: 1250, top: 95, width: 422, height: 531 };
    const shotSubBuf = await sharp(screenshotPath).extract(subjectRegion).raw().toBuffer({ resolveWithObject: true });
    const tmplSubBuf = await sharp(templatePath).extract(subjectRegion).raw().toBuffer({ resolveWithObject: true });

    let subTotalDiff = 0;
    let subPixelCount = subjectRegion.width * subjectRegion.height;
    for (let i = 0; i < shotSubBuf.data.length; i += shotSubBuf.info.channels) {
      const rDiff = Math.abs(shotSubBuf.data[i] - tmplSubBuf.data[i]);
      const gDiff = Math.abs(shotSubBuf.data[i + 1] - tmplSubBuf.data[i + 1]);
      const bDiff = Math.abs(shotSubBuf.data[i + 2] - tmplSubBuf.data[i + 2]);
      subTotalDiff += (rDiff + gDiff + bDiff) / 3;
    }
    const subjectMeanDiff = subTotalDiff / subPixelCount;

    // 2. Compare header strip: x 1150-1432, y 0-95
    // Width = 1432 - 1150 = 282, Height = 95 - 0 = 95
    const headerRegion = { left: 1150, top: 0, width: 282, height: 95 };
    const shotHdrBuf = await sharp(screenshotPath).extract(headerRegion).raw().toBuffer({ resolveWithObject: true });
    const tmplHdrBuf = await sharp(templatePath).extract(headerRegion).raw().toBuffer({ resolveWithObject: true });

    let hdrTotalDiff = 0;
    let hdrPixelCount = headerRegion.width * headerRegion.height;
    for (let i = 0; i < shotHdrBuf.data.length; i += shotHdrBuf.info.channels) {
      const rDiff = Math.abs(shotHdrBuf.data[i] - tmplHdrBuf.data[i]);
      const gDiff = Math.abs(shotHdrBuf.data[i + 1] - tmplHdrBuf.data[i + 1]);
      const bDiff = Math.abs(shotHdrBuf.data[i + 2] - tmplHdrBuf.data[i + 2]);
      hdrTotalDiff += (rDiff + gDiff + bDiff) / 3;
    }
    const headerMeanDiff = hdrTotalDiff / hdrPixelCount;

    results.push({
      slide: slideNum,
      subjectMeanDiff: parseFloat(subjectMeanDiff.toFixed(2)),
      headerMeanDiff: parseFloat(headerMeanDiff.toFixed(2)),
    });
    console.log(`[compare] Slide ${slideNum}: Subject mean diff = ${subjectMeanDiff.toFixed(2)}, Header mean diff = ${headerMeanDiff.toFixed(2)}`);
  }

  await browser.close();
  return results;
}

if (require.main === module || process.argv[1]?.includes('compare-templates')) {
  runTemplateComparison().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
