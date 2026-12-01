import fs from 'fs';
import path from 'path';
import sharp, { Metadata } from 'sharp';

if (!process.env.DATABASE_URL) {
  process.env.DATABASE_URL = process.env.DATABASE_URL_DEV || 'postgresql://postgres:postgres@localhost:5432/akiracozer?schema=public';
}

import { prisma } from '../lib/prisma';
import { processAndStoreMedia } from '../lib/media';

export interface CanvasSlideConfig {
  sortOrder: number;
  mode: 'canvas';
  alt: string;
  bgFrom: string;
  bgTo: string;
  bgAngle: number;
  gradStop: number;
  glowColor?: string;
  glowX?: number;
  glowY?: number;
  glowStrength?: number;
  accent: string;
  lineColor: string;
  rise: number;
  fadeStart: number;
  fadeEnd: number;
}

export const CANVAS_SLIDE_SPECS: Record<number, CanvasSlideConfig> = {
  2: {
    sortOrder: 2,
    mode: 'canvas',
    alt: 'Artisan Armorer Craftsperson - Slide 2',
    bgFrom: '#5e130e',
    bgTo: '#000000',
    bgAngle: 100,
    gradStop: 56,
    accent: '#6d0000',
    lineColor: '#8e1610',
    rise: 84,
    fadeStart: 0,
    fadeEnd: 0,
  },
  3: {
    sortOrder: 3,
    mode: 'canvas',
    alt: 'Master Fabricator - Slide 3',
    bgFrom: '#0b0306',
    bgTo: '#275542',
    bgAngle: 102,
    gradStop: 70,
    accent: '#024231',
    lineColor: '#9d9d9d',
    rise: 95,
    fadeStart: 0,
    fadeEnd: 0,
  },
  4: {
    sortOrder: 4,
    mode: 'canvas',
    alt: 'Custom Atelier Props - Slide 4',
    bgFrom: '#010103',
    bgTo: '#280a3f',
    bgAngle: 110,
    gradStop: 65,
    glowColor: 'rgb(90 25 150 / .55)',
    glowX: 15,
    glowY: 95,
    glowStrength: 28,
    accent: '#2c0b48',
    lineColor: '#9d9d9d',
    rise: 75,
    fadeStart: 0,
    fadeEnd: 0,
  },
};

