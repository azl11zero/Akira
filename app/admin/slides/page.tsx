import React from 'react';
import { requireRole } from '@/lib/session';
import { prisma } from '@/lib/prisma';
import AdminNav from '@/components/AdminNav';
import AdminSlidesManager from '@/components/AdminSlidesManager';
import { getSiteSettings } from '@/lib/settings';

export const dynamic = 'force-dynamic';

export default async function AdminSlidesPage() {
  await requireRole(['ADMIN', 'EDITOR']);

  const siteSettings = await getSiteSettings();

  let slides: any[] = [];
  try {
    slides = await prisma.heroSlide.findMany({
      orderBy: { sortOrder: 'asc' },
    });
  } catch {
    slides = [];
  }

  return (
    <main className="py-12 bg-[#141414] text-white min-h-[85vh]">
      <div className="max-w-[1200px] mx-auto px-6">
        <div className="flex items-center justify-between pb-6 border-b-2 border-white/10 mb-8">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-brand-red">
              Visual Showcase
            </span>
            <h1 className="font-display text-3xl text-white mt-1">
              Hero Slideshow &amp; Theme Studio
            </h1>
          </div>
        </div>

        <AdminNav />

        <AdminSlidesManager
          initialSlides={slides}
          initialIntervalMs={siteSettings.heroIntervalMs}
        />
      </div>
    </main>
  );
}
