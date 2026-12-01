import React from 'react';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { PageShell } from '@/components/pages/PageShell';
import { ItemFlow } from '@/components/pages/ItemFlow';
import { FIXTURE_TUTORIALS, FIXTURE_COSPLAYS, FIXTURE_FEATURED } from '../fixtures';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Dev Preview | Akira Cozer',
  robots: { index: false, follow: false },
};

export default async function DevPagesPreview({
  searchParams,
}: {
  searchParams: Promise<{ page?: string; mockProd?: string }>;
}) {
  const params = await searchParams;
  // Reject in production builds unless running Playwright tests
  const isProd = process.env.NODE_ENV === 'production' || process.env.VERCEL_ENV === 'production';
  if ((isProd && !process.env.PLAYWRIGHT) || params.mockProd === '1') {
    notFound();
  }

  const page = params.page || 'tutorials';

  if (page === 'cosplays') {
    return (
      <PageShell title="New Cosplays">
        <ItemFlow items={FIXTURE_COSPLAYS} variant="masonry" />
      </PageShell>
    );
  }

  if (page === 'featured') {
    return (
      <PageShell
        title="Featured"
        intro="Made something using one of my patterns? Email me your photos to be featured here!"
        actions={
          <a
            href="mailto:akiracozer.connect@gmail.com"
            className="inline-flex items-center justify-center px-6 py-3 bg-[#8f0a0a] text-white text-[13px] font-bold uppercase tracking-wider transition-opacity duration-150 hover:opacity-85 motion-reduce:transition-none"
          >
            Email your photos
          </a>
        }
      >
        <ItemFlow items={FIXTURE_FEATURED} variant="grid" />
      </PageShell>
    );
  }

  // Default: tutorials
  return (
    <PageShell title="Tutorials">
      <ItemFlow items={FIXTURE_TUTORIALS} variant="stack" />
    </PageShell>
  );
}
