import React from 'react';
import { prisma } from '@/lib/prisma';

export default async function AboutPage() {
  let block = null;
  try {
    block = await prisma.contentBlock.findUnique({
      where: { key: 'about' },
    });
  } catch {}

  if (!block || !block.published || !block.body) {
    return (
      <main className="py-16 lg:py-24 bg-paper min-h-[60vh]">
        <div className="max-w-[1000px] mx-auto px-6 lg:px-12">
          <h1 className="font-display text-4xl lg:text-5xl text-ink tracking-tight mb-8">
            About Akira Cozer
          </h1>
          <div className="p-8 border-2 border-dashed border-border-subtle text-center text-ink-secondary text-base">
            No published content block found. Content is editable in the admin panel.
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="py-16 lg:py-24 bg-paper min-h-[60vh]">
      <div className="max-w-[1000px] mx-auto px-6 lg:px-12">
        <h1 className="font-display text-4xl lg:text-5xl text-ink tracking-tight mb-8">
          {block.title || 'About Akira Cozer'}
        </h1>
        <div className="prose prose-lg text-ink-secondary space-y-6 whitespace-pre-wrap">
          {block.body}
        </div>
      </div>
    </main>
  );
}
