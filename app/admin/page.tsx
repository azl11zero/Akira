import React from 'react';
import { notFound } from 'next/navigation';
import { prisma } from '@/lib/prisma';

export default async function AdminPage() {
  // In production, until auth exists in Phase 3, return 404
  if (process.env.NODE_ENV === 'production') {
    notFound();
  }

  let slidesCount = 0;
  let productsCount = 0;
  let ordersCount = 0;

  try {
    slidesCount = await prisma.heroSlide.count();
    productsCount = await prisma.product.count();
    ordersCount = await prisma.order.count();
  } catch {}

  return (
    <main className="py-16 lg:py-24 bg-[#141414] text-white min-h-[80vh]">
      <div className="max-w-[1400px] mx-auto px-6 lg:px-12">
        
        <div className="flex items-center justify-between pb-8 border-b-2 border-white/10 mb-12">
          <div>
            <span className="text-sm font-semibold text-brand-red">Administration Console</span>
            <h1 className="font-display text-3xl lg:text-4xl text-white mt-1">
              Atelier Management Dashboard
            </h1>
          </div>
          <span className="px-3 py-1 bg-white/10 text-white text-sm font-semibold rounded">
            Role: ADMIN
          </span>
        </div>

        {/* Real KPI Cards computed from database */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-12">
          <div className="bg-[#1f1f1f] p-6 border-2 border-white/10">
            <div className="font-display text-3xl">{slidesCount}</div>
            <p className="text-sm font-semibold text-white/70 mt-1">Published Hero Slides</p>
          </div>
          <div className="bg-[#1f1f1f] p-6 border-2 border-white/10">
            <div className="font-display text-3xl">{productsCount}</div>
            <p className="text-sm font-semibold text-white/70 mt-1">Catalog Products</p>
          </div>
          <div className="bg-[#1f1f1f] p-6 border-2 border-white/10">
            <div className="font-display text-3xl">{ordersCount}</div>
            <p className="text-sm font-semibold text-white/70 mt-1">Completed Orders</p>
          </div>
        </div>

        {/* Modules Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          
          <div className="bg-[#1f1f1f] p-8 border-2 border-white/10">
            <h2 className="font-display text-2xl mb-4">Hero Slides Manager</h2>
            <p className="text-sm text-white/70 mb-6">
              Upload cosplayer cutouts, adjust gradient backgrounds and accent colors, and configure display intervals.
            </p>
            <div className="p-4 bg-black/40 border-2 border-dashed border-white/20 text-center mb-6">
              <p className="text-sm text-white/60">Drag and drop cutout WebP/PNG with alpha channel or select from computer</p>
            </div>
            <button type="button" className="px-6 py-3 bg-brand-red text-white font-bold text-xs uppercase hover:bg-white hover:text-ink transition-colors">
              Add New Slide
            </button>
          </div>

          <div className="bg-[#1f1f1f] p-8 border-2 border-white/10">
            <h2 className="font-display text-2xl mb-4">Featured Parallelogram Tiles</h2>
            <p className="text-sm text-white/70 mb-6">
              Manage labels, target navigation links, and visibility for the 4 homepage parallelogram cards.
            </p>
            <div className="space-y-3 mb-6">
              <div className="flex items-center justify-between p-3 bg-black/30 border border-white/10">
                <span className="font-bold text-sm">NEW COSPLAY &rarr; /portfolio</span>
                <span className="text-xs text-green-400 font-bold uppercase">Visible</span>
              </div>
              <div className="flex items-center justify-between p-3 bg-black/30 border border-white/10">
                <span className="font-bold text-sm">BROWSE PATTERNS &rarr; /patterns</span>
                <span className="text-xs text-green-400 font-bold uppercase">Visible</span>
              </div>
              <div className="flex items-center justify-between p-3 bg-black/30 border border-white/10">
                <span className="font-bold text-sm">TUTORIALS &rarr; /tutorials</span>
                <span className="text-xs text-green-400 font-bold uppercase">Visible</span>
              </div>
              <div className="flex items-center justify-between p-3 bg-black/30 border border-white/10">
                <span className="font-bold text-sm">FEATURED &rarr; /#featured</span>
                <span className="text-xs text-green-400 font-bold uppercase">Visible</span>
              </div>
            </div>
          </div>

        </div>

      </div>
    </main>
  );
}
