import React from 'react';
import { Metadata } from 'next';
import { getPageItems } from '@/lib/page-items';
import { PageShell } from '@/components/pages/PageShell';
import { ItemFlow } from '@/components/pages/ItemFlow';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'New Cosplays | Akira Cozer',
  description: 'Stage competition armor sets, screen-accurate cosplays, and master fabrication archives.',
  alternates: {
    canonical: 'https://akiracozer.com/portfolio/cosplays',
  },
};

export default async function CosplaysPortfolioPage() {
  const items = await getPageItems('cosplays');

  return (
    <PageShell title="New Cosplays">
      <ItemFlow items={items} variant="masonry" />
    </PageShell>
  );
}
