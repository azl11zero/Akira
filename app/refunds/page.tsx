import React from 'react';
import { prisma } from '@/lib/prisma';

export default async function RefundsPage() {
  let block = null;
  try {
    block = await prisma.contentBlock.findUnique({
      where: { key: 'refunds' },
    });
  } catch {}

  if (!block || !block.published || !block.body) {
    return (
      <main className="py-16 lg:py-24 bg-paper min-h-[60vh]">
        <div className="max-w-[900px] mx-auto px-6 lg:px-12">
          <h1 className="font-display text-4xl text-ink mb-6">Refunds Policy</h1>
          <div className="p-8 border-2 border-dashed border-border-subtle text-center text-ink-secondary text-base">
            No published refunds policy found. Content is editable in the admin panel.
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="py-16 lg:py-24 bg-paper min-h-[60vh]">
      <div className="max-w-[900px] mx-auto px-6 lg:px-12">
        <h1 className="font-display text-4xl text-ink mb-6">{block.title || 'Refunds Policy'}</h1>
        <div className="text-ink-secondary text-base leading-relaxed whitespace-pre-wrap">
          {block.body}
        </div>
      </div>
    </main>
  );
}
