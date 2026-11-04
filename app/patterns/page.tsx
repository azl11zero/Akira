import React from 'react';
import Link from 'next/link';
import { prisma } from '@/lib/prisma';

export default async function PatternsPage() {
  let products: any[] = [];
  try {
    products = await prisma.product.findMany({
      where: { published: true },
      orderBy: { createdAt: 'desc' },
    });
  } catch {
    products = [];
  }

  return (
    <main className="py-16 lg:py-24 bg-paper min-h-[60vh]">
      <div className="max-w-[1400px] mx-auto px-6 lg:px-12">
        
        <div className="max-w-2xl mb-12">
          <h1 className="font-display font-extrabold text-4xl lg:text-5xl text-ink tracking-tight mb-4">
            Pattern Specimen Catalog
          </h1>
          <p className="text-ink-secondary text-lg">
            Vector PDFs, 3D printable STLs, and CNC laser schematics drafted to verified 1:1 true scale tolerances.
          </p>
        </div>

        {products.length === 0 ? (
          <div className="bg-paper-soft p-12 border-2 border-border-subtle text-center max-w-xl mx-auto my-12">
            <h2 className="font-display font-bold text-2xl mb-3">No Blueprint Patterns Published Yet</h2>
            <p className="text-ink-secondary text-base mb-6">
              New master armor blueprints and template releases will appear here once published in the admin catalog.
            </p>
            <Link
              href="/contact"
              className="inline-flex items-center justify-center px-6 py-3 bg-ink text-white font-bold text-sm tracking-wider uppercase hover:bg-brand-red transition-colors"
            >
              Request Custom Blueprint
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {products.map((p) => (
              <article key={p.id} className="border-2 border-border-subtle bg-paper p-6 flex flex-col justify-between">
                <div>
                  <h3 className="font-display font-bold text-xl mb-2">{p.title}</h3>
                  <p className="text-ink-secondary text-sm mb-4">{p.summary}</p>
                </div>
                <div className="flex items-center justify-between pt-4 border-t-2 border-border-subtle">
                  <span className="font-display font-extrabold text-xl">${(p.priceInCents / 100).toFixed(2)}</span>
                  <Link href={`/patterns/${p.slug}`} className="px-4 py-2 bg-ink text-white font-bold text-xs uppercase hover:bg-brand-red transition-colors">
                    View Blueprint
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}

      </div>
    </main>
  );
}
