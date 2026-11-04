import React from 'react';
import { prisma } from '@/lib/prisma';

export default async function TutorialsPage() {
  let books: any[] = [];
  try {
    books = await prisma.buildBook.findMany({
      where: { published: true },
      orderBy: { createdAt: 'desc' },
    });
  } catch {
    books = [];
  }

  return (
    <main className="py-16 lg:py-24 bg-paper min-h-[60vh]">
      <div className="max-w-[1400px] mx-auto px-6 lg:px-12">
        
        <div className="max-w-2xl mb-12">
          <h1 className="font-display font-extrabold text-4xl lg:text-5xl text-ink tracking-tight mb-4">
            Artisan Build Books
          </h1>
          <p className="text-ink-secondary text-lg">
            Step-by-step masterclasses breaking down foam beveling, compound heat-forming curves, and realistic weathering.
          </p>
        </div>

        {books.length === 0 ? (
          <div className="bg-paper-soft p-12 border-2 border-border-subtle text-center max-w-xl mx-auto my-12">
            <h2 className="font-display font-bold text-2xl mb-3">No Build Books Published Yet</h2>
            <p className="text-ink-secondary text-base">
              Fabrication guides and video workshops will appear here once published from the admin panel.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {books.map((b) => (
              <article key={b.id} className="border-2 border-border-subtle bg-paper p-6">
                <span className="text-xs font-bold text-brand-red uppercase">{b.difficulty} &bull; {b.estimatedHours}h</span>
                <h3 className="font-display font-bold text-xl my-2">{b.title}</h3>
                <p className="text-ink-secondary text-sm">{b.summary}</p>
              </article>
            ))}
          </div>
        )}

      </div>
    </main>
  );
}
