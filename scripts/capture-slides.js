const { chromium } = require('playwright');
const fs = require('fs');

async function capture() {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1672, height: 950 } });
  
  // Go to test slides with 4 slides
  await page.goto('http://localhost:5000/test-slides?count=4&controls=true');
  await page.waitForSelector('#hero-section');
  await page.waitForTimeout(500);

  // Capture slide 1
  await page.screenshot({ path: 'design/review/slide-1-check.png' });

  // Advance to slide 2
  await page.click('#hero-next-btn');
  await page.waitForTimeout(1200);
  await page.screenshot({ path: 'design/review/slide-2-check.png' });

  // Advance to slide 3
  await page.click('#hero-next-btn');
  await page.waitForTimeout(1200);
  await page.screenshot({ path: 'design/review/slide-3-check.png' });

  // Advance to slide 4
  await page.click('#hero-next-btn');
  await page.waitForTimeout(1200);
  await page.screenshot({ path: 'design/review/slide-4-check.png' });

  await browser.close();
  console.log('Captured slides 1-4');
}

capture().catch(console.error);
