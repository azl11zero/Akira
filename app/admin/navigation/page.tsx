import React from 'react';
import { requireRole } from '@/lib/session';
import { prisma } from '@/lib/prisma';
import AdminNav from '@/components/AdminNav';
import AdminNavManager from '@/components/AdminNavManager';

export const dynamic = 'force-dynamic';

export default async function AdminNavigationPage() {
  await requireRole(['ADMIN', 'EDITOR']);

  let items: any[] = [];
  try {
    items = await prisma.navItem.findMany({
      orderBy: { sortOrder: 'asc' },
    });
  } catch {
    items = [];
  }

  return (
    <main className="py-12 bg-[#141414] text-white min-h-[85vh]">
      <div className="max-w-[1200px] mx-auto px-6">
        <div className="flex items-center justify-between pb-6 border-b-2 border-white/10 mb-8">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-brand-red">
              Header Structure
            </span>
            <h1 className="font-display text-3xl text-white mt-1">
              Site Navigation &amp; Dropdowns
            </h1>
          </div>
        </div>

        <AdminNav />

        <AdminNavManager initialItems={items} />
      </div>
    </main>
  );
}
