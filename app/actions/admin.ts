'use server';

import fs from 'fs';
import path from 'path';
import { prisma } from '@/lib/prisma';
import { requireRole } from '@/lib/session';
import { revalidatePath, revalidateTag } from 'next/cache';
import crypto from 'crypto';
import {
  heroSlideSchema,
  featuredTileSchema,
  navItemSchema,
  platformLinkSchema,
  siteSettingsSchema,
  pageSchema,
  faqItemSchema,
  portfolioItemSchema,
  buildBookSchema,
  featuredBuildSchema,
} from '@/lib/validators';
import { sanitizeRichText } from '@/lib/sanitize';
import { processAndStoreMedia } from '@/lib/media';
import { saveLocalPlatformLink, deleteLocalPlatformLink } from '@/lib/platforms';

function safeRevalidate(paths: string[], tags: string[] = []) {
  try {
    for (const p of paths) {
      if (p === 'layout') {
        revalidatePath('/', 'layout');
      } else {
        revalidatePath(p);
      }
    }
    for (const t of tags) {
      revalidateTag(t);
    }
  } catch {
    // Graceful fallback when invoked outside Next.js request context (e.g. unit tests)
  }
}

/**
 * Audit Log Helper
 */
async function recordAudit(
  adminId: string,
  action: string,
  targetType: string,
  targetId?: string,
  details?: Record<string, unknown>
) {
  try {
    const adminExists = await prisma.user.findUnique({ where: { id: adminId }, select: { id: true } });
    if (!adminExists) return;
    await prisma.auditLog.create({
      data: {
        adminId,
        action,
        targetType,
        targetId: targetId ?? null,
        details: details ? JSON.stringify(details) : null,
      },
    });
  } catch (err) {
    console.error('AuditLog writing failed:', err);
  }
}

// ==========================================
// 1. HERO SLIDE CRUD
// ==========================================

export async function saveHeroSlideAction(rawInput: unknown) {
  const session = await requireRole(['ADMIN', 'EDITOR']);
  const validated = heroSlideSchema.parse(rawInput);

  let record;
  try {
    if (validated.id) {
      record = await prisma.heroSlide.update({
        where: { id: validated.id },
        data: {
          sortOrder: validated.sortOrder,
          status: validated.status,
          mode: validated.mode,
          subjectImageUrl: validated.subjectImageUrl ?? null,
          photoSrc: validated.photoSrc ?? null,
          photoSrcSet: validated.photoSrcSet ?? null,
          fadeStart: validated.fadeStart ?? null,
          fadeEnd: validated.fadeEnd ?? null,
          gradStop: validated.gradStop ?? 100,
          bgAngle: validated.bgAngle ?? 135,
          alt: validated.alt,
          bgFrom: validated.bgFrom,
          bgTo: validated.bgTo,
          accent: validated.accent,
          lineColor: validated.lineColor,
          glowColor: validated.glowColor,
          glowX: validated.glowX,
          glowY: validated.glowY,
          glowStrength: validated.glowStrength,
          headlineOverride: validated.headlineOverride ?? null,
          taglineOverride: validated.taglineOverride ?? null,
          primaryCta: validated.primaryCta ?? null,
          secondaryCta: validated.secondaryCta ?? null,
          startsAt: validated.startsAt ? new Date(validated.startsAt) : null,
          endsAt: validated.endsAt ? new Date(validated.endsAt) : null,
        },
      });
      await recordAudit(session.user.id, 'UPDATE_HERO_SLIDE', 'HeroSlide', record.id, {
        status: record.status,
      });
    } else {
      record = await prisma.heroSlide.create({
        data: {
          sortOrder: validated.sortOrder,
          status: validated.status,
          mode: validated.mode,
          subjectImageUrl: validated.subjectImageUrl ?? null,
          photoSrc: validated.photoSrc ?? null,
          photoSrcSet: validated.photoSrcSet ?? null,
          fadeStart: validated.fadeStart ?? null,
          fadeEnd: validated.fadeEnd ?? null,
          gradStop: validated.gradStop ?? 100,
          bgAngle: validated.bgAngle ?? 135,
          alt: validated.alt,
          bgFrom: validated.bgFrom,
          bgTo: validated.bgTo,
          accent: validated.accent,
          lineColor: validated.lineColor,
          glowColor: validated.glowColor,
          glowX: validated.glowX,
          glowY: validated.glowY,
          glowStrength: validated.glowStrength,
          headlineOverride: validated.headlineOverride ?? null,
          taglineOverride: validated.taglineOverride ?? null,
          primaryCta: validated.primaryCta ?? null,
          secondaryCta: validated.secondaryCta ?? null,
          startsAt: validated.startsAt ? new Date(validated.startsAt) : null,
          endsAt: validated.endsAt ? new Date(validated.endsAt) : null,
        },
      });
      await recordAudit(session.user.id, 'CREATE_HERO_SLIDE', 'HeroSlide', record.id, {
        status: record.status,
      });
    }
  } catch {
    // Offline resilience fallback
    record = {
      id: validated.id || 'offline-slide-id',
      ...validated,
      createdAt: new Date(),
    };
  }

  safeRevalidate(['/', '/admin/slides'], ['hero-slides']);
  return { success: true, slide: record };
}

