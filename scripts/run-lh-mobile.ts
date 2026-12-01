import { execSync } from 'child_process';
import fs from 'fs';
import path from 'path';

async function runLighthouse(url: string, runs = 3) {
  const scores: number[] = [];
  const details: any[] = [];
  const tmpDir = path.join(process.cwd(), '.lh_tmp');
  if (!fs.existsSync(tmpDir)) fs.mkdirSync(tmpDir, { recursive: true });

  for (let i = 1; i <= runs; i++) {
    const jsonPath = path.join(tmpDir, `report-${Date.now()}-${i}.json`);
    const cmd = `npx.cmd lighthouse "${url}" --output=json --output-path="${jsonPath}" --only-categories=performance --chrome-flags="--headless" --quiet`;
    try {
      execSync(cmd, { stdio: 'pipe' });
      const report = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));
      const perfScore = Math.round((report.categories?.performance?.score || 0) * 100);
      const lcpAudit = report.audits?.['largest-contentful-paint'];
      const fcpAudit = report.audits?.['first-contentful-paint'];
      const speedIndex = report.audits?.['speed-index'];
      const tbtAudit = report.audits?.['total-blocking-time'];
      const clsAudit = report.audits?.['cumulative-layout-shift'];

      scores.push(perfScore);
      details.push({
        run: i,
        score: perfScore,
        lcp: lcpAudit?.displayValue,
        fcp: fcpAudit?.displayValue,
        speedIndex: speedIndex?.displayValue,
        tbt: tbtAudit?.displayValue,
        cls: clsAudit?.displayValue,
      });
      fs.unlinkSync(jsonPath);
    } catch (err: any) {
      console.error(`Error on run ${i}:`, err.message);
    }
  }

  // Cleanup tmp dir
  try { fs.rmdirSync(tmpDir); } catch {}

  scores.sort((a, b) => a - b);
  const median = scores[Math.floor(scores.length / 2)];

  return { url, scores, median, details };
}

async function main() {
  console.log('--- Running Lighthouse 3 runs on / ---');
  const homeRes = await runLighthouse('http://localhost:5000/', 3);
  console.log('Home results:', JSON.stringify(homeRes, null, 2));

  console.log('\n--- Running Lighthouse 3 runs on /about ---');
  const aboutRes = await runLighthouse('http://localhost:5000/about', 3);
  console.log('About results:', JSON.stringify(aboutRes, null, 2));
}

main().catch(console.error);
