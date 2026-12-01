import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath, revalidateTag } from 'next/cache';

export async function POST(req: NextRequest) {
  const secret = req.nextUrl.searchParams.get('secret') || req.headers.get('x-revalidate-secret');
  const expectedSecret = process.env.REVALIDATE_SECRET || 'akira-revalidate-secret-2026';

  if (!secret || secret !== expectedSecret) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const tag = req.nextUrl.searchParams.get('tag');
  const path = req.nextUrl.searchParams.get('path') || '/';

  if (tag) {
    revalidateTag(tag);
  }
  revalidatePath(path);
  revalidatePath(path, 'page');

  return NextResponse.json({ revalidated: true, path, tag, now: Date.now() });
}

export async function GET(req: NextRequest) {
  return POST(req);
}