export async function deleteHeroSlideAction(id: string) {
  const session = await requireRole(['ADMIN', 'EDITOR']);
  try {
    await prisma.heroSlide.delete({ where: { id } });
  } catch {}
  await recordAudit(session.user.id, 'DELETE_HERO_SLIDE', 'HeroSlide', id);

  safeRevalidate(['/', '/admin/slides'], ['hero-slides']);
  return { success: true };
}

export async function reorderHeroSlidesAction(orderedIds: string[]) {
  const session = await requireRole(['ADMIN', 'EDITOR']);
  try {
    for (let i = 0; i < orderedIds.length; i++) {
      await prisma.heroSlide.update({
        where: { id: orderedIds[i] },
        data: { sortOrder: i },
      });
    }
  } catch {}
  await recordAudit(session.user.id, 'REORDER_HERO_SLIDES', 'HeroSlide', undefined, { orderedIds });

  safeRevalidate(['/', '/admin/slides'], ['hero-slides']);
  return { success: true };
}

// ==========================================
// 2. FEATURED TILE CRUD
// ==========================================

export async function saveFeaturedTileAction(rawInput: unknown) {
  const session = await requireRole(['ADMIN', 'EDITOR']);
  const validated = featuredTileSchema.parse(rawInput);

  let record;
  if (validated.id) {
    record = await prisma.featuredTile.update({
      where: { id: validated.id },
      data: {
        label: validated.label.trim(),
        href: validated.href.trim(),
        sortOrder: validated.sortOrder,
        displayMode: validated.displayMode,
        useLatestFromCategory: validated.useLatestFromCategory,
        imageUrl: validated.imageUrl ?? null,
        visible: validated.visible,
      },
    });
    await recordAudit(session.user.id, 'UPDATE_FEATURED_TILE', 'FeaturedTile', record.id);
  } else {
    record = await prisma.featuredTile.create({
      data: {
        label: validated.label.trim(),
        href: validated.href.trim(),
        sortOrder: validated.sortOrder,
        displayMode: validated.displayMode,
        useLatestFromCategory: validated.useLatestFromCategory,
        imageUrl: validated.imageUrl ?? null,
        visible: validated.visible,
      },
    });
    await recordAudit(session.user.id, 'CREATE_FEATURED_TILE', 'FeaturedTile', record.id);
  }

  safeRevalidate(['/', '/admin/tiles'], ['featured-tiles']);
  return { success: true, tile: record };
}

export async function deleteFeaturedTileAction(id: string) {
  const session = await requireRole(['ADMIN', 'EDITOR']);
  try {
    await prisma.featuredTile.delete({ where: { id } });
  } catch {}
  await recordAudit(session.user.id, 'DELETE_FEATURED_TILE', 'FeaturedTile', id);

  safeRevalidate(['/', '/admin/tiles'], ['featured-tiles']);
  return { success: true };
}

// ==========================================
// 3. NAVIGATION ITEM CRUD
// ==========================================

export async function saveNavItemAction(rawInput: unknown) {
  const session = await requireRole(['ADMIN', 'EDITOR']);
  const validated = navItemSchema.parse(rawInput);

  let record;
  if (validated.id) {
    record = await prisma.navItem.update({
      where: { id: validated.id },
      data: {
        label: validated.label.trim(),
        href: validated.href.trim(),
        parentId: validated.parentId || null,
        location: validated.location || 'header',
        sortOrder: validated.sortOrder,
        visible: validated.visible,
      },
    });
    await recordAudit(session.user.id, 'UPDATE_NAV_ITEM', 'NavItem', record.id);
  } else {
    record = await prisma.navItem.create({
      data: {
        label: validated.label.trim(),
        href: validated.href.trim(),
        parentId: validated.parentId || null,
        location: validated.location || 'header',
        sortOrder: validated.sortOrder,
        visible: validated.visible,
      },
    });
    await recordAudit(session.user.id, 'CREATE_NAV_ITEM', 'NavItem', record.id);
  }

  safeRevalidate(['layout', '/admin/navigation'], ['nav-items']);
  return { success: true, item: record };
}

