import React from 'react';
import { requireRole } from '@/lib/session';
import { prisma } from '@/lib/prisma';
import AdminNav from '@/components/AdminNav';
import AdminPlatformsManager from '@/components/AdminPlatformsManager';
import { getLocalPlatformLinks } from '@/lib/platforms';

export const dynamic = 'force-dynamic';

export default async function AdminPlatformsPage() {
  await requireRole(['ADMIN', 'EDITOR']);

  let links: any[] = [];
  try {
    links = await prisma.platformLink.findMany({
      orderBy: { sortOrder: 'asc' },
    });
  } catch {
    links = getLocalPlatformLinks();
  }
  if (links.length === 0) {
    links = getLocalPlatformLinks();
  }

  return (
    <main className="py-12 bg-[#141414] text-white min-h-[85vh]">
      <div className="max-w-[1200px] mx-auto px-6">
        <div className="flex items-center justify-between pb-6 border-b-2 border-white/10 mb-8">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-brand-red">
              External Integrations
            </span>
            <h1 className="font-display text-3xl text-white mt-1">
              Social &amp; Sales Platform Links
            </h1>
          </div>
        </div>

        <AdminNav />

        <AdminPlatformsManager initialLinks={links} />
      </div>
    </main>
  );
}
