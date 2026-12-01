import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { checkRateLimit } from '@/lib/rate-limit';

export const dynamic = 'force-dynamic';

function escapeHtml(str: string): string {
  if (!str) return '';
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export async function GET(req: NextRequest) {
  // 1. Rate Limiting: 30 requests per minute per IP
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0].trim() || '127.0.0.1';
  const rateLimit = await checkRateLimit(`search:${ip}`, 30, 60 * 1000);
  if (!rateLimit.success) {
    return NextResponse.json(
      { error: 'Too many search requests. Please slow down.' },
      { status: 429 }
    );
  }

  const { searchParams } = new URL(req.url);
  const q = searchParams.get('q')?.trim() || '';

  // 2. Query Length Limit: Must be 2-100 characters
  if (!q || q.length < 2 || q.length > 100) {
    return NextResponse.json({ results: [] });
  }

  const results: Array<{
    id: string;
    title: string;
    type: 'portfolio' | 'tutorial' | 'page';
    href: string;
    summary?: string | null;
  }> = [];

  try {
    // 3. Published Portfolio Items only
    const portfolio = await prisma.portfolioItem.findMany({
      where: {
        OR: [
          { title: { contains: q, mode: 'insensitive' } },
          { summary: { contains: q, mode: 'insensitive' } },
          { character: { contains: q, mode: 'insensitive' } },
        ],
        status: 'PUBLISHED',
      },
      take: 5,
    });

    for (const p of portfolio) {
      results.push({
        id: `port-${escapeHtml(p.id)}`,
        title: escapeHtml(p.title),
        type: 'portfolio',
        href: `/portfolio/${encodeURIComponent(p.slug)}`,
        summary: p.summary ? escapeHtml(p.summary) : null,
      });
    }

    // 4. Published Build Books / Tutorials only
    const tutorials = await prisma.buildBook.findMany({
      where: {
        OR: [
          { title: { contains: q, mode: 'insensitive' } },
          { summary: { contains: q, mode: 'insensitive' } },
        ],
        status: 'PUBLISHED',
      },
      take: 5,
    });

    for (const b of tutorials) {
      results.push({
        id: `tut-${escapeHtml(b.id)}`,
        title: escapeHtml(b.title),
        type: 'tutorial',
        href: `/tutorials/${encodeURIComponent(b.slug)}`,
        summary: b.summary ? escapeHtml(b.summary) : null,
      });
    }

    // 5. Published Pages only
    const publishedBlocks = await prisma.contentBlock.findMany({
      where: {
        key: { in: ['about', 'terms', 'privacy'] },
        published: true,
      },
      select: { key: true, title: true },
    });
    const publishedKeys = new Set(publishedBlocks.map((b) => b.key));

    const standardPages = [
      ...(publishedKeys.has('about')
        ? [{ key: 'about', title: 'About Akira Cozer', href: '/about', summary: 'Atelier craftsmanship, master cosplays and bio' }]
        : []),
      { key: 'faq', title: 'FAQ', href: '/faq', summary: 'Frequently asked questions about cosplay builds and commissions' },
      { key: 'featured', title: 'Featured Works', href: '/featured', summary: 'Community maker gallery and highlights' },
      { key: 'contact', title: 'Contact & Inquiries', href: '/contact', summary: 'Custom commissions, inquiries and direct contact' },
      ...(publishedKeys.has('terms')
        ? [{ key: 'terms', title: 'Terms of Service', href: '/terms', summary: 'Atelier terms, usage and licensing rights' }]
        : []),
      ...(publishedKeys.has('privacy')
        ? [{ key: 'privacy', title: 'Privacy Policy', href: '/privacy', summary: 'Data protection and privacy practices' }]
        : []),
    ];

    const qLower = q.toLowerCase();
    for (const page of standardPages) {
      if (
        page.title.toLowerCase().includes(qLower) ||
        page.summary.toLowerCase().includes(qLower) ||
        page.key.includes(qLower)
      ) {
        results.push({
          id: `page-${escapeHtml(page.key)}`,
          title: escapeHtml(page.title),
          type: 'page',
          href: page.href,
          summary: page.summary ? escapeHtml(page.summary) : null,
        });
      }
    }
  } catch (err) {
    console.error('Search API error:', err);
  }

  // 6. Return strictly escaped outputs
  return NextResponse.json({ results });
}