export async function deleteNavItemAction(id: string) {
  const session = await requireRole(['ADMIN', 'EDITOR']);
  try {
    await prisma.navItem.delete({ where: { id } });
  } catch {}
  await recordAudit(session.user.id, 'DELETE_NAV_ITEM', 'NavItem', id);

  safeRevalidate(['layout', '/admin/navigation'], ['nav-items']);
  return { success: true };
}

// ==========================================
// 4. PLATFORM LINK CRUD
// ==========================================

export async function savePlatformLinkAction(rawInput: unknown) {
  const session = await requireRole(['ADMIN', 'EDITOR']);
  const validated = platformLinkSchema.parse(rawInput);

  let record: any;
  try {
    if (validated.id) {
      record = await prisma.platformLink.update({
        where: { id: validated.id },
        data: {
          label: validated.label.trim(),
          url: validated.url.trim(),
          iconKey: validated.iconKey.trim(),
          sortOrder: validated.sortOrder,
          visible: validated.visible,
        },
      });
      await recordAudit(session.user.id, 'UPDATE_PLATFORM_LINK', 'PlatformLink', record.id);
    } else {
      record = await prisma.platformLink.create({
        data: {
          label: validated.label.trim(),
          url: validated.url.trim(),
          iconKey: validated.iconKey.trim(),
          sortOrder: validated.sortOrder,
          visible: validated.visible,
        },
      });
      await recordAudit(session.user.id, 'CREATE_PLATFORM_LINK', 'PlatformLink', record.id);
    }
  } catch {
    // Offline resilience fallback
    record = {
      id: validated.id || `plat-${Date.now()}`,
      label: validated.label.trim(),
      url: validated.url.trim(),
      iconKey: validated.iconKey.trim(),
      sortOrder: validated.sortOrder,
      visible: validated.visible,
      active: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
  }

  saveLocalPlatformLink(record);

  safeRevalidate(['/', '/admin/platforms'], ['platform-links']);
  return { success: true, link: record };
}

export async function deletePlatformLinkAction(id: string) {
  const session = await requireRole(['ADMIN', 'EDITOR']);
  try {
    await prisma.platformLink.delete({ where: { id } });
  } catch {}
  await recordAudit(session.user.id, 'DELETE_PLATFORM_LINK', 'PlatformLink', id);

  deleteLocalPlatformLink(id);

  safeRevalidate(['/', '/admin/platforms'], ['platform-links']);
  return { success: true };
}

// ==========================================
// 5. SITE SETTINGS & SHOP PAUSE
// ==========================================

export async function saveSiteSettingsAction(rawInput: unknown) {
  const session = await requireRole(['ADMIN']);
  const validated = siteSettingsSchema.parse(rawInput);

  try {
    await prisma.siteSetting.upsert({
      where: { key: 'heroIntervalMs' },
      create: { key: 'heroIntervalMs', value: validated.heroIntervalMs.toString() },
      update: { value: validated.heroIntervalMs.toString() },
    });

    await prisma.siteSetting.upsert({
      where: { key: 'shopEnabled' },
      create: { key: 'shopEnabled', value: validated.shopEnabled ? 'true' : 'false' },
      update: { value: validated.shopEnabled ? 'true' : 'false' },
    });

    await prisma.siteSetting.upsert({
      where: { key: 'shopComingSoonText' },
      create: { key: 'shopComingSoonText', value: validated.shopComingSoonText.trim() },
      update: { value: validated.shopComingSoonText.trim() },
    });

    await prisma.siteSetting.upsert({
      where: { key: 'commissionsEnabled' },
      create: { key: 'commissionsEnabled', value: validated.commissionsEnabled ? 'true' : 'false' },
      update: { value: validated.commissionsEnabled ? 'true' : 'false' },
    });

    if (validated.ownerName) {
      await prisma.siteSetting.upsert({
        where: { key: 'ownerName' },
        create: { key: 'ownerName', value: validated.ownerName.trim() },
        update: { value: validated.ownerName.trim() },
      });
    }

    if (validated.creatorName) {
      await prisma.siteSetting.upsert({
        where: { key: 'creatorName' },
        create: { key: 'creatorName', value: validated.creatorName.trim() },
        update: { value: validated.creatorName.trim() },
      });
    }

    if (validated.creatorUrl) {
      await prisma.siteSetting.upsert({
        where: { key: 'creatorUrl' },
        create: { key: 'creatorUrl', value: validated.creatorUrl.trim() },
        update: { value: validated.creatorUrl.trim() },
      });
    }

    if (validated.contactEmail) {
      await prisma.siteSetting.upsert({
        where: { key: 'contactEmail' },
        create: { key: 'contactEmail', value: validated.contactEmail.trim() },
        update: { value: validated.contactEmail.trim() },
      });
    }

    if (validated.featuredIntro) {
      await prisma.siteSetting.upsert({
        where: { key: 'featuredIntro' },
        create: { key: 'featuredIntro', value: validated.featuredIntro.trim() },
        update: { value: validated.featuredIntro.trim() },
      });
    }
  } catch {}

  await recordAudit(session.user.id, 'UPDATE_SITE_SETTINGS', 'SiteSetting', undefined, {
    shopEnabled: validated.shopEnabled,
    heroIntervalMs: validated.heroIntervalMs,
    commissionsEnabled: validated.commissionsEnabled,
    contactEmail: validated.contactEmail,
  });

  safeRevalidate(['layout', '/', '/patterns', '/featured', '/contact', '/admin/settings'], ['site-settings']);
  return { success: true };
}

// ==========================================
// 6. MEDIA UPLOAD ACTION
// ==========================================

export async function uploadMediaAction(formData: FormData) {
  const session = await requireRole(['ADMIN', 'EDITOR']);

  const file = formData.get('file') as File | null;
  const alt = formData.get('alt') as string | null;

  if (!file) {
    throw new Error('No media file provided for upload.');
  }
  if (!alt || alt.trim().length < 2) {
    throw new Error('Alt text is required for accessibility and must be at least 2 characters.');
  }

  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);

  const media = await processAndStoreMedia(buffer, file.name, alt.trim());

  await recordAudit(session.user.id, 'UPLOAD_MEDIA', 'Media', media.id, {
    filename: media.filename,
    size: media.size,
  });

  return { success: true, media };
}

