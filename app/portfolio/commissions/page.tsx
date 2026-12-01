import React from 'react';
import Link from 'next/link';
import { Metadata } from 'next';
import { prisma } from '@/lib/prisma';
import { PortfolioItem } from '@/types';
import PageHeader from '@/components/PageHeader';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Commissions Portfolio | Akira Cozer',
  description: 'Custom client commissions, bespoke stage armor, prop armory fabrication, and display pieces.',
  alternates: {
    canonical: 'https://akiracozer.com/portfolio/commissions',
  },
};

export default async function CommissionsPortfolioPage() {
  let items: PortfolioItem[] = [];
  try {
    items = (await prisma.portfolioItem.findMany({
      where: {
        type: 'COMMISSION',
        OR: [{ status: 'PUBLISHED' }, { published: true }],
      },
      include: {
        images: { orderBy: { sortOrder: 'asc' } },
      },
      orderBy: { createdAt: 'desc' },
    })) as unknown as PortfolioItem[];
  } catch {
    items = [];
  }

  return (
    <main id="main-content" className="py-16 lg:py-24 bg-paper min-h-[70vh]">
      <div className="max-w-[1400px] mx-auto px-6 lg:px-12">
        <PageHeader
          eyebrow="Bespoke Fabrications"
          title="Commissions"
          titleColor="red"
          description="Custom client commissions, bespoke stage armor, prop armory fabrication, and display pieces."
        />

        {/* Filter Chips */}
        <div className="flex items-center gap-2 mb-10 pb-4 border-b border-border-subtle" role="navigation" aria-label="Portfolio category filter">
          <Link
            href="/portfolio"
            className="px-4 py-1.5 text-xs font-bold uppercase tracking-wider border border-border-strong text-ink hover:border-brand-red transition-colors"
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
            className="px-4 py-1.5 text-xs font-bold uppercase tracking-wider border border-ink bg-ink text-paper"
            aria-current="page"
          >
            Commissions
          </Link>
        </div>

        {items.length === 0 ? (
          <p className="text-ink-secondary text-base py-12 text-center" role="status">
            No commission portfolio items published yet.
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {items.map((item) => {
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
                      <div className="flex items-center justify-between text-xs text-ink-secondary mb-2">
                        <span>{item.series || 'Commission Project'}</span>
                        {item.year && <span>{item.year}</span>}
                      </div>
                      <h2 className="font-display text-2xl text-ink mb-3 group-hover:text-brand-red transition-colors">
                        <Link href={`/portfolio/${item.slug}`}>{item.title}</Link>
                      </h2>
                      {item.summary && (
                        <p className="text-ink-secondary text-sm leading-relaxed mb-4 line-clamp-3">
                          {item.summary}
                        </p>
                      )}
                    </div>
                    <Link
                      href={`/portfolio/${item.slug}`}
                      className="text-xs uppercase font-bold tracking-widest text-brand-red inline-flex items-center gap-1 hover:underline pt-4 border-t border-border-subtle"
                    >
                      View Commission &rarr;
                    </Link>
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
