import React from 'react';
import { notFound } from 'next/navigation';
import { Metadata } from 'next';
import { prisma } from '@/lib/prisma';
import BlockRenderer from '@/components/BlockRenderer';
import { PageShell } from '@/components/pages/PageShell';
import { PageBlock } from '@/types';

export const revalidate = 3600;

export async function generateMetadata(): Promise<Metadata> {
  const block = await prisma.contentBlock.findUnique({ where: { key: 'privacy' } }).catch(() => null);
  if (!block || !block.published) return { title: 'Not Found' };
  return {
    title: block.seoTitle || block.title || 'Privacy Policy • Akira Cozer',
    description: block.seoDescription || 'Privacy policy for Akira Cozer users and customers.',
    alternates: {
      canonical: 'https://akiracozer.com/privacy',
    },
  };
}

export default async function PrivacyPage() {
  let block = null;
  try {
    block = await prisma.contentBlock.findUnique({
      where: { key: 'privacy' },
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
    <PageShell title={block.title || 'Privacy Policy'}>
      <div className="max-w-[70ch] text-[16px] leading-relaxed text-[#5b5b5b]">
        <BlockRenderer blocks={blocks} />
      </div>
    </PageShell>
  );
}
