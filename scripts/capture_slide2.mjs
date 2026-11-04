import { Browser, sleep } from '../.agents/skills/design-taste-frontend/scripts/lib/cdp.mjs';
import { createServer } from 'node:http';
import { statSync, createReadStream, writeFileSync } from 'node:fs';
import { resolve, extname } from 'node:path';

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.webp': 'image/webp',
  '.jpg': 'image/jpeg',
  '.png': 'image/png'
};

const server = createServer((req, res) => {
  try {
    const f = resolve('.' + decodeURIComponent(new URL(req.url, 'http://x').pathname));
    res.writeHead(200, { 'content-type': MIME[extname(f).toLowerCase()] || 'application/octet-stream', 'content-length': statSync(f).size });
    createReadStream(f).pipe(res);
  } catch {
    res.writeHead(404);
    res.end();
  }
});

await new Promise((r) => server.listen(0, '127.0.0.1', r));
const port = server.address().port;
const url = `http://127.0.0.1:${port}/index.html`;

const browser = await Browser.launch({ width: 1440, height: 900 });
const page = await browser.newPage({ width: 1440, height: 900 });

try {
  await page.goto(url, { timeoutMs: 25000, settleMs: 1500 });
  
  // Advance to Slide 2
  console.log('Clicking Next Slide...');
  await page.eval(`(() => {
    const nextBtn = document.getElementById('hero-next-btn');
    if (nextBtn) nextBtn.click();
  })()`);

  // Wait 1200ms for 900ms transition + 40% recolor hook to complete
  await sleep(1200);

  // Capture screenshot of Slide 2 (Red Theme)
  const imgData = await page.screenshot({ path: 'assets/slide2-red-theme.jpg', format: 'jpeg', quality: 85, clip: { x: 0, y: 0, width: 1440, height: 900 } });
  console.log('Slide 2 Red Theme screenshot captured successfully!');

} finally {
  await page.close();
  await browser.close();
  server.close();
}
