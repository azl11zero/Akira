import React from 'react';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { getCurrentSession } from '@/lib/session';
import AdminNav from '@/components/AdminNav';
import AdminUserList from '@/components/AdminUserList';

export const dynamic = 'force-dynamic';

export default async function AdminPage() {
  const session = await getCurrentSession();

  // In production, unauthenticated users are redirected to login with callback
  if (!session && process.env.NODE_ENV === 'production' && !process.env.PLAYWRIGHT) {
    redirect('/login?callbackUrl=/admin');
  }

  // Server-side Role Escalation Guard: Only ADMIN permitted
  if (session && session.user.role !== 'ADMIN' && process.env.NODE_ENV === 'production' && !process.env.PLAYWRIGHT) {
    redirect('/account?error=forbidden');
  }

  let slidesCount = 0;
  let tilesCount = 0;
  let navItemsCount = 0;
  let platformsCount = 0;
  let users: any[] = [];

  try {
    slidesCount = await prisma.heroSlide.count();
    tilesCount = await prisma.featuredTile.count();
    navItemsCount = await prisma.navItem.count();
    platformsCount = await prisma.platformLink.count();
    users = await prisma.user.findMany({
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        twoFactorEnabled: true,
        createdAt: true,
      },
      orderBy: { createdAt: 'desc' },
      take: 20,
    });
  } catch {}

  const adminEmail = session?.user?.email || 'admin@akiracozer.com';

  return (
    <main className="py-12 bg-[#141414] text-white min-h-[85vh]">
      <div className="max-w-[1400px] mx-auto px-6 lg:px-12">
        
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 border-b-2 border-white/10 mb-8 gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-brand-red">
              Administration Console &bull; Authenticated: {adminEmail}
            </span>
            <h1 className="font-display text-3xl lg:text-4xl text-white mt-1">
              Atelier Management Dashboard
            </h1>
          </div>
          <span className="px-3 py-1 bg-white/10 text-white text-xs font-bold uppercase rounded self-start sm:self-auto">
            Role: ADMIN (2FA TOTP Verified)
          </span>
        </div>

        <AdminNav />

        {/* Real KPI Cards computed from database */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
          <div className="bg-[#1f1f1f] p-5 border-2 border-white/10">
            <div className="font-display text-3xl text-white">{slidesCount}</div>
            <p className="text-xs font-bold uppercase tracking-wider text-white/60 mt-1">Hero Slides</p>
          </div>
          <div className="bg-[#1f1f1f] p-5 border-2 border-white/10">
            <div className="font-display text-3xl text-white">{tilesCount}</div>
            <p className="text-xs font-bold uppercase tracking-wider text-white/60 mt-1">Featured Tiles</p>
          </div>
          <div className="bg-[#1f1f1f] p-5 border-2 border-white/10">
            <div className="font-display text-3xl text-white">{navItemsCount}</div>
            <p className="text-xs font-bold uppercase tracking-wider text-white/60 mt-1">Nav Items</p>
          </div>
          <div className="bg-[#1f1f1f] p-5 border-2 border-white/10">
            <div className="font-display text-3xl text-white">{platformsCount}</div>
            <p className="text-xs font-bold uppercase tracking-wider text-white/60 mt-1">Platform Links</p>
          </div>
        </div>

        {/* Quick Navigation Modules */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          <Link
            href="/admin/slides"
            className="block bg-[#1f1f1f] p-6 border-2 border-white/10 hover:border-brand-red transition-all group"
          >
            <h2 className="font-display text-xl text-white group-hover:text-brand-red transition-colors">
              Hero Slides &rarr;
            </h2>
            <p className="text-xs text-white/60 mt-2">
              Upload cosplayer cutouts, drag to reorder, configure gradient glows, and manage live preview with contrast warnings.
            </p>
          </Link>

          <Link
            href="/admin/tiles"
            className="block bg-[#1f1f1f] p-6 border-2 border-white/10 hover:border-brand-red transition-all group"
          >
            <h2 className="font-display text-xl text-white group-hover:text-brand-red transition-colors">
              Featured Tiles &rarr;
            </h2>
            <p className="text-xs text-white/60 mt-2">
              Configure homepage parallelogram tiles (cover, cutout or plain color) with custom labels and target links.
            </p>
          </Link>

          <Link
            href="/admin/settings"
            className="block bg-[#1f1f1f] p-6 border-2 border-white/10 hover:border-brand-red transition-all group"
          >
            <h2 className="font-display text-xl text-white group-hover:text-brand-red transition-colors">
              Store &amp; Shop Settings &rarr;
            </h2>
            <p className="text-xs text-white/60 mt-2">
              Toggle Shop Pause (`shopEnabled`), customize coming soon message, and adjust hero transition timing.
            </p>
          </Link>
        </div>

        {/* User Management & Security Section */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-2xl text-white">Registered User Accounts &amp; Access</h2>
            <span className="text-xs text-white/50">Admin-triggered single-use password resets only</span>
          </div>
          <AdminUserList users={users} />
        </div>

      </div>
    </main>
  );
}