export async function validateCanvasSlide(
  fileOrPhotoPath: string,
  cutoutPathOrRise?: string | number,
  explicitRise?: number,
): Promise<{
  valid: boolean;
  reason?: string;
  photoMeta?: Metadata;
  cutoutMeta?: Metadata;
  transparentPct?: number;
  photoTransparentPct?: number;
}> {
  if (typeof cutoutPathOrRise === 'string') {
    const photoPath = fileOrPhotoPath;
    const cutoutPath = cutoutPathOrRise;
    const rise = explicitRise ?? 72;

    const photoBuf = fs.readFileSync(photoPath);
    const cutoutBuf = fs.readFileSync(cutoutPath);

    const photoImg = sharp(photoBuf);
    const cutoutImg = sharp(cutoutBuf);

    const photoMeta = await photoImg.metadata();
    const cutoutMeta = await cutoutImg.metadata();

    if (photoMeta.width !== cutoutMeta.width || photoMeta.height !== cutoutMeta.height) {
      return {
        valid: false,
        reason: `mismatched canvas sizes: photo is ${photoMeta.width}x${photoMeta.height}, cutout is ${cutoutMeta.width}x${cutoutMeta.height}`,
        photoMeta,
        cutoutMeta,
      };
    }

    if (!cutoutMeta.height || cutoutMeta.height < 500 || !photoMeta.height || photoMeta.height < 500) {
      return {
        valid: false,
        reason: `layers under 500px tall (cutout: ${cutoutMeta.height}px, photo: ${photoMeta.height}px). STOP. Do not upscale.`,
        photoMeta,
        cutoutMeta,
      };
    }

    if (!cutoutMeta.hasAlpha || !photoMeta.hasAlpha) {
      return {
        valid: false,
        reason: `both layers must have alpha channel`,
        photoMeta,
        cutoutMeta,
      };
    }

    const { data: cutoutData, info: cutoutInfo } = await cutoutImg.raw().toBuffer({ resolveWithObject: true });
    let cutoutAlphaCount = 0;
    for (let i = 0; i < cutoutData.length; i += cutoutInfo.channels) {
      const a = cutoutInfo.channels === 4 ? cutoutData[i + 3] : 255;
      if (a < 255) cutoutAlphaCount++;
    }
    const totalCutoutPixels = cutoutInfo.width * cutoutInfo.height;
    const transparentPct = (cutoutAlphaCount / totalCutoutPixels) * 100;

    if (transparentPct < 90 || transparentPct > 99.9) {
      return {
        valid: false,
        reason: `cutout transparency ${transparentPct.toFixed(2)}% out of bounds (must be between 90% and 99.9%)`,
        photoMeta,
        cutoutMeta,
        transparentPct,
      };
    }

    const { data: photoData, info: photoInfo } = await photoImg.raw().toBuffer({ resolveWithObject: true });
    let photoAlphaCount = 0;
    for (let i = 0; i < photoData.length; i += photoInfo.channels) {
      const a = photoInfo.channels === 4 ? photoData[i + 3] : 255;
      if (a < 255) photoAlphaCount++;
    }
    const totalPhotoPixels = photoInfo.width * photoInfo.height;
    const photoTransparentPct = (photoAlphaCount / totalPhotoPixels) * 100;

    if (photoTransparentPct < 30 || photoTransparentPct > 90) {
      return {
        valid: false,
        reason: `photo transparency ${photoTransparentPct.toFixed(2)}% out of bounds (must be between 30% and 90%)`,
        photoMeta,
        cutoutMeta,
        transparentPct,
        photoTransparentPct,
      };
    }

    const scaleRatio = cutoutInfo.height / (531 + rise);
    const maxAllowedRow = Math.ceil((rise + 3) * scaleRatio);
    let opaquePixelsBelow = 0;
    let firstOpaqueBelowRow = -1;

    for (let y = maxAllowedRow + 1; y < cutoutInfo.height; y++) {
      for (let x = 0; x < cutoutInfo.width; x++) {
        const idx = (y * cutoutInfo.width + x) * cutoutInfo.channels;
        const a = cutoutInfo.channels === 4 ? cutoutData[idx + 3] : 255;
        if (a > 128) {
          opaquePixelsBelow++;
          if (firstOpaqueBelowRow === -1) firstOpaqueBelowRow = y;
        }
      }
    }

    if (opaquePixelsBelow > 0) {
      return {
        valid: false,
        reason: `cutout has ${opaquePixelsBelow} opaque pixels (alpha > 128) below row ${maxAllowedRow} (first at row ${firstOpaqueBelowRow})`,
        photoMeta,
        cutoutMeta,
        transparentPct,
        photoTransparentPct,
      };
    }

    return {
      valid: true,
      photoMeta,
      cutoutMeta,
      transparentPct,
      photoTransparentPct,
    };
  }

  // Single canvas image validation
  const canvasPath = fileOrPhotoPath;
  const rise = (typeof cutoutPathOrRise === 'number' ? cutoutPathOrRise : explicitRise) ?? 72;
  const canvasBuf = fs.readFileSync(canvasPath);
  const canvasImg = sharp(canvasBuf);
  const meta = await canvasImg.metadata();

  if (!meta.height || meta.height < 500) {
    return {
      valid: false,
      reason: `canvas height ${meta.height}px under 500px tall minimum. STOP. Do not upscale.`,
      cutoutMeta: meta,
    };
  }

  const targetAspect = 1672 / (531 + rise);
  const actualAspect = (meta.width || 0) / meta.height;
  const aspectDiff = Math.abs(actualAspect - targetAspect) / targetAspect;
  if (aspectDiff > 0.005) {
    return {
      valid: false,
      reason: `canvas aspect ratio ${actualAspect.toFixed(4)} deviates by ${(aspectDiff * 100).toFixed(2)}% from 1672:${531 + rise} (${targetAspect.toFixed(4)}). Max allowed is 0.5%.`,
      cutoutMeta: meta,
    };
  }

  const scale = meta.height / (531 + rise);
  const riseRows = Math.round(rise * scale);
  const { data, info } = await canvasImg.raw().toBuffer({ resolveWithObject: true });
  let transparentCount = 0;
  const topPixels = info.width * riseRows;
  for (let y = 0; y < riseRows; y++) {
    for (let x = 0; x < info.width; x++) {
      const idx = (y * info.width + x) * info.channels;
      const a = info.channels === 4 ? data[idx + 3] : 255;
      if (a < 128) transparentCount++;
    }
  }
  const transparentRatio = topPixels > 0 ? transparentCount / topPixels : 1;
  if (transparentRatio < 0.85) {
    return {
      valid: false,
      reason: `top ${riseRows} rows are ${(transparentRatio * 100).toFixed(1)}% transparent (minimum 85% required).`,
      cutoutMeta: meta,
      transparentPct: transparentRatio * 100,
    };
  }

  return {
    valid: true,
    cutoutMeta: meta,
    transparentPct: transparentRatio * 100,
  };
}

