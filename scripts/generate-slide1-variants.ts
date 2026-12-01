import fs from 'fs';
import path from 'path';
import sharp from 'sharp';

async function generateSlide1Variants() {
  const srcPath = path.join(process.cwd(), 'private-assets', 'cutouts_2000px', 'slide-1.png');
  const uploadsDir = path.join(process.cwd(), 'public', 'uploads');
  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
  }

  const srcBuf = fs.readFileSync(srcPath);
  const widths = [1280, 1600, 2000];

  const results: Record<string, { bytes: number; path: string }> = {};

  for (const width of widths) {
    // AVIF
    const avifBuf = await sharp(srcBuf)
      .resize({ width, kernel: sharp.kernel.lanczos3 })
      .avif({ quality: 60, effort: 4 })
      .toBuffer();
    const avifFile = `slide-1_${width}w.avif`;
    fs.writeFileSync(path.join(uploadsDir, avifFile), avifBuf);
    results[`${width}w_avif`] = { bytes: avifBuf.length, path: `/uploads/${avifFile}` };

    // WebP
    const webpBuf = await sharp(srcBuf)
      .resize({ width, kernel: sharp.kernel.lanczos3 })
      .webp({ quality: 85, effort: 4 })
      .toBuffer();
    const webpFile = `slide-1_${width}w.webp`;
    fs.writeFileSync(path.join(uploadsDir, webpFile), webpBuf);
    results[`${width}w_webp`] = { bytes: webpBuf.length, path: `/uploads/${webpFile}` };
  }

  console.log('Slide 1 variants generated:', JSON.stringify(results, null, 2));
}

generateSlide1Variants().catch(console.error);
