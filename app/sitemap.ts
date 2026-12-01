import { MetadataRoute } from 'next';
import { prisma } from '@/lib/prisma';
import { getSiteSettings } from '@/lib/settings';
import { getMockPortfolioItems, getMockBuildBooks } from '@/app/actions/admin';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://akiracozer.com';
  const settings = await getSiteSettings();

  const entries: MetadataRoute.Sitemap = [
    {
      url: `${baseUrl}/`,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 1.0,
    },
    {
      url: `${baseUrl}/contact`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.6,
    },
  ];

  // 1. Content Blocks (About, Terms, Privacy, Refunds, License)
  try {
    const blocks = await prisma.contentBlock.findMany({
      where: { published: true },
    });

    for (const b of blocks) {
      if (!b.body || b.body.trim() === '' || b.body === '[]') continue;
      if (['refunds', 'license'].includes(b.key) && !settings.shopEnabled) continue;
      entries.push({
        url: `${baseUrl}/${b.key}`,
        lastModified: b.updatedAt || new Date(),
        changeFrequency: 'monthly',
        priority: 0.5,
      });
    }
  } catch {
    // DB offline
  }

    // 2. Published Portfolio Items
    let portfolioItems: any[] = [];
    try {
      portfolioItems = await prisma.portfolioItem.findMany({
        where: {
          OR: [{ status: 'PUBLISHED' }, { published: true }],
        },
      });
    } catch {
      portfolioItems = [];
    }

    const mockPortfolio = (await getMockPortfolioItems()).filter((i) => i.status === 'PUBLISHED' || i.published);
    const combinedPortfolio = [
      ...portfolioItems,
      ...mockPortfolio.filter((m) => !portfolioItems.some((p) => p.slug === m.slug)),
    ];

    if (combinedPortfolio.length > 0) {
      entries.push({
        url: `${baseUrl}/portfolio`,
        lastModified: new Date(),
        changeFrequency: 'weekly',
        priority: 0.8,
      });

      for (const item of combinedPortfolio) {
        entries.push({
          url: `${baseUrl}/portfolio/${item.slug}`,
          lastModified: item.updatedAt ? new Date(item.updatedAt) : new Date(),
          changeFrequency: 'monthly',
          priority: 0.7,
        });
      }
    }

    // 3. Published Build Books
    let buildBooks: any[] = [];
    try {
      buildBooks = await prisma.buildBook.findMany({
        where: {
          OR: [{ status: 'PUBLISHED' }, { published: true }],
        },
      });
    } catch {
      buildBooks = [];
    }

    const mockBooks = (await getMockBuildBooks()).filter((b) => b.status === 'PUBLISHED' || b.published);
    const combinedBooks = [
      ...buildBooks,
      ...mockBooks.filter((m) => !buildBooks.some((b) => b.slug === m.slug)),
    ];

    if (combinedBooks.length > 0) {
      entries.push({
        url: `${baseUrl}/tutorials`,
        lastModified: new Date(),
        changeFrequency: 'weekly',
        priority: 0.8,
      });

      for (const book of combinedBooks) {
        entries.push({
          url: `${baseUrl}/tutorials/${book.slug}`,
          lastModified: book.updatedAt ? new Date(book.updatedAt) : new Date(),
          changeFrequency: 'monthly',
          priority: 0.7,
        });
      }
    }

    // 4. Featured Page (only if featured items exist)
    const featuredCount =
      combinedPortfolio.filter((i) => i.isFeatured).length +
      combinedBooks.filter((b) => b.isFeatured).length;

    if (featuredCount > 0) {
      entries.push({
        url: `${baseUrl}/featured`,
        lastModified: new Date(),
        changeFrequency: 'weekly',
        priority: 0.8,
      });
    }

    // 5. Shop / Patterns (only if shopEnabled is true)
    if (settings.shopEnabled) {
      entries.push({
        url: `${baseUrl}/patterns`,
        lastModified: new Date(),
        changeFrequency: 'weekly',
        priority: 0.9,
      });
    }

  return entries;
}
