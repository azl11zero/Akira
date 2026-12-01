import React from 'react';
import { Metadata } from 'next';
import { unstable_cache } from 'next/cache';
import { prisma } from '@/lib/prisma';
import { PageShell } from '@/components/pages/PageShell';

export const revalidate = 3600;

export const metadata: Metadata = {
  title: 'FAQ • Akira Cozer',
  description: 'Frequently asked questions about cosplays, patterns, tutorials, and custom commissions.',
  alternates: {
    canonical: 'https://akiracozer.com/faq',
  },
};

const getVisibleFaqs = unstable_cache(
  async () => {
    try {
      return await prisma.faqItem.findMany({
        where: { visible: true },
        orderBy: { sortOrder: 'asc' },
      });
    } catch {
      return [];
    }
  },
  ['public-faq-items'],
  { revalidate: 3600, tags: ['faq-items'] }
);

export default async function FaqPage() {
  const faqs = await getVisibleFaqs();

  return (
    <PageShell title="FAQ">
      <div className="max-w-[70ch]">
        {faqs.length === 0 ? (
          <p className="text-[16px] text-[#5b5b5b] m-0" role="status">
            Nothing here yet.
          </p>
        ) : (
          <dl className="divide-y divide-[#e4dedc] border-t border-b border-[#e4dedc] m-0">
            {faqs.map((faq) => (
              <div key={faq.id} className="py-6">
                <dt
                  className="text-[20px] text-[#0b0b0b] mb-2"
                  style={{
                    fontFamily: "var(--font-display, 'DM Serif Display'), Georgia, serif",
                    fontWeight: 400,
                  }}
                >
                  {faq.question}
                </dt>
                <dd className="m-0 text-[16px] leading-relaxed text-[#444444] whitespace-pre-line">
                  {faq.answer}
                </dd>
              </div>
            ))}
          </dl>
        )}
      </div>
    </PageShell>
  );
}
