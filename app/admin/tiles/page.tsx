import React from 'react';
import { requireRole } from '@/lib/session';
import { prisma } from '@/lib/prisma';
import AdminNav from '@/components/AdminNav';
import AdminTilesManager from '@/components/AdminTilesManager';

export const dynamic = 'force-dynamic';

export default async function AdminTilesPage() {
  await requireRole(['ADMIN', 'EDITOR']);

  let tiles: any[] = [];
  try {
    tiles = await prisma.featuredTile.findMany({
      orderBy: { sortOrder: 'asc' },
    });
  } catch {
    tiles = [];
  }

  return (
    <main className="py-12 bg-[#141414] text-white min-h-[85vh]">
      <div className="max-w-[1200px] mx-auto px-6">
        <div className="flex items-center justify-between pb-6 border-b-2 border-white/10 mb-8">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-brand-red">
              Homepage Layout
            </span>
            <h1 className="font-display text-3xl text-white mt-1">
              Featured Posts &amp; Content Tiles
            </h1>
          </div>
        </div>

        <AdminNav />

        <AdminTilesManager initialTiles={tiles} />
      </div>
    </main>
  );
}