async function computeOpaqueBoundingBox(buffer: Buffer): Promise<{ minX: number; maxX: number; minY: number; maxY: number; visibleLeftPct: number }> {
  const { data, info } = await sharp(buffer).raw().toBuffer({ resolveWithObject: true });
  const w = info.width;
  const h = info.height;
  let minX = w;
  let maxX = 0;
  let minY = h;
  let maxY = 0;

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const a = data[(y * w + x) * 4 + 3];
      if (a > 32) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }

  const visibleLeftPct = w > 0 ? (minX / w) * 100 : 0;
  return { minX, maxX, minY, maxY, visibleLeftPct: parseFloat(visibleLeftPct.toFixed(2)) };
}

export async function importSlides() {
  const privateDir = path.join(process.cwd(), 'private-assets');
  if (!fs.existsSync(privateDir)) {
    fs.mkdirSync(privateDir, { recursive: true });
  }

  console.log('[import-slides] Inspecting private-assets/ for slide media...');
  const results: any[] = [];

  // Check Slide 1 (cutout mode)
  const slide1Candidates = fs.existsSync(privateDir)
    ? fs.readdirSync(privateDir).filter((f) => /slide[_-]?1\.(png|webp|avif)$/i.test(f))
    : [];

  if (slide1Candidates.length > 0) {
    const filename = slide1Candidates[0];
    const fullPath = path.join(privateDir, filename);
    const buf = fs.readFileSync(fullPath);
    const media = await processAndStoreMedia(buf, filename, 'Master Armorer Cosplay Suit - Slide 1');
    const bbox = await computeOpaqueBoundingBox(buf);

    try {
      const slide1 = await prisma.heroSlide.upsert({
        where: { sortOrder: 1 },
        update: {
          status: 'PUBLISHED',
          mode: 'cutout',
          subjectImageId: media.id,
          subjectImageUrl: media.url,
          alt: 'Master Armorer Cosplay Suit - Slide 1',
          bgFrom: '#14343f',
          bgTo: '#0d0a1f',
          bgAngle: 135,
          glowColor: 'rgb(80 50 160 / .55)',
          glowX: 62,
          glowY: 55,
          glowStrength: 60,
          accent: '#041b84',
          lineColor: '#999999',
          rise: 68,
          scale: 1,
          offsetX: -2.3,
          offsetY: 0,
          visibleLeftPct: bbox.visibleLeftPct,
        },
        create: {
          sortOrder: 1,
          status: 'PUBLISHED',
          mode: 'cutout',
          subjectImageId: media.id,
          subjectImageUrl: media.url,
          alt: 'Master Armorer Cosplay Suit - Slide 1',
          bgFrom: '#14343f',
          bgTo: '#0d0a1f',
          bgAngle: 135,
          glowColor: 'rgb(80 50 160 / .55)',
          glowX: 62,
          glowY: 55,
          glowStrength: 60,
          accent: '#041b84',
          lineColor: '#999999',
          rise: 68,
          scale: 1,
          offsetX: -2.3,
          offsetY: 0,
          visibleLeftPct: bbox.visibleLeftPct,
        },
      });
      results.push(slide1);
      console.log('[import-slides] Slide 1 imported successfully.');
    } catch (err: any) {
      console.log(`[import-slides] Slide 1 DB upsert skipped: ${err?.message}`);
    }
  } else {
    console.log('[import-slides] Slide 1 assets missing in private-assets/ - skipping');
  }

  // Check Canvas Slides 2, 3, 4
  for (const slideNum of [2, 3, 4]) {
    const spec = CANVAS_SLIDE_SPECS[slideNum];
    const slideDir = path.join(privateDir, `slide-${slideNum}`);
    const dirExists = fs.existsSync(slideDir);

    let canvasFile: string | undefined;
    let photoFile: string | undefined;
    let cutoutFile: string | undefined;

    if (dirExists) {
      const dirFiles = fs.readdirSync(slideDir);
      canvasFile = dirFiles.find((f) => /^canvas\.(png|jpe?g|webp|avif)$/i.test(f));
      photoFile = dirFiles.find((f) => /^photo\.(png|jpe?g|webp|avif)$/i.test(f));
      cutoutFile = dirFiles.find((f) => /^cutout\.(png|jpe?g|webp|avif)$/i.test(f));
    }

    let photoMediaUrl: string | null = null;
    let photoMediaSrcSet: string | null = null;
    let cutoutMediaId: string | null = null;
    let cutoutMediaUrl: string | null = null;
    let visibleLeftPct = 30.0;
    const isSingleCanvas = Boolean(dirExists && canvasFile);
    const isDualCanvas = Boolean(dirExists && photoFile && cutoutFile);
    const isComplete = isSingleCanvas || isDualCanvas;
    const status = isComplete ? 'PUBLISHED' : 'DRAFT';

    if (isSingleCanvas) {
      const canvasPath = path.join(slideDir, canvasFile!);
      const validation = await validateCanvasSlide(canvasPath, spec.rise);
      if (!validation.valid) {
        console.error(`[import-slides STOP & REPORT] Slide ${slideNum} canvas invalid: ${validation.reason}`);
        throw new Error(`IMPORT_HALTED: ${validation.reason}`);
      }

      const canvasBuf = fs.readFileSync(canvasPath);
      const canvasMedia = await processAndStoreMedia(canvasBuf, `canvas-slide-${slideNum}.png`, spec.alt, [1280, 1600, 2000, 2500]);
      const bbox = await computeOpaqueBoundingBox(canvasBuf);

      // Generate 1x1 transparent WebP for the photo field so schema/validator accepts the row
      const transparentPath = path.join(process.cwd(), 'public', 'uploads', 'transparent_1x1.webp');
      if (!fs.existsSync(transparentPath)) {
        fs.mkdirSync(path.dirname(transparentPath), { recursive: true });
        const tBuf = await sharp({
          create: { width: 1, height: 1, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } },
        }).webp().toBuffer();
        fs.writeFileSync(transparentPath, tBuf);
      }

      photoMediaUrl = '/uploads/transparent_1x1.webp';
      photoMediaSrcSet = null;
      cutoutMediaId = canvasMedia.id;
      cutoutMediaUrl = canvasMedia.url;
      visibleLeftPct = bbox.visibleLeftPct;
    } else if (isDualCanvas) {
      const photoPath = path.join(slideDir, photoFile!);
      const cutoutPath = path.join(slideDir, cutoutFile!);

      const validation = await validateCanvasSlide(photoPath, cutoutPath, spec.rise);
      if (!validation.valid) {
        console.error(`[import-slides STOP & REPORT] Slide ${slideNum} invalid: ${validation.reason}`);
        throw new Error(`IMPORT_HALTED: ${validation.reason}`);
      }

      const photoBuf = fs.readFileSync(photoPath);
      const cutoutBuf = fs.readFileSync(cutoutPath);

      const photoMedia = await processAndStoreMedia(photoBuf, photoFile!, `${spec.alt} (Photo)`);
      const cutoutMedia = await processAndStoreMedia(cutoutBuf, cutoutFile!, spec.alt);
      const bbox = await computeOpaqueBoundingBox(cutoutBuf);

      photoMediaUrl = photoMedia.url;
      photoMediaSrcSet = Object.entries(photoMedia.variants || {})
        .map(([k, v]) => `${v} ${k.replace('w', '')}w`)
        .join(', ') || null;
      cutoutMediaId = cutoutMedia.id;
      cutoutMediaUrl = cutoutMedia.url;
      visibleLeftPct = bbox.visibleLeftPct;
    } else {
      const missingList: string[] = [];
      if (!dirExists) {
        missingList.push(`directory private-assets/slide-${slideNum}/`);
      } else {
        missingList.push('canvas.png (or photo.* and cutout.*)');
      }
      console.log(`[import-slides] Slide ${slideNum} files missing (${missingList.join(', ')}) - upserting as DRAFT with colours only`);
    }

    try {
      const slideRecord = await prisma.heroSlide.upsert({
        where: { sortOrder: slideNum },
        update: {
          status,
          mode: 'canvas',
          photoSrc: photoMediaUrl,
          photoSrcSet: photoMediaSrcSet,
          subjectImageId: cutoutMediaId,
          subjectImageUrl: cutoutMediaUrl,
          alt: spec.alt,
          bgFrom: spec.bgFrom,
          bgTo: spec.bgTo,
          bgAngle: spec.bgAngle,
          gradStop: spec.gradStop,
          glowColor: spec.glowColor || 'transparent',
          glowX: spec.glowX ?? 0,
          glowY: spec.glowY ?? 0,
          glowStrength: spec.glowStrength ?? 0,
          accent: spec.accent,
          lineColor: spec.lineColor,
          rise: spec.rise,
          scale: 1,
          offsetX: 0,
          offsetY: 0,
          visibleLeftPct,
          fadeStart: spec.fadeStart,
          fadeEnd: spec.fadeEnd,
        },
        create: {
          sortOrder: slideNum,
          status,
          mode: 'canvas',
          photoSrc: photoMediaUrl,
          photoSrcSet: photoMediaSrcSet,
          subjectImageId: cutoutMediaId,
          subjectImageUrl: cutoutMediaUrl,
          alt: spec.alt,
          bgFrom: spec.bgFrom,
          bgTo: spec.bgTo,
          bgAngle: spec.bgAngle,
          gradStop: spec.gradStop,
          glowColor: spec.glowColor || 'transparent',
          glowX: spec.glowX ?? 0,
          glowY: spec.glowY ?? 0,
          glowStrength: spec.glowStrength ?? 0,
          accent: spec.accent,
          lineColor: spec.lineColor,
          rise: spec.rise,
          scale: 1,
          offsetX: 0,
          offsetY: 0,
          visibleLeftPct,
          fadeStart: spec.fadeStart,
          fadeEnd: spec.fadeEnd,
        },
      });
      results.push(slideRecord);
      console.log(`[import-slides] Slide ${slideNum} (canvas) imported successfully.`);
    } catch (err: any) {
      console.log(`[import-slides] Slide ${slideNum} DB upsert skipped: ${err?.message}`);
    }
  }

  // Trigger home page revalidation
  const revalSecret = process.env.REVALIDATE_SECRET || 'akira-revalidate-secret-2026';
  const port = process.env.PORT || 5000;
  try {
    const res = await fetch(`http://localhost:${port}/api/revalidate?secret=${revalSecret}&path=/&tag=hero-slides`, {
      method: 'POST',
    });
    if (res.ok) {
      console.log('[import-slides] Home page revalidation triggered successfully.');
    }
  } catch (err: any) {
    // server might not be running in testing
  }

  console.log(`[import-slides] Import complete. Processed ${results.length} slide(s).`);
  return { count: results.length, imported: results };
}

if (require.main === module) {
  importSlides()
    .catch((err) => {
      console.error(err.message);
      process.exit(1);
    })
    .finally(async () => {
      await prisma.$disconnect();
    });
}
