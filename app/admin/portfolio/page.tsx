import React from 'react';
import { requireRole } from '@/lib/session';
import { prisma } from '@/lib/prisma';
import AdminNav from '@/components/AdminNav';
import AdminPortfolioManager from '@/components/AdminPortfolioManager';
import { PortfolioItem } from '@/types';

export const dynamic = 'force-dynamic';

export default async function AdminPortfolioPage() {
  await requireRole(['ADMIN', 'EDITOR']);

  let items: PortfolioItem[] = [];
  try {
    items = (await prisma.portfolioItem.findMany({
      include: {
        images: {
          orderBy: { sortOrder: 'asc' },
        },
      },
      orderBy: { createdAt: 'desc' },
    })) as unknown as PortfolioItem[];
  } catch {
    items = [];
  }

  return (
    <main className="py-12 bg-[#141414] text-white min-h-[85vh]">
      <div className="max-w-[1200px] mx-auto px-6">
        <div className="flex items-center justify-between pb-6 border-b-2 border-white/10 mb-8">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-brand-red">
              Masterworks Gallery
            </span>
            <h1 className="font-display text-3xl text-white mt-1">
              Portfolio &amp; Costuming Projects
            </h1>
          </div>
        </div>

        <AdminNav />

        <AdminPortfolioManager initialItems={items} />
      </div>
    </main>
  );
}
