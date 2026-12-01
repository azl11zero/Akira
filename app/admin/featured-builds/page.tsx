import React from 'react';
import { requireRole } from '@/lib/session';
import { prisma } from '@/lib/prisma';
import AdminNav from '@/components/AdminNav';
import AdminFeaturedBuildsManager, { FeaturedBuildRecord } from '@/components/AdminFeaturedBuildsManager';

export const dynamic = 'force-dynamic';

export default async function AdminFeaturedBuildsPage() {
  await requireRole(['ADMIN', 'EDITOR']);

  let builds: FeaturedBuildRecord[] = [];
  try {
    builds = (await prisma.featuredBuild.findMany({
      orderBy: { sortOrder: 'asc' },
    })) as unknown as FeaturedBuildRecord[];
  } catch {
    builds = [];
  }

  return (
    <main className="py-12 bg-[#141414] text-white min-h-[85vh]">
      <div className="max-w-[1200px] mx-auto px-6">
        <div className="flex items-center justify-between pb-6 border-b-2 border-white/10 mb-8">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-brand-red">
              Community Gallery
            </span>
            <h1 className="font-display text-3xl text-white mt-1">
              Featured Builds
            </h1>
          </div>
        </div>

        <AdminNav />

        <AdminFeaturedBuildsManager initialBuilds={builds} />
      </div>
    </main>
  );
}
