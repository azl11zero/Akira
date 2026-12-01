import React from 'react';
import Link from 'next/link';
import { prisma } from '@/lib/prisma';
import { getSiteSettings } from '@/lib/settings';

export default async function Footer() {
  const settings = await getSiteSettings();

  let headerNavItems: any[] = [];
  let platformLinks: any[] = [];
  let featuredTiles: any[] = [];
  let publishedTutorials: any[] = [];

  try {
    [headerNavItems, platformLinks, featuredTiles, publishedTutorials] = await Promise.all([
      prisma.navItem.findMany({
        where: { location: 'header', visible: true },
        orderBy: { sortOrder: 'asc' },
      }),
      prisma.platformLink.findMany({
        where: { visible: true, active: true },
        orderBy: { sortOrder: 'asc' },
      }),
      prisma.featuredTile.findMany({
        where: { visible: true },
        orderBy: { sortOrder: 'asc' },
      }),
      prisma.buildBook.findMany({
        where: { OR: [{ status: 'PUBLISHED' }, { published: true }] },
        orderBy: { createdAt: 'desc' },
        select: { id: true, title: true, slug: true },
        take: 4,
      }),
    ]);
  } catch {
    headerNavItems = [];
    platformLinks = [];
    featuredTiles = [];
    publishedTutorials = [];
  }

  // Only allow verified HTTPS social links, and exclude TikTok & YouTube
  const httpsPlatformLinks = platformLinks.filter((p) => {
    if (!p.url || !p.url.startsWith('https://')) return false;
    const key = (p.iconKey || p.label || '').toLowerCase();
    return key !== 'tiktok' && key !== 'youtube';
  });

  // Repeat header dropdown segments for Categories
  const categoriesParent = headerNavItems.find(
    (item) => !item.parentId && item.label.toLowerCase() === 'categories'
  );
  const categorySegments = categoriesParent
    ? headerNavItems.filter((item) => item.parentId === categoriesParent.id)
    : [];

  // Featured segments from visible FeaturedTile rows (matching homepage strip)
  const featuredSegments =
    featuredTiles.length > 0
      ? featuredTiles.map((t) => ({ id: t.id, label: t.label, href: t.href }))
      : [{ id: 'featured-all', label: 'Featured', href: '/featured' }];

  const renderPlatformIcon = (iconKey?: string) => {
    switch (iconKey?.toLowerCase()) {
      case 'instagram':
        return (
          <svg className="w-4 h-4 fill-current inline-block shrink-0" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
          </svg>
        );
      default:
        return (
          <svg className="w-4 h-4 fill-none stroke-current stroke-2 inline-block shrink-0" viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="12" cy="12" r="10" />
            <line x1="2" y1="12" x2="22" y2="12" />
            <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
          </svg>
        );
    }
  };

  const instagramCreatorIcon = (
    <svg className="w-3.5 h-3.5 fill-current inline-block shrink-0" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
    </svg>
  );

  return (
    <footer
      className="site-footer bg-[#000000] text-white border-t border-white/15"
      role="contentinfo"
      style={{
        paddingLeft: '3.2vw',
        paddingRight: '3.2vw',
        paddingTop: '3.5rem',
        paddingBottom: '2.5rem',
      }}
    >
      <div className="max-w-[1400px] mx-auto w-full">
        {/* Main Columns: 1 on mobile, 2 on tablet, 5 on desktop */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_0.85fr_1fr_auto] gap-10 lg:gap-8 mb-12">
          {/* Column 1: akiracozer.com */}
          <div data-testid="footer-col-nav">
            <h2
              className="text-xl text-white mb-4"
              style={{
                fontFamily: "var(--font-display, 'DM Serif Display'), Georgia, serif",
                fontWeight: 400,
              }}
            >
              akiracozer.com
            </h2>
            <ul className="space-y-2.5 text-[15px] text-white list-none p-0 m-0">
              <li>
                <Link href="/about" className="text-white no-underline hover:underline transition-all duration-150">
                  About me
                </Link>
              </li>
              <li>
                <Link href="/contact" className="text-white no-underline hover:underline transition-all duration-150">
                  Contact
                </Link>
              </li>
              <li>
                <Link href="/faq" className="text-white no-underline hover:underline transition-all duration-150">
                  FAQ
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 2: Categories (repeat header dropdown segments) */}
          <div data-testid="footer-col-categories">
            <h2
              className="text-xl text-white mb-4"
              style={{
                fontFamily: "var(--font-display, 'DM Serif Display'), Georgia, serif",
                fontWeight: 400,
              }}
            >
              Categories
            </h2>
            <ul className="space-y-2.5 text-[15px] text-white list-none p-0 m-0">
              {categorySegments.length > 0 ? (
                categorySegments.map((seg) => (
                  <li key={seg.id}>
                    <Link href={seg.href} className="text-white no-underline hover:underline transition-all duration-150">
                      {seg.label}
                    </Link>
                  </li>
                ))
              ) : (
                <li>
                  <Link href="/patterns" className="text-white no-underline hover:underline transition-all duration-150">
                    Categories
                  </Link>
                </li>
              )}
            </ul>
          </div>

          {/* Column 3: Tutorials (direct link to /tutorials + any published tutorials) */}
          <div data-testid="footer-col-tutorials">
            <h2
              className="text-xl text-white mb-4"
              style={{
                fontFamily: "var(--font-display, 'DM Serif Display'), Georgia, serif",
                fontWeight: 400,
              }}
            >
              Tutorials
            </h2>
            <ul className="space-y-2.5 text-[15px] text-white list-none p-0 m-0">
              <li>
                <Link href="/tutorials" className="text-white no-underline hover:underline transition-all duration-150">
                  Tutorials
                </Link>
              </li>
              {publishedTutorials.map((tut) => (
                <li key={tut.id}>
                  <Link
                    href={`/tutorials/${tut.slug}`}
                    className="text-white no-underline hover:underline transition-all duration-150"
                  >
                    {tut.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 4: Featured (repeat Featured segments) */}
          <div data-testid="footer-col-featured">
            <h2
              className="text-xl text-white mb-4"
              style={{
                fontFamily: "var(--font-display, 'DM Serif Display'), Georgia, serif",
                fontWeight: 400,
              }}
            >
              Featured
            </h2>
            <ul className="space-y-2.5 text-[15px] text-white list-none p-0 m-0">
              {featuredSegments.map((seg) => (
                <li key={seg.id}>
                  <Link href={seg.href} className="text-white no-underline hover:underline transition-all duration-150">
                    {seg.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 5: Bottom of the barrel / Connect (Email, Commissions -> /contact, Socials) */}
          <div data-testid="footer-col-connect">
            <h2
              className="text-xl text-white mb-4"
              style={{
                fontFamily: "var(--font-display, 'DM Serif Display'), Georgia, serif",
                fontWeight: 400,
              }}
            >
              Connect
            </h2>
            <ul className="space-y-2.5 text-[15px] text-white list-none p-0 m-0">
              {settings.contactEmail && (
                <li>
                  <a
                    href={`mailto:${settings.contactEmail}`}
                    className="text-white no-underline hover:underline transition-all duration-150 inline-flex items-center gap-1.5 whitespace-nowrap"
                  >
                    {settings.contactEmail}
                  </a>
                </li>
              )}
              <li>
                <Link href="/contact" className="text-white no-underline hover:underline transition-all duration-150">
                  Commissions
                </Link>
              </li>
              {httpsPlatformLinks.length > 0 && (
                <li>
                  <span className="block text-[13px] uppercase tracking-wider text-white mb-1 mt-1">
                    Socials
                  </span>
                  <ul className="space-y-2 list-none p-0 m-0">
                    {httpsPlatformLinks.map((p) => (
                      <li key={`connect-${p.id}`}>
                        <a
                          href={p.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-white no-underline hover:underline transition-all duration-150 inline-flex items-center gap-2"
                        >
                          <span className="text-white">{renderPlatformIcon(p.iconKey)}</span>
                          <span>{p.label}</span>
                        </a>
                      </li>
                    ))}
                  </ul>
                </li>
              )}
            </ul>
          </div>
        </div>

        {/* Bottom Copyright & Credits row */}
        <div className="pt-6 border-t border-white/20 flex flex-col sm:flex-row items-center justify-between text-[13px] text-white gap-3">
          <p className="m-0 text-white">
            &copy; {new Date().getFullYear()} {settings.ownerName}. All rights reserved.
          </p>
          <div className="flex items-center gap-3 text-white">
            <span>Owner: {settings.ownerName}</span>
            {settings.creatorName && (
              <>
                <span aria-hidden="true">&bull;</span>
                <span className="inline-flex items-center gap-1.5 text-white">
                  Creator:
                  <a
                    href={settings.creatorUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-white no-underline hover:underline transition-all duration-150 inline-flex items-center gap-1 font-medium"
                  >
                    {instagramCreatorIcon}
                    {settings.creatorName}
                  </a>
                </span>
              </>
            )}
          </div>
        </div>
      </div>
    </footer>
  );
}
