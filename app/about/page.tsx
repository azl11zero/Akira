import React from 'react';
import { notFound } from 'next/navigation';
import { Metadata } from 'next';
import { unstable_cache } from 'next/cache';
import { prisma } from '@/lib/prisma';
import { getHeroProps } from '@/lib/hero';
import { HeroStage } from '@/components/landing/HeroStage';
import { PageBlock, TextBlock } from '@/types';

export const revalidate = 3600;

const getAboutContent = unstable_cache(
  async () => {
    try {
      return await prisma.contentBlock.findUnique({
        where: { key: 'about' },
      });
    } catch {
      return null;
    }
  },
  ['about-content-block'],
  { revalidate: 3600, tags: ['about-content', 'about'] }
);

export async function generateMetadata(): Promise<Metadata> {
  const block = await getAboutContent();
  if (block && !block.published) {
    return { title: 'Not Found' };
  }
  return {
    title: block?.seoTitle || block?.title || 'About • Akira Cozer',
    description: block?.seoDescription || 'About Akira, a self-taught cosplayer based in Bangladesh.',
    alternates: {
      canonical: 'https://akiracozer.com/about',
    },
  };
}

export default async function AboutPage() {
  const [heroProps, block] = await Promise.all([
    getHeroProps(),
    getAboutContent(),
  ]);

  // Unpublished returns 404
  if (block && !block.published) {
    notFound();
  }

  let blocks: PageBlock[] = [];
  if (block && block.published && block.body) {
    try {
      blocks = JSON.parse(block.body);
    } catch {
      blocks = [];
    }
  }

  const paragraphs = blocks.filter((b): b is TextBlock => b.type === 'text' && Boolean(b.content));

  return (
    <main id="main-content">
      <HeroStage {...heroProps} titleAs="p" />
      <section className="about-section">
        <div className="about-grid">
          <div className="about-heading-col">
            <h1 className="about-title">About</h1>
          </div>
          <div className="about-body-col">
            {paragraphs.length === 0 ? (
              <p className="about-empty">Nothing here yet.</p>
            ) : (
              paragraphs.map((p, idx) => (
                <p key={p.id || idx} className="about-paragraph">
                  {p.content}
                </p>
              ))
            )}
          </div>
        </div>
      </section>
    </main>
  );
}
