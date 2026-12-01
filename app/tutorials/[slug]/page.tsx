import React from 'react';
import { notFound } from 'next/navigation';
import { Metadata } from 'next';
import Link from 'next/link';
import { prisma } from '@/lib/prisma';
import { getSiteSettings } from '@/lib/settings';
import { sanitizeRichText } from '@/lib/sanitize';
import { getMockBuildBook } from '@/app/actions/admin';
import { BuildBook, BuildBookMaterial, BuildBookStep } from '@/types';
import PageHeader from '@/components/PageHeader';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  let book = (await prisma.buildBook.findUnique({
    where: { slug },
  }).catch(() => null)) as unknown as BuildBook | null;

  if (!book) {
    book = await getMockBuildBook(slug);
  }

  if (!book || (book.status !== 'PUBLISHED' && !book.published)) {
    return { title: 'Not Found' };
  }

  const title = book.seoTitle || `${book.title} | Akira Cozer Build Book`;
  const description = book.seoDescription || book.summary;
  const coverUrl = book.cover || book.coverImage;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      images: coverUrl ? [{ url: coverUrl, alt: book.title }] : [],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: coverUrl ? [coverUrl] : [],
    },
  };
}

export default async function TutorialDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const settings = await getSiteSettings();

  let book: BuildBook | null = null;
  try {
    book = (await prisma.buildBook.findUnique({
      where: { slug },
    })) as unknown as BuildBook | null;
  } catch {
    book = null;
  }

  if (!book) {
    book = await getMockBuildBook(slug);
  }

  // Draft or missing item returns 404 publicly
  if (!book || (book.status !== 'PUBLISHED' && !book.published)) {
    notFound();
  }

  const coverUrl = book.cover || book.coverImage;

  let materials: BuildBookMaterial[] = [];
  try {
    materials = book.materials ? JSON.parse(book.materials) : [];
  } catch {
    materials = [];
  }

  let steps: BuildBookStep[] = [];
  try {
    steps = book.steps ? JSON.parse(book.steps) : [];
  } catch {
    steps = [];
  }

  // Article JSON-LD
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: book.title,
    description: book.summary,
    image: coverUrl || undefined,
    author: {
      '@type': 'Person',
      name: 'Akira Cozer',
      url: 'https://akiracozer.com',
    },
    publisher: {
      '@type': 'Organization',
      name: 'Akira Cozer',
      url: 'https://akiracozer.com',
    },
  };

  const relatedPatternSlug = book.relatedProductId || book.linkedProductSlug;

  return (
    <main id="main-content" className="py-16 lg:py-24 bg-paper min-h-[75vh]">
      {/* JSON-LD Structured Data */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <div className="max-w-[1100px] mx-auto px-6 lg:px-12">
        {/* Back Link */}
        <div className="mb-8">
          <Link
            href="/tutorials"
            className="text-xs uppercase font-bold tracking-widest text-ink-secondary hover:text-brand-red transition-colors flex items-center gap-2"
          >
            <span>&larr;</span> Back to Build Books
          </Link>
        </div>

        {/* Header Block */}
        <header className="mb-10 pb-8 border-b-2 border-border-strong">
          <PageHeader
            eyebrow={`Difficulty: ${book.difficulty} • ${book.estimatedHours} Hours`}
            title={book.title}
            description={book.summary || undefined}
          >
            {settings.shopEnabled && relatedPatternSlug && (
              <div className="pt-2 flex items-center gap-4">
                <span className="text-xs uppercase font-bold text-ink">Related Blueprint:</span>
                <Link
                  href={`/patterns/${relatedPatternSlug}`}
                  className="px-4 py-2 bg-ink text-paper text-xs uppercase tracking-wider font-bold hover:bg-[#8f0a0a] transition-colors"
                >
                  View Companion Pattern Blueprint &rarr;
                </Link>
              </div>
            )}
          </PageHeader>
        </header>

        {/* Cover visual */}
        {coverUrl && (
          <div className="my-10 border-2 border-border-strong overflow-hidden bg-black/5">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={coverUrl}
              alt={book.title}
              className="w-full max-h-[600px] object-cover"
            />
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-12 my-12">
          {/* Sidebar: Table of Contents */}
          <aside className="lg:col-span-1 space-y-8">
            {steps.length > 0 && (
              <div className="border-2 border-border-strong p-6 bg-paper sticky top-24">
                <h2 className="font-display text-xl text-ink mb-4 pb-2 border-b border-border-subtle">
                  Contents
                </h2>
                <nav aria-label="Table of Contents">
                  <ol className="space-y-2 text-xs">
                    {steps.map((s, idx) => (
                      <li key={s.id || idx}>
                        <a
                          href={`#step-${idx + 1}`}
                          className="text-ink-secondary hover:text-brand-red transition-colors block py-0.5 line-clamp-1"
                        >
                          <span className="font-bold text-ink mr-1">#{idx + 1}</span> {s.title}
                        </a>
                      </li>
                    ))}
                  </ol>
                </nav>
              </div>
            )}
          </aside>

          {/* Main Content: Materials Checklist + Steps */}
          <div className="lg:col-span-3 space-y-12">
            {/* Materials & Tools Checklist */}
            {materials.length > 0 && (
              <section className="border-2 border-border-strong p-6 lg:p-8 bg-paper-soft" aria-labelledby="materials-heading">
                <span className="text-xs uppercase font-bold tracking-widest text-brand-red block mb-1">
                  Preparation Checklist
                </span>
                <h2 id="materials-heading" className="font-display text-3xl text-ink mb-6">
                  Required Materials &amp; Consumables
                </h2>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="border-b-2 border-border-strong text-xs font-bold uppercase tracking-wider text-ink">
                      <tr>
                        <th className="py-2 px-3">Item / Material</th>
                        <th className="py-2 px-3">Quantity</th>
                        <th className="py-2 px-3">Specifications / Notes</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border-subtle">
                      {materials.map((mat, idx) => (
                        <tr key={idx} className="hover:bg-white/40">
                          <td className="py-3 px-3 font-semibold text-ink">{mat.name}</td>
                          <td className="py-3 px-3 text-ink-secondary">{mat.quantity}</td>
                          <td className="py-3 px-3 text-ink-tertiary text-xs">{mat.note || '—'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            )}

            {/* Steps Breakdown */}
            <div className="space-y-12">
              {steps.map((step, idx) => {
                const safeStepHtml = sanitizeRichText(step.content);
                return (
                  <article
                    key={step.id || idx}
                    id={`step-${idx + 1}`}
                    className="border-2 border-border-strong p-6 lg:p-8 bg-paper scroll-mt-24 space-y-6"
                  >
                    <div className="flex items-center gap-3 border-b border-border-subtle pb-4">
                      <span className="w-8 h-8 rounded-full bg-brand-red text-white flex items-center justify-center font-bold text-xs">
                        {idx + 1}
                      </span>
                      <h3 className="font-display text-2xl lg:text-3xl text-ink">
                        {step.title}
                      </h3>
                    </div>

                    {step.imageUrl && (
                      <div className="border border-border-subtle overflow-hidden">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={step.imageUrl}
                          alt={step.title}
                          className="w-full max-h-[450px] object-cover"
                          loading="lazy"
                        />
                      </div>
                    )}

                    <div
                      className="font-body text-[17px] lg:text-[18px] leading-relaxed text-ink/90 prose prose-neutral max-w-[70ch] space-y-4"
                      dangerouslySetInnerHTML={{ __html: safeStepHtml }}
                    />
                  </article>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