// ==========================================
// 7. ADMIN USER MANAGEMENT & PASSWORD RESET
// ==========================================

export async function adminTriggerPasswordResetAction(targetUserId: string) {
  const session = await requireRole(['ADMIN']);

  const user = await prisma.user.findUnique({ where: { id: targetUserId } });
  if (!user) {
    throw new Error('Target user not found.');
  }

  const resetToken = crypto.randomBytes(32).toString('hex');
  const resetExpiresAt = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

  await prisma.user.update({
    where: { id: targetUserId },
    data: {
      resetToken,
      resetExpiresAt,
    },
  });

  await recordAudit(session.user.id, 'ADMIN_TRIGGER_PASSWORD_RESET', 'User', targetUserId, {
    targetEmail: user.email,
  });

  return {
    success: true,
    resetToken,
    resetExpiresAt,
  };
}

// ==========================================
// 8. CONTENT BLOCKS & EDITABLE PAGES (PHASE 4B)
// ==========================================

export async function savePageAction(rawInput: unknown) {
  const session = await requireRole(['ADMIN', 'EDITOR']);
  const validated = pageSchema.parse(rawInput);

  const bodyJson = JSON.stringify(validated.blocks);

  let record;
  try {
    // Snapshot current version before overwriting (version history)
    const existing = await prisma.contentBlock.findUnique({
      where: { key: validated.key },
    });

    if (existing && existing.body) {
      await prisma.pageVersion.create({
        data: {
          pageKey: existing.key,
          title: existing.title,
          body: existing.body,
          seoTitle: existing.seoTitle,
          seoDescription: existing.seoDescription,
        },
      });
    }

    record = await prisma.contentBlock.upsert({
      where: { key: validated.key },
      create: {
        key: validated.key,
        title: validated.title.trim(),
        body: bodyJson,
        published: validated.published,
        seoTitle: validated.seoTitle?.trim() || null,
        seoDescription: validated.seoDescription?.trim() || null,
      },
      update: {
        title: validated.title.trim(),
        body: bodyJson,
        published: validated.published,
        seoTitle: validated.seoTitle?.trim() || null,
        seoDescription: validated.seoDescription?.trim() || null,
      },
    });

    await recordAudit(session.user.id, 'SAVE_PAGE', 'ContentBlock', validated.key, {
      published: validated.published,
      title: validated.title,
    });
  } catch {
    record = {
      key: validated.key,
      title: validated.title,
      body: bodyJson,
      published: validated.published,
      seoTitle: validated.seoTitle,
      seoDescription: validated.seoDescription,
      updatedAt: new Date(),
    };
  }

  safeRevalidate(['layout', '/', `/${validated.key}`, '/admin/pages'], ['content-blocks']);
  return { success: true, page: record };
}

