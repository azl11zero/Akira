import React from 'react';
import { prisma } from '@/lib/prisma';

export default async function PortfolioPage() {
  let items: any[] = [];
  try {
    items = await prisma.portfolioItem.findMany({
      where: { published: true },
      orderBy: { createdAt: 'desc' },
    });
  } catch {
    items = [];
  }

  return (
    <main className="py-16 lg:py-24 bg-paper min-h-[60vh]">
      <div className="max-w-[1400px] mx-auto px-6 lg:px-12">
        
        <div className="max-w-2xl mb-12">
          <h1 className="font-display font-extrabold text-4xl lg:text-5xl text-ink tracking-tight mb-4">
            Craftsmanship Portfolio
          </h1>
          <p className="text-ink-secondary text-lg">
            Competitive stage builds, museum replicas, and custom armaments engineered for mobility, durability, and striking visual accuracy.
          </p>
        </div>

        {items.length === 0 ? (
          <div className="bg-paper-soft p-12 border-2 border-border-subtle text-center max-w-xl mx-auto my-12">
            <h2 className="font-display font-bold text-2xl mb-3">Portfolio Archives Coming Soon</h2>
            <p className="text-ink-secondary text-base">
              Finished mastercraft armors and competition pieces will be showcased here once uploaded in the admin manager.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {items.map((item) => (
              <article key={item.id} className="border-2 border-border-subtle bg-paper p-6">
                {item.award && <span className="text-xs font-bold text-brand-red uppercase">{item.award}</span>}
                <h3 className="font-display font-bold text-xl my-2">{item.title}</h3>
                <p className="text-ink-secondary text-sm">{item.summary}</p>
              </article>
            ))}
          </div>
        )}

      </div>
    </main>
  );
}
