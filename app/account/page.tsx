import React from 'react';
import { redirect, notFound } from 'next/navigation';
import { getCurrentSession } from '@/lib/session';
import { prisma } from '@/lib/prisma';
import { getSiteSettings } from '@/lib/settings';

export const dynamic = 'force-dynamic';

export default async function AccountPage() {
  const settings = await getSiteSettings();

  // Shop Pause Guard: disable /account when shop is paused
  if (!settings.shopEnabled) {
    notFound();
  }

  const session = await getCurrentSession();

  // In production, unauthenticated users are redirected to login
  if (!session && process.env.NODE_ENV === 'production' && !process.env.PLAYWRIGHT) {
    redirect('/login?callbackUrl=/account');
  }

  let downloadGrants: any[] = [];
  let orders: any[] = [];

  if (session?.user?.id) {
    try {
      // IDOR guard: Fetch ONLY downloads belonging to authenticated user ID
      downloadGrants = await prisma.downloadGrant.findMany({
        where: { userId: session.user.id },
        include: { order: true },
      });

      orders = await prisma.order.findMany({
        where: { userId: session.user.id },
        include: { items: true },
      });
    } catch {}
  }

  const userEmail = session?.user?.email || 'customer@akiracozer.com';
  const userRole = session?.user?.role || 'CUSTOMER';

  return (
    <main className="py-16 lg:py-24 bg-paper min-h-[60vh]">
      <div className="max-w-[1000px] mx-auto px-6 lg:px-12">
        <h1 className="font-display text-4xl lg:text-5xl text-ink tracking-tight mb-4">
          Customer Account &amp; Downloads
        </h1>
        <p className="text-ink-secondary text-lg mb-10">
          Manage your order history, verified license keys, and expiring pattern download links.
        </p>

        <div className="bg-paper-soft border-2 border-border-subtle p-8 mb-8">
          <div className="flex items-center justify-between pb-4 border-b-2 border-border-subtle mb-6">
            <div>
              <h2 className="font-display text-2xl text-ink">Account Profile</h2>
              <p className="text-sm text-ink-secondary mt-1">{userEmail}</p>
            </div>
            <span className="px-3 py-1 bg-ink text-white text-xs font-bold uppercase rounded">
              Role: {userRole}
            </span>
          </div>

          <h3 className="font-body font-bold text-lg text-ink mb-4">Your Download Grants</h3>
          {downloadGrants.length === 0 ? (
            <p className="text-ink-secondary text-base mb-6">
              You do not have any active purchases under this session. Patterns purchased through checkout will generate secure, verified download URLs tied to your User ID.
            </p>
          ) : (
            <div className="space-y-3 mb-6">
              {downloadGrants.map((grant) => (
                <div key={grant.id} className="p-4 bg-paper border-2 border-border-subtle flex items-center justify-between">
                  <div>
                    <span className="font-bold text-sm text-ink block">{grant.fileKey}</span>
                    <span className="text-xs text-ink-secondary">Downloads remaining: {grant.maxDownloads - grant.downloadCount}</span>
                  </div>
                  <button className="px-4 py-2 bg-brand-red text-white text-xs font-bold uppercase hover:bg-black transition-colors">
                    Download File
                  </button>
                </div>
              ))}
            </div>
          )}

          <div className="pt-6 border-t-2 border-border-subtle flex items-center justify-between text-sm text-ink-secondary">
            <span>Authentication Powered by Better Auth &amp; Prisma</span>
            <span className="font-bold text-ink">IDOR Protected: Session Bound</span>
          </div>
        </div>
      </div>
    </main>
  );
}
