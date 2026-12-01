import { NextResponse } from 'next/server';
import sharp from 'sharp';

export async function GET(req: Request) {
  // Exclude only on cloud production (Vercel)
  if (process.env.VERCEL_ENV === 'production' && !process.env.PLAYWRIGHT) {
    return new NextResponse('Not found', { status: 404 });
  }

  const { searchParams } = new URL(req.url);
  const width = Math.min(2400, Math.max(1, parseInt(searchParams.get('w') || '1200', 10)));
  const height = Math.min(2400, Math.max(1, parseInt(searchParams.get('h') || '1400', 10)));

  const buf = await sharp({
    create: {
      width,
      height,
      channels: 4,
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    },
  })
    .webp({ quality: 88 })
    .toBuffer();

  return new NextResponse(buf, {
    headers: {
      'Content-Type': 'image/webp',
      'Cache-Control': 'public, max-age=3600',
    },
  });
}
