import React from 'react';
import { Metadata } from 'next';
import { getSiteSettings } from '@/lib/settings';
import { getPageItems } from '@/lib/page-items';
import { PageShell } from '@/components/pages/PageShell';
import { ItemFlow } from '@/components/pages/ItemFlow';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Featured • Akira Cozer',
  description: 'Community builds and creations made using Akira Cozer patterns and blueprints.',
  alternates: {
    canonical: 'https://akiracozer.com/featured',
  },
};

export default async function FeaturedPage() {
  const settings = await getSiteSettings();
  const items = await getPageItems('featured');

  return (
    <PageShell
      title="Featured"
      intro={settings.featuredIntro}
      actions={
        <a
          href={`mailto:${settings.contactEmail}`}
          className="inline-flex items-center justify-center px-6 py-3 bg-[#8f0a0a] text-white text-[13px] font-bold uppercase tracking-wider transition-opacity duration-150 hover:opacity-85 motion-reduce:transition-none"
        >
          Email your photos
        </a>
      }
    >
      <ItemFlow items={items} variant="grid" />
    </PageShell>
  );
}
