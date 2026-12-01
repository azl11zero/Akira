import React from 'react';
import Link from 'next/link';
import { Metadata } from 'next';
import { prisma } from '@/lib/prisma';
import { PortfolioItem } from '@/types';
import PageHeader from '@/components/PageHeader';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Craftsmanship Portfolio | Akira Cozer',
  description: 'Competitive stage builds, museum replicas, and custom armaments engineered for mobility, durability, and striking visual accuracy.',
  alternates: {
    canonical: 'https://akiracozer.com/portfolio',
  },
};

export default async function PortfolioPage({
  searchParams,
}: {
  searchParams: Promise<{ series?: string; year?: string; tag?: string }>;
}) {
  const params = await searchParams;
  const selectedSeries = params.series;
  const selectedYear = params.year ? parseInt(params.year, 10) : undefined;
  const selectedTag = params.tag;

  let allItems: PortfolioItem[] = [];
  try {
    allItems = (await prisma.portfolioItem.findMany({
      where: {
        OR: [{ status: 'PUBLISHED' }, { published: true }],
      },
      include: {
        images: {
          orderBy: { sortOrder: 'asc' },
        },
      },
      orderBy: { createdAt: 'desc' },
    })) as unknown as PortfolioItem[];
  } catch {
    allItems = [];
  }

  // Derive filter options
  const seriesOptions = Array.from(new Set(allItems.map((i) => i.series).filter(Boolean))) as string[];
  const yearOptions = Array.from(new Set(allItems.map((i) => i.year).filter(Boolean))) as number[];
  const allTags = Array.from(
    new Set(
      allItems
        .flatMap((i) => (i.tags ? i.tags.split(',').map((t) => t.trim()) : []))
        .filter(Boolean)
    )
  );

  // Apply filters
  const filtered = allItems.filter((item) => {
    if (selectedSeries && item.series !== selectedSeries) return false;
    if (selectedYear && item.year !== selectedYear) return false;
    if (selectedTag && (!item.tags || !item.tags.toLowerCase().includes(selectedTag.toLowerCase()))) {
      return false;
    }
    return true;
  });

  return (
    <main id="main-content" className="py-16 lg:py-24 bg-paper min-h-[70vh]">
      <div className="max-w-[1400px] mx-auto px-6 lg:px-12">
        <PageHeader
          eyebrow="Archival Masterworks"
          title="Craftsmanship Portfolio"
          titleColor="red"
          description="Competitive stage builds, museum replicas, and custom armaments engineered for mobility, durability, and striking visual accuracy."
        />

        {/* Primary Type Filter Chips */}
        <div className="flex items-center gap-2 mb-8 pb-4 border-b border-border-subtle" role="navigation" aria-label="Portfolio category filter">
          <Link
            href="/portfolio"
            className="px-4 py-1.5 text-xs font-bold uppercase tracking-wider border border-ink bg-ink text-paper"
            aria-current="page"
          >
            All
          </Link>
          <Link
            href="/portfolio/cosplays"
            className="px-4 py-1.5 text-xs font-bold uppercase tracking-wider border border-border-strong text-ink hover:border-brand-red transition-colors"
          >
            Cosplays
          </Link>
          <Link
            href="/portfolio/commissions"
            className="px-4 py-1.5 text-xs font-bold uppercase tracking-wider border border-border-strong text-ink hover:border-brand-red transition-colors"
          >
            Commissions
          </Link>
        </div>

        {/* Filter bar if items exist */}
        {allItems.length > 0 && (
          <div className="flex flex-wrap items-center gap-3 pb-8 mb-10 border-b border-border-subtle text-xs">
            <span className="font-bold text-ink uppercase tracking-wider">Filters:</span>

            {/* Clear filters link */}
            {(selectedSeries || selectedYear || selectedTag) && (
              <Link
                href="/portfolio"
                className="px-3 py-1 bg-brand-red text-white uppercase tracking-wider font-bold"
              >
                Clear Filters ✕
              </Link>
            )}

            {/* Series Filter */}
            {seriesOptions.length > 0 && (
              <div className="flex items-center gap-1">
                {seriesOptions.map((s) => (
                  <Link
                    key={s}
                    href={`/portfolio?series=${encodeURIComponent(s)}${selectedYear ? `&year=${selectedYear}` : ''}${selectedTag ? `&tag=${encodeURIComponent(selectedTag)}` : ''}`}
                    className={`px-3 py-1 border transition-colors ${
                      selectedSeries === s
                        ? 'bg-ink text-paper border-ink'
                        : 'border-border-strong text-ink hover:border-brand-red'
                    }`}
                  >
                    {s}
                  </Link>
                ))}
              </div>
            )}

            {/* Year Filter */}
            {yearOptions.length > 0 && (
              <div className="flex items-center gap-1">
                {yearOptions.map((y) => (
                  <Link
                    key={y}
                    href={`/portfolio?year=${y}${selectedSeries ? `&series=${encodeURIComponent(selectedSeries)}` : ''}${selectedTag ? `&tag=${encodeURIComponent(selectedTag)}` : ''}`}
                    className={`px-3 py-1 border transition-colors ${
                      selectedYear === y
                        ? 'bg-ink text-paper border-ink'
                        : 'border-border-strong text-ink hover:border-brand-red'
                    }`}
                  >
                    {y}
                  </Link>
                ))}
              </div>
            )}

            {/* Tag Filter */}
            {allTags.length > 0 && (
              <div className="flex items-center gap-1">
                {allTags.slice(0, 5).map((t) => (
                  <Link
                    key={t}
                    href={`/portfolio?tag=${encodeURIComponent(t)}${selectedSeries ? `&series=${encodeURIComponent(selectedSeries)}` : ''}${selectedYear ? `&year=${selectedYear}` : ''}`}
                    className={`px-3 py-1 border text-[11px] transition-colors ${
                      selectedTag === t
                        ? 'bg-ink text-paper border-ink'
                        : 'border-border-strong text-ink-secondary hover:border-brand-red'
                    }`}
                  >
                    #{t}
                  </Link>
                ))}
              </div>
            )}
          </div>
        )}

        {filtered.length === 0 ? (
          <p className="text-ink-secondary text-base py-12 text-center" role="status">
            {allItems.length === 0
              ? 'No portfolio items published yet.'
              : 'No matching portfolio builds found for the selected filters.'}
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filtered.map((item) => {
              const coverUrl = item.cover || item.coverImage;
              return (
                <article
                  key={item.id}
                  className="border-2 border-border-strong bg-paper flex flex-col justify-between group hover:border-brand-red transition-colors"
                >
                  {coverUrl && (
                    <div className="relative aspect-[16/10] overflow-hidden bg-black/5">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={coverUrl}
                        alt={item.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        loading="lazy"
                      />
                    </div>
                  )}

                  <div className="p-6 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between text-xs text-ink-tertiary mb-2">
                        <span>{item.series || 'Mastercraft'}</span>
                        {item.year && <span>{item.year}</span>}
                      </div>

                      {(item.awards || item.award) && (
                        <div className="mb-2">
                          <span className="text-[11px] font-bold text-brand-red uppercase tracking-wider">
                            ★ {item.awards || item.award}
                          </span>
                        </div>
                      )}

                      <h2 className="font-display text-2xl text-ink mb-2 group-hover:text-brand-red transition-colors">
                        <Link href={`/portfolio/${item.slug}`}>{item.title}</Link>
                      </h2>

                      {item.summary && (
                        <p className="text-ink-secondary text-sm line-clamp-3 mb-4">{item.summary}</p>
                      )}
                    </div>

                    <div className="pt-4 border-t border-border-subtle flex items-center justify-between">
                      <Link
                        href={`/portfolio/${item.slug}`}
                        className="text-xs font-bold uppercase tracking-wider text-ink hover:text-brand-red flex items-center gap-1"
                      >
                        Explore Project <span>&rarr;</span>
                      </Link>
                      {item.character && (
                        <span className="text-xs text-ink-tertiary italic">{item.character}</span>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
}
