import React from 'react';
import { Metadata } from 'next';
import { getPageItems } from '@/lib/page-items';
import { PageShell } from '@/components/pages/PageShell';
import { ItemFlow } from '@/components/pages/ItemFlow';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Tutorials | Akira Cozer',
  description: 'Fabrication tutorials, armory blueprints, and technical masterclasses.',
  alternates: {
    canonical: 'https://akiracozer.com/tutorials',
  },
};

export default async function TutorialsPage() {
  const items = await getPageItems('tutorials');

  return (
    <PageShell title="Tutorials">
      <ItemFlow items={items} variant="stack" />
    </PageShell>
  );
}
