const { chromium } = require('playwright');

async function captureHome() {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
  
  await page.goto('http://localhost:5000/');
  await page.waitForSelector('#hero-section');
  await page.waitForTimeout(500);

  // Capture slide 1
  await page.screenshot({ path: 'design/review/home-slide-1.png' });

  // Advance to slide 2 via keyboard
  await page.keyboard.press('ArrowRight');
  await page.waitForTimeout(1200);
  await page.screenshot({ path: 'design/review/home-slide-2.png' });

  // Advance to slide 3
  await page.keyboard.press('ArrowRight');
  await page.waitForTimeout(1200);
  await page.screenshot({ path: 'design/review/home-slide-3.png' });

  // Advance to slide 4
  await page.keyboard.press('ArrowRight');
  await page.waitForTimeout(1200);
  await page.screenshot({ path: 'design/review/home-slide-4.png' });

  await browser.close();
  console.log('Captured home slides 1-4');
}

captureHome().catch(console.error);