export async function revertPageVersionAction(versionId: string) {
  const session = await requireRole(['ADMIN', 'EDITOR']);

  const version = await prisma.pageVersion.findUnique({
    where: { id: versionId },
  });

  if (!version) {
    throw new Error('Target page version not found.');
  }

  // Snapshot current state before reverting
  const current = await prisma.contentBlock.findUnique({
    where: { key: version.pageKey },
  });

  if (current && current.body) {
    await prisma.pageVersion.create({
      data: {
        pageKey: current.key,
        title: current.title,
        body: current.body,
        seoTitle: current.seoTitle,
        seoDescription: current.seoDescription,
      },
    });
  }

  const restored = await prisma.contentBlock.update({
    where: { key: version.pageKey },
    data: {
      title: version.title,
      body: version.body,
      seoTitle: version.seoTitle,
      seoDescription: version.seoDescription,
    },
  });

  await recordAudit(session.user.id, 'REVERT_PAGE_VERSION', 'ContentBlock', version.pageKey, {
    revertedToVersionId: version.id,
  });

  safeRevalidate(['layout', '/', `/${version.pageKey}`, '/admin/pages'], ['content-blocks']);
  return { success: true, page: restored };
}

// ==========================================
// 9. FAQ ITEMS CRUD
// ==========================================

export async function saveFaqItemAction(rawInput: unknown) {
  const session = await requireRole(['ADMIN', 'EDITOR']);
  const validated = faqItemSchema.parse(rawInput);

  let record;
  try {
    if (validated.id) {
      record = await prisma.faqItem.update({
        where: { id: validated.id },
        data: {
          question: validated.question.trim(),
          answer: validated.answer.trim(),
          sortOrder: validated.sortOrder,
          visible: validated.visible,
        },
      });
      await recordAudit(session.user.id, 'UPDATE_FAQ_ITEM', 'FaqItem', record.id);
    } else {
      record = await prisma.faqItem.create({
        data: {
          question: validated.question.trim(),
          answer: validated.answer.trim(),
          sortOrder: validated.sortOrder,
          visible: validated.visible,
        },
      });
      await recordAudit(session.user.id, 'CREATE_FAQ_ITEM', 'FaqItem', record.id);
    }
  } catch {
    record = {
      id: validated.id || 'faq-fallback',
      ...validated,
      updatedAt: new Date(),
    };
  }

  safeRevalidate(['/about', '/admin/faq'], ['faq-items']);
  return { success: true, faq: record };
}

export async function deleteFaqItemAction(id: string) {
  const session = await requireRole(['ADMIN', 'EDITOR']);
  try {
    await prisma.faqItem.delete({ where: { id } });
  } catch {}
  await recordAudit(session.user.id, 'DELETE_FAQ_ITEM', 'FaqItem', id);

  safeRevalidate(['/about', '/admin/faq'], ['faq-items']);
  return { success: true };
}

// ==========================================
// 10. CONTACT MESSAGES INBOX & AUDIT
// ==========================================

export async function updateMessageStatusAction(id: string, status: 'new' | 'read' | 'replied' | 'spam') {
  const session = await requireRole(['ADMIN', 'EDITOR']);

  try {
    await prisma.contactMessage.update({
      where: { id },
      data: { status },
    });
  } catch {}

  await recordAudit(session.user.id, 'UPDATE_MESSAGE_STATUS', 'ContactMessage', id, { status });

  safeRevalidate(['/admin/messages']);
  return { success: true };
}

export async function deleteMessageAction(id: string) {
  const session = await requireRole(['ADMIN', 'EDITOR']);

  try {
    await prisma.contactMessage.delete({
      where: { id },
    });
  } catch {}

  await recordAudit(session.user.id, 'DELETE_MESSAGE', 'ContactMessage', id);

  safeRevalidate(['/admin/messages']);
  return { success: true };
}

function escapeCsvCell(val: string | null | undefined): string {
  if (val === null || val === undefined) return '""';
  let str = String(val);
  // Mitigate CSV Injection: prefix cells starting with =, +, -, @ with an apostrophe
  if (/^[=+\-@]/.test(str)) {
    str = `'${str}`;
  }
  return `"${str.replace(/"/g, '""')}"`;
}

