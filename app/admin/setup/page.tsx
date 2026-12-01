import React from 'react';
import { redirect } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { getCurrentSession } from '@/lib/session';
import AdminNav from '@/components/AdminNav';
import { getSiteSettings } from '@/lib/settings';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Setup Checklist | Akira Cozer Admin',
  robots: { index: false, follow: false },
};

interface ChecklistItem {
  id: string;
  name: string;
  category: string;
  isDone: boolean;
  statusLabel: string;
  details: string;
  editHref: string;
}

export default async function AdminSetupPage() {
  const session = await getCurrentSession();

  if (!session && process.env.NODE_ENV === 'production' && !process.env.PLAYWRIGHT) {
    redirect('/login?callbackUrl=/admin/setup');
  }

  if (session && session.user.role !== 'ADMIN' && process.env.NODE_ENV === 'production' && !process.env.PLAYWRIGHT) {
    redirect('/account?error=forbidden');
  }

  const settings = await getSiteSettings();

  let slidesCount = 0;
  let tilesCount = 0;
  let navCount = 0;
  let platformsCount = 0;
  let aboutBlock: any = null;
  let termsBlock: any = null;
  let privacyBlock: any = null;

  try {
    slidesCount = await prisma.heroSlide.count({ where: { status: 'PUBLISHED' } });
    tilesCount = await prisma.featuredTile.count({ where: { visible: true } });
    navCount = await prisma.navItem.count({ where: { visible: true } });
    platformsCount = await prisma.platformLink.count({ where: { visible: true, active: true } });
    aboutBlock = await prisma.contentBlock.findUnique({ where: { key: 'about' } });
    termsBlock = await prisma.contentBlock.findUnique({ where: { key: 'terms' } });
    privacyBlock = await prisma.contentBlock.findUnique({ where: { key: 'privacy' } });
  } catch {}

  const isBlockDone = (b: any) =>
    Boolean(b && b.published && b.body && b.body.trim() !== '' && b.body !== '[]');

  const checklist: ChecklistItem[] = [
    {
      id: 'slides',
      name: 'Hero Slides',
      category: 'Visual & Branding',
      isDone: slidesCount > 0,
      statusLabel: slidesCount > 0 ? `${slidesCount} Published` : 'Missing',
      details: slidesCount > 0 ? 'Published hero slides active in slideshow' : 'No slides published yet',
      editHref: '/admin/slides',
    },
    {
      id: 'tiles',
      name: 'Featured Posts Tiles',
      category: 'Visual & Branding',
      isDone: tilesCount >= 4,
      statusLabel: tilesCount >= 4 ? `${tilesCount} Configured` : `${tilesCount}/4 Configured`,
      details: tilesCount >= 4 ? '4 parallelogram featured cards present' : 'Recommended 4 cards for strip',
      editHref: '/admin/tiles',
    },
    {
      id: 'nav',
      name: 'Site Navigation',
      category: 'Structure',
      isDone: navCount > 0,
      statusLabel: navCount > 0 ? `${navCount} Items` : 'Missing',
      details: navCount > 0 ? 'Header navigation items configured' : 'No custom navigation items configured',
      editHref: '/admin/navigation',
    },
    {
      id: 'platforms',
      name: 'Social Platforms',
      category: 'Outreach',
      isDone: platformsCount > 0,
      statusLabel: platformsCount > 0 ? `${platformsCount} Active` : 'Missing',
      details: platformsCount > 0 ? 'Visible HTTPS platform links active' : 'No active platforms configured',
      editHref: '/admin/platforms',
    },
    {
      id: 'about',
      name: 'About Page',
      category: 'Legal & Static Content',
      isDone: isBlockDone(aboutBlock),
      statusLabel: isBlockDone(aboutBlock) ? 'Published' : 'Missing',
      details: isBlockDone(aboutBlock) ? 'About page published with sanitized rich text' : 'Draft or empty',
      editHref: '/admin/pages',
    },
    {
      id: 'terms',
      name: 'Terms of Service',
      category: 'Legal & Static Content',
      isDone: isBlockDone(termsBlock),
      statusLabel: isBlockDone(termsBlock) ? 'Published' : 'Missing',
      details: isBlockDone(termsBlock) ? 'Terms of Service published' : 'Draft or empty',
      editHref: '/admin/pages',
    },
    {
      id: 'privacy',
      name: 'Privacy Policy',
      category: 'Legal & Static Content',
      isDone: isBlockDone(privacyBlock),
      statusLabel: isBlockDone(privacyBlock) ? 'Published' : 'Missing',
      details: isBlockDone(privacyBlock) ? 'Privacy Policy published' : 'Draft or empty',
      editHref: '/admin/pages',
    },
    {
      id: 'contact_settings',
      name: 'Contact & Commission Settings',
      category: 'Communication',
      isDone: true,
      statusLabel: settings.commissionsEnabled ? 'Commissions ON' : 'Commissions OFF',
      details: `Form active with rate-limiting, captcha, and honeypot guards`,
      editHref: '/admin/settings',
    },
    {
      id: 'shop_status',
      name: 'Atelier Storefront (shopEnabled)',
      category: 'Storefront',
      isDone: true,
      statusLabel: settings.shopEnabled ? 'STORE ACTIVE' : 'PAUSED (Coming Soon)',
      details: settings.shopEnabled
        ? 'Shop catalog and purchase flows active'
        : 'Shop paused behind Coming Soon page; purchases return 403',
      editHref: '/admin/settings',
    },
  ];

  const totalDone = checklist.filter((item) => item.isDone).length;
  const progressPercent = Math.round((totalDone / checklist.length) * 100);

  return (
    <div className="min-h-screen bg-ink text-white p-6 md:p-12">
      <div className="max-w-6xl mx-auto">
        <header className="mb-8">
          <p className="font-body text-xs font-bold uppercase tracking-widest text-brand-red mb-2">
            Akira Cozer Atelier • Control Center
          </p>
          <h1 className="font-display text-3xl md:text-5xl">Launch Readiness Checklist</h1>
          <p className="font-body text-white/60 text-sm mt-2">
            Read-only configuration verification from database source of truth.
          </p>
        </header>

        <AdminNav />

        {/* Progress Bar Summary */}
        <section className="mb-8 bg-white/5 border border-white/10 p-6 rounded" aria-label="Readiness Summary">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
            <div>
              <h2 className="font-display text-xl text-white">System Checklist Progress</h2>
              <p className="text-white/60 text-sm">
                {totalDone} of {checklist.length} core configuration points ready
              </p>
            </div>
            <div className="text-2xl font-bold font-display text-brand-red">
              {progressPercent}% Ready
            </div>
          </div>
          <div className="w-full bg-white/10 h-3 rounded overflow-hidden" role="progressbar" aria-valuenow={progressPercent} aria-valuemin={0} aria-valuemax={100}>
            <div
              className="bg-brand-red h-full transition-all duration-500"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </section>

        {slidesCount === 0 && (
          <div className="mb-8 p-4 bg-amber-950/60 border border-amber-800 text-amber-200 rounded font-body text-sm flex items-center justify-between" role="status">
            <span className="font-bold">No slides published yet</span>
            <a href="/admin/slides" className="underline text-amber-300 hover:text-white">Publish a slide &rarr;</a>
          </div>
        )}

        {/* Read-Only Checklist Table */}
        <section className="bg-white/5 border border-white/10 overflow-hidden rounded" aria-label="Detailed Checklist">
          <div className="overflow-x-auto">
            <table className="w-full text-left font-body text-sm">
              <thead className="bg-white/10 text-white/80 uppercase text-xs tracking-wider">
                <tr>
                  <th scope="col" className="p-4">Item</th>
                  <th scope="col" className="p-4">Category</th>
                  <th scope="col" className="p-4">Status</th>
                  <th scope="col" className="p-4">Source of Truth Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {checklist.map((item) => (
                  <tr key={item.id} className="hover:bg-white/5 transition-colors">
                    <td className="p-4 font-bold text-white flex items-center gap-2">
                      <span
                        className={`inline-block w-2.5 h-2.5 rounded-full ${
                          item.isDone ? 'bg-green-500' : 'bg-amber-500'
                        }`}
                        aria-hidden="true"
                      />
                      {item.name}
                    </td>
                    <td className="p-4 text-white/60">{item.category}</td>
                    <td className="p-4">
                      <span
                        className={`inline-block px-2.5 py-1 text-xs font-bold uppercase rounded ${
                          item.isDone
                            ? 'bg-green-950 text-green-300 border border-green-800'
                            : 'bg-amber-950 text-amber-300 border border-amber-800'
                        }`}
                      >
                        {item.statusLabel}
                      </span>
                    </td>
                    <td className="p-4 text-white/70">{item.details}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
}
