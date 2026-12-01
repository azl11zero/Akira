import React from 'react';
import { notFound } from 'next/navigation';
import { Metadata } from 'next';
import Link from 'next/link';
import { prisma } from '@/lib/prisma';
import { sanitizeRichText } from '@/lib/sanitize';
import { getMockPortfolioItem } from '@/app/actions/admin';
import { PortfolioItem } from '@/types';
import PageHeader from '@/components/PageHeader';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  let item = (await prisma.portfolioItem.findUnique({
    where: { slug },
  }).catch(() => null)) as unknown as PortfolioItem | null;

  if (!item) {
    item = await getMockPortfolioItem(slug);
  }

  if (!item || (item.status !== 'PUBLISHED' && !item.published)) {
    return { title: 'Not Found' };
  }

  const title = item.seoTitle || `${item.title} | Akira Cozer Portfolio`;
  const description = item.seoDescription || item.summary || `${item.title} craftsmanship archive.`;
  const coverUrl = item.cover || item.coverImage;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      images: coverUrl ? [{ url: coverUrl, alt: item.title }] : [],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: coverUrl ? [coverUrl] : [],
    },
  };
}

export default async function PortfolioDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  let item: PortfolioItem | null = null;
  try {
    item = (await prisma.portfolioItem.findUnique({
      where: { slug },
      include: {
        images: {
          orderBy: { sortOrder: 'asc' },
        },
      },
    })) as unknown as PortfolioItem | null;
  } catch {
    item = null;
  }

  if (!item) {
    item = await getMockPortfolioItem(slug);
  }

  // Draft or missing item returns 404 publicly
  if (!item || (item.status !== 'PUBLISHED' && !item.published)) {
    notFound();
  }

  const coverUrl = item.cover || item.coverImage;
  const safeBody = item.body ? sanitizeRichText(item.body) : null;
  const tagsList = item.tags ? item.tags.split(',').map((t) => t.trim()).filter(Boolean) : [];

  // CreativeWork JSON-LD
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'CreativeWork',
    headline: item.title,
    description: item.summary,
    image: coverUrl || undefined,
    author: {
      '@type': 'Person',
      name: 'Akira Cozer',
      url: 'https://akiracozer.com',
    },
    dateCreated: item.year ? `${item.year}-01-01` : undefined,
    keywords: tagsList.join(', '),
  };

  return (
    <main id="main-content" className="py-16 lg:py-24 bg-paper min-h-[75vh]">
      {/* JSON-LD Structured Data */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <div className="max-w-[1100px] mx-auto px-6 lg:px-12">
        {/* Back Link */}
        <div className="mb-8">
          <Link
            href="/portfolio"
            className="text-xs uppercase font-bold tracking-widest text-ink-secondary hover:text-brand-red transition-colors flex items-center gap-2"
          >
            <span>&larr;</span> Back to Portfolio
          </Link>
        </div>

        {/* Header Block */}
        <header className="mb-10 pb-8 border-b-2 border-border-strong">
          <PageHeader
            eyebrow={item.series ? `${item.series}${item.character ? ` • ${item.character}` : ''}` : 'Portfolio Build'}
            title={item.title}
            description={item.summary || undefined}
          >
            <div className="flex flex-wrap items-center gap-3 text-xs uppercase tracking-wider text-ink-secondary">
              {item.year && <span>Built {item.year}</span>}
              {(item.awards || item.award) && (
                <span className="inline-block bg-[#8f0a0a] text-white px-3 py-1 text-xs font-bold uppercase tracking-wider transform -skew-x-12">
                  <span className="inline-block transform skew-x-12">★ {item.awards || item.award}</span>
                </span>
              )}
            </div>
          </PageHeader>
        </header>

        {/* Hero Cover Image (Uploaded cover only) */}
        {coverUrl && (
          <div className="my-10 border-2 border-border-strong overflow-hidden bg-black/5">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={coverUrl}
              alt={item.title}
              className="w-full max-h-[700px] object-cover"
            />
          </div>
        )}

        {/* Body Content */}
        {safeBody && (
          <div
            className="prose prose-neutral max-w-[70ch] font-body text-[17px] lg:text-[18px] leading-relaxed text-ink/90 space-y-6 my-12"
            dangerouslySetInnerHTML={{ __html: safeBody }}
          />
        )}

        {/* Gallery Section */}
        {item.images && item.images.length > 0 && (
          <section className="my-16 pt-12 border-t-2 border-border-subtle" aria-labelledby="gallery-heading">
            <h2 id="gallery-heading" className="font-display text-3xl text-ink tracking-tight mb-8">
              Atelier Fabrication Gallery
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {item.images.map((img) => (
                <figure key={img.id} className="border-2 border-border-strong bg-paper p-3">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={img.media}
                    alt={img.caption || item?.title || 'Gallery image'}
                    className="w-full aspect-[4/3] object-cover"
                    loading="lazy"
                  />
                  {img.caption && (
                    <figcaption className="text-xs text-ink-secondary mt-3 italic text-center">
                      {img.caption}
                    </figcaption>
                  )}
                </figure>
              ))}
            </div>
          </section>
        )}

        {/* Tags */}
        {tagsList.length > 0 && (
          <div className="pt-8 border-t border-border-subtle flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold text-ink uppercase tracking-wider mr-2">Tags:</span>
            {tagsList.map((tag) => (
              <Link
                key={tag}
                href={`/portfolio?tag=${encodeURIComponent(tag)}`}
                className="px-3 py-1 border border-border-strong text-xs text-ink-secondary hover:border-brand-red hover:text-brand-red transition-colors"
              >
                #{tag}
              </Link>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
