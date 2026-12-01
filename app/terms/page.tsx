import React from 'react';
import { notFound } from 'next/navigation';
import { Metadata } from 'next';
import { prisma } from '@/lib/prisma';
import BlockRenderer from '@/components/BlockRenderer';
import { PageShell } from '@/components/pages/PageShell';
import { PageBlock } from '@/types';

export const revalidate = 3600;

export async function generateMetadata(): Promise<Metadata> {
  const block = await prisma.contentBlock.findUnique({ where: { key: 'terms' } }).catch(() => null);
  if (!block || !block.published) return { title: 'Not Found' };
  return {
    title: block.seoTitle || block.title || 'Terms of Service • Akira Cozer',
    description: block.seoDescription || 'Terms of Service for Akira Cozer blueprints and store.',
    alternates: {
      canonical: 'https://akiracozer.com/terms',
    },
  };
}

export default async function TermsPage() {
  let block = null;
  try {
    block = await prisma.contentBlock.findUnique({
      where: { key: 'terms' },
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
    <PageShell title={block.title || 'Terms of Service'}>
      <div className="max-w-[70ch] text-[16px] leading-relaxed text-[#5b5b5b]">
        <BlockRenderer blocks={blocks} />
      </div>
    </PageShell>
  );
}
