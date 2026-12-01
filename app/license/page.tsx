import React from 'react';
import { notFound } from 'next/navigation';
import { Metadata } from 'next';
import { prisma } from '@/lib/prisma';
import { getSiteSettings } from '@/lib/settings';
import BlockRenderer from '@/components/BlockRenderer';
import { PageBlock } from '@/types';

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  if (!settings.shopEnabled) return { title: 'Not Found' };
  const block = await prisma.contentBlock.findUnique({ where: { key: 'license' } }).catch(() => null);
  if (!block || !block.published) return { title: 'Not Found' };
  return {
    title: block.seoTitle || block.title || 'Pattern License',
    description: block.seoDescription || 'Pattern License terms for Akira Cozer digital blueprints.',
  };
}

export default async function LicensePage() {
  const settings = await getSiteSettings();

  // Hidden while shopEnabled is false
  if (!settings.shopEnabled) {
    notFound();
  }

  let block = null;
  try {
    block = await prisma.contentBlock.findUnique({
      where: { key: 'license' },
    });
  } catch {}

  // Unpublished or empty block returns 404
  if (!block || !block.published || !block.body) {
    notFound();
  }

  let blocks: PageBlock[] = [];
  try {
    blocks = JSON.parse(block.body);
  } catch {
    blocks = [];
  }

  if (blocks.length === 0) {
    notFound();
  }

  return (
    <main className="py-16 lg:py-24 bg-paper min-h-[70vh]">
      <div className="max-w-[1000px] mx-auto px-6 lg:px-12">
        <h1 className="font-display text-4xl lg:text-5xl text-ink tracking-tight mb-8">
          {block.title || 'Pattern License'}
        </h1>
        <BlockRenderer blocks={blocks} />
      </div>
    </main>
  );
}