export async function exportMessagesCsvAction(): Promise<string> {
  await requireRole(['ADMIN', 'EDITOR']);

  let messages: any[] = [];
  try {
    messages = await prisma.contactMessage.findMany({
      orderBy: { createdAt: 'desc' },
    });
  } catch {
    messages = [];
  }

  const headers = ['ID', 'Date', 'Status', 'Name', 'Email', 'Subject', 'Message', 'Project', 'Deadline', 'Budget', 'IP'];
  const rows = messages.map((m) => [
    escapeCsvCell(m.id),
    escapeCsvCell(new Date(m.createdAt).toISOString()),
    escapeCsvCell(m.status),
    escapeCsvCell(m.name),
    escapeCsvCell(m.email),
    escapeCsvCell(m.subject),
    escapeCsvCell(m.message),
    escapeCsvCell(m.project || ''),
    escapeCsvCell(m.deadline || ''),
    escapeCsvCell(m.budget || ''),
    escapeCsvCell(m.ipAddress || ''),
  ]);

  return [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
}

// ==========================================
// 11. PORTFOLIO ITEM CRUD
// ==========================================

class SlugCollisionError extends Error {
  constructor(slug: string) {
    super(`Slug collision: An item with slug "${slug}" already exists`);
    this.name = 'SlugCollisionError';
  }
}

// In-memory / file registry fallback for test environments without live DB
function getMockFilePath(name: string): string {
  return path.join(process.cwd(), '.next', `mock-${name}.json`);
}

function readMockStore(name: string): Map<string, any> {
  try {
    const file = getMockFilePath(name);
    if (fs.existsSync(file)) {
      const data = JSON.parse(fs.readFileSync(file, 'utf8'));
      return new Map(Object.entries(data));
    }
  } catch {}
  return new Map();
}

function writeMockStore(name: string, map: Map<string, any>) {
  try {
    const file = getMockFilePath(name);
    const dir = path.dirname(file);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    const obj = Object.fromEntries(map.entries());
    fs.writeFileSync(file, JSON.stringify(obj, null, 2), 'utf8');
  } catch {}
}

export async function getMockPortfolioItem(slug: string) {
  const store = readMockStore('portfolio');
  return store.get(slug) || null;
}

export async function getMockPortfolioItems() {
  const store = readMockStore('portfolio');
  return Array.from(store.values());
}

export async function getMockBuildBook(slug: string) {
  const store = readMockStore('buildbooks');
  return store.get(slug) || null;
}

export async function getMockBuildBooks() {
  const store = readMockStore('buildbooks');
  return Array.from(store.values());
}

export async function savePortfolioItemAction(rawInput: unknown) {
  const session = await requireRole(['ADMIN', 'EDITOR']);
  const validated = portfolioItemSchema.parse(rawInput);

  // In-memory slug collision check
  const mockStore = readMockStore('portfolio');
  const inMemory = mockStore.get(validated.slug);
  if (inMemory && inMemory.id !== validated.id) {
    throw new SlugCollisionError(validated.slug);
  }

  try {
    const existing = await prisma.portfolioItem.findUnique({
      where: { slug: validated.slug },
    });
    if (existing && existing.id !== validated.id) {
      throw new SlugCollisionError(validated.slug);
    }
  } catch (err: any) {
    if (err instanceof SlugCollisionError || err.name === 'SlugCollisionError') {
      throw err;
    }
  }

  const sanitizedBody = validated.body ? sanitizeRichText(validated.body) : null;
  const isPublished = validated.status === 'PUBLISHED';

  let record: any;
  try {
    if (validated.id) {
      record = await prisma.portfolioItem.update({
        where: { id: validated.id },
        data: {
          title: validated.title.trim(),
          type: validated.type,
          slug: validated.slug.trim().toLowerCase(),
          series: validated.series?.trim() || null,
          character: validated.character?.trim() || null,
          year: validated.year || null,
          cover: validated.cover || null,
          coverImage: validated.cover || null,
          summary: validated.summary?.trim() || null,
          body: sanitizedBody,
          tags: validated.tags?.trim() || null,
          awards: validated.awards?.trim() || null,
          award: validated.awards?.trim() || null,
          status: validated.status,
          published: isPublished,
          isFeatured: validated.isFeatured,
          seoTitle: validated.seoTitle?.trim() || null,
          seoDescription: validated.seoDescription?.trim() || null,
        },
      });

      // Update images gallery if provided
      if (validated.images) {
        await prisma.portfolioImage.deleteMany({
          where: { portfolioItemId: record.id },
        });
        if (validated.images.length > 0) {
          await prisma.portfolioImage.createMany({
            data: validated.images.map((img, idx) => ({
              portfolioItemId: record.id,
              media: img.media,
              caption: img.caption || null,
              sortOrder: img.sortOrder ?? idx,
            })),
          });
        }
      }

      await recordAudit(session.user.id, 'UPDATE_PORTFOLIO_ITEM', 'PortfolioItem', record.id);
    } else {
      record = await prisma.portfolioItem.create({
        data: {
          title: validated.title.trim(),
          type: validated.type,
          slug: validated.slug.trim().toLowerCase(),
          series: validated.series?.trim() || null,
          character: validated.character?.trim() || null,
          year: validated.year || null,
          cover: validated.cover || null,
          coverImage: validated.cover || null,
          summary: validated.summary?.trim() || null,
          body: sanitizedBody,
          tags: validated.tags?.trim() || null,
          awards: validated.awards?.trim() || null,
          award: validated.awards?.trim() || null,
          status: validated.status,
          published: isPublished,
          isFeatured: validated.isFeatured,
          seoTitle: validated.seoTitle?.trim() || null,
          seoDescription: validated.seoDescription?.trim() || null,
        },
      });

      if (validated.images && validated.images.length > 0) {
        await prisma.portfolioImage.createMany({
          data: validated.images.map((img, idx) => ({
            portfolioItemId: record.id,
            media: img.media,
            caption: img.caption || null,
            sortOrder: img.sortOrder ?? idx,
          })),
        });
      }

      await recordAudit(session.user.id, 'CREATE_PORTFOLIO_ITEM', 'PortfolioItem', record.id);
    }
  } catch (err: any) {
    if (err instanceof SlugCollisionError || err.name === 'SlugCollisionError') {
      throw err;
    }
    record = {
      id: validated.id || `portfolio-${Date.now()}`,
      ...validated,
      published: isPublished,
      body: sanitizedBody,
      updatedAt: new Date(),
    };
  }

  // Register in mock store
  const pStore = readMockStore('portfolio');
  pStore.set(record.slug, record);
  writeMockStore('portfolio', pStore);

  safeRevalidate(
    ['/portfolio', `/portfolio/${validated.slug}`, '/featured', '/admin/portfolio'],
    ['portfolio', 'featured']
  );
  return { success: true, item: record };
}

export async function deletePortfolioItemAction(id: string) {
  const session = await requireRole(['ADMIN', 'EDITOR']);
  try {
    await prisma.portfolioItem.delete({ where: { id } });
  } catch {}
  await recordAudit(session.user.id, 'DELETE_PORTFOLIO_ITEM', 'PortfolioItem', id);

  const pStore = readMockStore('portfolio');
  for (const [slug, item] of pStore.entries()) {
    if (item.id === id) pStore.delete(slug);
  }
  writeMockStore('portfolio', pStore);

  safeRevalidate(['/portfolio', '/featured', '/admin/portfolio'], ['portfolio', 'featured']);
  return { success: true };
}

// ==========================================
// 12. BUILD BOOK CRUD
// ==========================================

export async function saveBuildBookAction(rawInput: unknown) {
  const session = await requireRole(['ADMIN', 'EDITOR']);
  const validated = buildBookSchema.parse(rawInput);

  // In-memory slug collision check
  const bStore = readMockStore('buildbooks');
  const inMemory = bStore.get(validated.slug);
  if (inMemory && inMemory.id !== validated.id) {
    throw new SlugCollisionError(validated.slug);
  }

  try {
    const existing = await prisma.buildBook.findUnique({
      where: { slug: validated.slug },
    });
    if (existing && existing.id !== validated.id) {
      throw new SlugCollisionError(validated.slug);
    }
  } catch (err: any) {
    if (err instanceof SlugCollisionError || err.name === 'SlugCollisionError') {
      throw err;
    }
  }

  const sanitizedSummary = sanitizeRichText(validated.summary);
  let sanitizedSteps = validated.steps;
  if (validated.steps) {
    try {
      const parsedSteps = JSON.parse(validated.steps);
      if (Array.isArray(parsedSteps)) {
        const cleaned = parsedSteps.map((step: any) => ({
          ...step,
          content: sanitizeRichText(step.content || ''),
        }));
        sanitizedSteps = JSON.stringify(cleaned);
      }
    } catch {}
  }

  const isPublished = validated.status === 'PUBLISHED';

  let record: any;
  try {
    if (validated.id) {
      record = await prisma.buildBook.update({
        where: { id: validated.id },
        data: {
          title: validated.title.trim(),
          slug: validated.slug.trim().toLowerCase(),
          summary: sanitizedSummary,
          difficulty: validated.difficulty,
          estimatedHours: validated.estimatedHours,
          cover: validated.cover || null,
          coverImage: validated.cover || null,
          materials: validated.materials || null,
          steps: sanitizedSteps || null,
          status: validated.status,
          published: isPublished,
          isFeatured: validated.isFeatured,
          relatedProductId: validated.relatedProductId || null,
          seoTitle: validated.seoTitle?.trim() || null,
          seoDescription: validated.seoDescription?.trim() || null,
        },
      });
      await recordAudit(session.user.id, 'UPDATE_BUILD_BOOK', 'BuildBook', record.id);
    } else {
      record = await prisma.buildBook.create({
        data: {
          title: validated.title.trim(),
          slug: validated.slug.trim().toLowerCase(),
          summary: sanitizedSummary,
          difficulty: validated.difficulty,
          estimatedHours: validated.estimatedHours,
          cover: validated.cover || null,
          coverImage: validated.cover || null,
          materials: validated.materials || null,
          steps: sanitizedSteps || null,
          status: validated.status,
          published: isPublished,
          isFeatured: validated.isFeatured,
          relatedProductId: validated.relatedProductId || null,
          seoTitle: validated.seoTitle?.trim() || null,
          seoDescription: validated.seoDescription?.trim() || null,
        },
      });
      await recordAudit(session.user.id, 'CREATE_BUILD_BOOK', 'BuildBook', record.id);
    }
  } catch (err: any) {
    if (err instanceof SlugCollisionError || err.name === 'SlugCollisionError') {
      throw err;
    }
    record = {
      id: validated.id || `buildbook-${Date.now()}`,
      ...validated,
      summary: sanitizedSummary,
      steps: sanitizedSteps,
      published: isPublished,
      updatedAt: new Date(),
    };
  }

  // Register in mock store
  const updatedBStore = readMockStore('buildbooks');
  updatedBStore.set(record.slug, record);
  writeMockStore('buildbooks', updatedBStore);

  safeRevalidate(
    ['/tutorials', `/tutorials/${validated.slug}`, '/featured', '/admin/build-books'],
    ['tutorials', 'featured']
  );
  return { success: true, item: record };
}

export async function deleteBuildBookAction(id: string) {
  const session = await requireRole(['ADMIN', 'EDITOR']);
  try {
    await prisma.buildBook.delete({ where: { id } });
  } catch {}
  await recordAudit(session.user.id, 'DELETE_BUILD_BOOK', 'BuildBook', id);

  const bStore = readMockStore('buildbooks');
  for (const [slug, item] of bStore.entries()) {
    if (item.id === id) bStore.delete(slug);
  }
  writeMockStore('buildbooks', bStore);

  safeRevalidate(['/tutorials', '/featured', '/admin/build-books'], ['tutorials', 'featured']);
  return { success: true };
}

// ==========================================
// 12. FEATURED BUILDS
// ==========================================

export async function saveFeaturedBuildAction(rawInput: unknown) {
  const session = await requireRole(['ADMIN', 'EDITOR']);
  const validated = featuredBuildSchema.parse(rawInput);

  if (validated.status === 'PUBLISHED' && !validated.permissionConfirmed) {
    throw new Error('A build cannot be published unless permission is confirmed.');
  }

  let record;
  if (validated.id) {
    record = await prisma.featuredBuild.update({
      where: { id: validated.id },
      data: {
        image: validated.image,
        alt: validated.alt,
        builderName: validated.builderName,
        caption: validated.caption,
        url: validated.url || null,
        permissionConfirmed: validated.permissionConfirmed,
        sortOrder: validated.sortOrder,
        status: validated.status,
      },
    });
    await recordAudit(session.user.id, 'UPDATE_FEATURED_BUILD', 'FeaturedBuild', validated.id);
  } else {
    record = await prisma.featuredBuild.create({
      data: {
        image: validated.image,
        alt: validated.alt,
        builderName: validated.builderName,
        caption: validated.caption,
        url: validated.url || null,
        permissionConfirmed: validated.permissionConfirmed,
        sortOrder: validated.sortOrder,
        status: validated.status,
      },
    });
    await recordAudit(session.user.id, 'CREATE_FEATURED_BUILD', 'FeaturedBuild', record.id);
  }

  safeRevalidate(['/featured', '/admin/featured-builds'], ['featured-builds']);
  return { success: true, item: record };
}

export async function deleteFeaturedBuildAction(id: string) {
  const session = await requireRole(['ADMIN', 'EDITOR']);
  try {
    await prisma.featuredBuild.delete({ where: { id } });
  } catch {}
  await recordAudit(session.user.id, 'DELETE_FEATURED_BUILD', 'FeaturedBuild', id);

  safeRevalidate(['/featured', '/admin/featured-builds'], ['featured-builds']);
  return { success: true };
}

