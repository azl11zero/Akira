import type { Metadata } from 'next';
import { DM_Serif_Display, DM_Sans } from 'next/font/google';
import './globals.css';
import './landing.css';
import { CartProvider } from '@/components/CartContext';
import { SiteHeader, NavNode } from '@/components/landing/SiteHeader';
import Footer from '@/components/Footer';
import CartDrawer from '@/components/CartDrawer';
import { prisma } from '@/lib/prisma';
import { getSiteSettings } from '@/lib/settings';
import { NavItem } from '@/types';

// DM Serif Display: weight 400 only as specified, latin subset only
const dmSerif = DM_Serif_Display({
  subsets: ['latin'],
  weight: '400',
  style: 'normal',
  variable: '--font-display',
  display: 'swap',
});

// DM Sans: body typeface
const dmSans = DM_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '700'],
  variable: '--font-body',
  display: 'swap',
});

export async function generateMetadata(): Promise<Metadata> {
  let faviconUrl: string | undefined = undefined;
  let ogImageUrl: string | undefined = undefined;
  const settings = await getSiteSettings();

  try {
    const siteSettings = await prisma.siteSetting.findMany({
      where: { key: { in: ['site_favicon_url', 'site_og_image_url'] } },
    });
    siteSettings.forEach((s) => {
      if (s.key === 'site_favicon_url' && s.value) faviconUrl = s.value;
      if (s.key === 'site_og_image_url' && s.value) ogImageUrl = s.value;
    });
  } catch {}

  return {
    title: 'Akira Cozer: Master Armor Blueprints, Cosplay Patterns & Atelier Store',
    description: 'Creator-led cosplay armorer, costume designer, and prop-maker storefront and portfolio. Verified 1:1 true-scale fabrication standards.',
    authors: [{ name: settings.ownerName }],
    icons: faviconUrl ? { icon: faviconUrl } : undefined,
    openGraph: {
      title: 'Akira Cozer Atelier',
      description: 'Master armor blueprints, cosplay patterns, and artisan guides.',
      images: ogImageUrl ? [{ url: ogImageUrl }] : [],
    },
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const settings = await getSiteSettings();
  let navItems: NavItem[] = [];

  try {
    const rawItems = await prisma.navItem.findMany({
      where: {
        visible: true,
        location: { not: 'footer' },
      },
      orderBy: { sortOrder: 'asc' },
    });

    const itemMap = new Map<string, NavItem>();
    rawItems.forEach((item) => {
      itemMap.set(item.id, {
        id: item.id,
        label: item.label,
        href: item.href,
        parentId: item.parentId,
        sortOrder: item.sortOrder,
        visible: item.visible,
        children: [],
      });
    });

    rawItems.forEach((item) => {
      if (item.parentId && itemMap.has(item.parentId)) {
        itemMap.get(item.parentId)!.children!.push(itemMap.get(item.id)!);
      } else if (!item.parentId) {
        navItems.push(itemMap.get(item.id)!);
      }
    });
  } catch {
    navItems = [];
  }

  const navNodes: NavNode[] = navItems.map((item) => {
    return {
      id: item.id,
      label: item.label,
      href: item.href,
      soon: false, // Parent items never show "Coming soon" tag
      children: item.children?.map((sub) => {
        // "Coming soon" tag only on items that need the shop while shopEnabled=false
        // (the two Shop items, Fabric Patterns, Armour/Prop Patterns). Tutorials / Book Builds, Portfolio items and all parent items never show it.
        const isTutorialOrPortfolio = /tutorial|book build|portfolio|cosplay|commission/i.test(sub.label);
        const needsShop = !settings.shopEnabled && !isTutorialOrPortfolio && (
          sub.href.startsWith('/patterns') ||
          /patterns and templates|stl files|fabric patterns|armour\/prop patterns/i.test(sub.label)
        );
        return {
          id: sub.id,
          label: sub.label,
          href: sub.href,
          soon: needsShop,
        };
      }),
    };
  });

  const emptyDbDefaultNav: NavNode[] = [
    { id: 'nav-home', label: 'Home', href: '/' },
    { id: 'nav-shop', label: 'Shop', href: '/patterns', soon: false, children: [] },
    { id: 'nav-cat', label: 'Categories', href: '/patterns', soon: false, children: [] },
    { id: 'nav-portfolio', label: 'Portfolio', href: '/portfolio', soon: false, children: [] },
    { id: 'nav-featured', label: 'Featured', href: '/featured', soon: false },
    { id: 'nav-contact', label: 'Contact', href: '/contact', soon: false },
  ];

  const finalNavNodes = navNodes.length > 0 ? navNodes : emptyDbDefaultNav;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'Akira Cozer Atelier',
    url: 'https://akiracozer.com',
    email: settings.contactEmail,
    author: {
      '@type': 'Person',
      name: settings.ownerName,
      email: settings.contactEmail,
    },
    creator: {
      '@type': 'Person',
      name: settings.creatorName,
      url: settings.creatorUrl,
    },
  };

  return (
    <html lang="en" className={`${dmSerif.variable} ${dmSans.variable}`}>
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body className="bg-paper text-ink min-h-[100dvh] flex flex-col font-body">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[9999] focus:px-4 focus:py-2 focus:bg-brand-red focus:text-white focus:font-bold focus:shadow-lg focus:outline-none"
        >
          Skip to main content
        </a>
        <CartProvider>
          <SiteHeader
            logo="akiracozer.com"
            nav={finalNavNodes}
            soonLabel={settings.shopComingSoonText && settings.shopComingSoonText.length <= 20 ? settings.shopComingSoonText : 'Coming soon'}
            cartCount={settings.shopEnabled ? 0 : null}
            accountHref="/login"
          />
          {children}
          <Footer />
          {settings.shopEnabled && <CartDrawer />}
        </CartProvider>
      </body>
    </html>
  );
}
