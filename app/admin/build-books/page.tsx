import React from 'react';
import { requireRole } from '@/lib/session';
import { prisma } from '@/lib/prisma';
import AdminNav from '@/components/AdminNav';
import AdminBuildBooksManager from '@/components/AdminBuildBooksManager';
import { BuildBook } from '@/types';

export const dynamic = 'force-dynamic';

export default async function AdminBuildBooksPage() {
  await requireRole(['ADMIN', 'EDITOR']);

  let books: BuildBook[] = [];
  try {
    books = (await prisma.buildBook.findMany({
      orderBy: { createdAt: 'desc' },
    })) as unknown as BuildBook[];
  } catch {
    books = [];
  }

  return (
    <main className="py-12 bg-[#141414] text-white min-h-[85vh]">
      <div className="max-w-[1200px] mx-auto px-6">
        <div className="flex items-center justify-between pb-6 border-b-2 border-white/10 mb-8">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-brand-red">
              Tutorial Blueprints
            </span>
            <h1 className="font-display text-3xl text-white mt-1">
              Fabrication Build Books
            </h1>
          </div>
        </div>

        <AdminNav />

        <AdminBuildBooksManager initialBooks={books} />
      </div>
    </main>
  );
}
