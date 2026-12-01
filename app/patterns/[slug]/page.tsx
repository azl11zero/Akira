import React from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { getSiteSettings } from '@/lib/settings';

export default async function PatternDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const settings = await getSiteSettings();

  // Shop Pause Guard: render only coming soon (no products, no prices)
  if (!settings.shopEnabled) {
    return (
      <main className="py-20 lg:py-32 bg-paper min-h-[60vh] flex items-center justify-center">
        <div className="max-w-xl mx-auto px-6 text-center" data-ui>
          <span className="font-body text-xs font-bold uppercase tracking-widest text-brand-red mb-3 inline-block">
            Atelier Shop Notice
          </span>
          <h1 className="font-display text-4xl lg:text-5xl text-ink tracking-tight mb-4">
            Patterns Coming Soon
          </h1>
          <p className="text-ink-secondary text-lg leading-relaxed mb-8">
            {settings.shopComingSoonText}
          </p>
          <Link
            href="/patterns"
            className="inline-flex items-center justify-center px-8 py-4 bg-ink text-white font-body font-bold text-sm tracking-wider uppercase hover:bg-brand-red transition-colors"
          >
            Return to Patterns
          </Link>
        </div>
      </main>
    );
  }

  const { slug } = await params;
  const product = await prisma.product.findUnique({
    where: { slug, published: true },
  });

  if (!product) {
    notFound();
  }

  return (
    <main className="py-16 lg:py-24 bg-paper min-h-[60vh]">
      <div className="max-w-[1000px] mx-auto px-6">
        <h1 className="font-display text-4xl text-ink mb-4">{product.title}</h1>
        <p className="text-lg text-ink-secondary mb-6">{product.summary}</p>
        <span className="font-display text-2xl">${(product.priceInCents / 100).toFixed(2)}</span>
      </div>
    </main>
  );
}
