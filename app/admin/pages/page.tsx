import React from 'react';
import { requireRole } from '@/lib/session';
import { prisma } from '@/lib/prisma';
import AdminNav from '@/components/AdminNav';
import AdminPagesEditor from '@/components/AdminPagesEditor';
import { ContentBlock, PageVersion } from '@/types';

export const dynamic = 'force-dynamic';

export default async function AdminPagesPage() {
  await requireRole(['ADMIN', 'EDITOR']);

  let pagesMap: Record<string, ContentBlock> = {};
  let versionsMap: Record<string, PageVersion[]> = {};

  try {
    const blocks = await prisma.contentBlock.findMany();
    blocks.forEach((b) => {
      pagesMap[b.key] = b as unknown as ContentBlock;
    });

    const versions = await prisma.pageVersion.findMany({
      orderBy: { createdAt: 'desc' },
      take: 50,
    });

    versions.forEach((v) => {
      if (!versionsMap[v.pageKey]) {
        versionsMap[v.pageKey] = [];
      }
      versionsMap[v.pageKey].push(v as unknown as PageVersion);
    });
  } catch {}

  return (
    <main className="py-12 bg-[#141414] text-white min-h-[85vh]">
      <div className="max-w-[1400px] mx-auto px-6">
        <div className="flex items-center justify-between pb-6 border-b-2 border-white/10 mb-8">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-brand-red">
              Editorial Studio
            </span>
            <h1 className="font-display text-3xl text-white mt-1">
              Static Pages Block Editor &amp; Version History
            </h1>
          </div>
        </div>

        <AdminNav />

        <AdminPagesEditor
          initialPages={pagesMap}
          initialVersions={versionsMap}
        />
      </div>
    </main>
  );
}
