import React, { ReactNode } from 'react';
import { prisma } from '@/lib/prisma';
import { getSiteSettings } from '@/lib/settings';
import { heroSlideSchema } from '@/lib/validators';
import { HeroActions } from '@/components/landing/HeroActions';
import type { HeroSlide as LandingHeroSlide } from '@/components/landing/types';
import { PlatformLink } from '@/types';

export type HeroProps = {
  slides: LandingHeroSlide[];
  title: string;
  tagline: string[];
  intervalMs: number;
  actions: ReactNode;
  shopEnabled?: boolean;
};

export async function getHeroProps(): Promise<HeroProps> {
  const siteSettings = await getSiteSettings();
  let rawSlides: any[] = [];
  let platformLinks: PlatformLink[] = [];

  try {
    rawSlides = await prisma.heroSlide.findMany({
      where: { status: 'PUBLISHED' },
      orderBy: { sortOrder: 'asc' },
    });

    platformLinks = await prisma.platformLink.findMany({
      where: { visible: true, active: true },
      orderBy: { sortOrder: 'asc' },
    });
  } catch {
    rawSlides = [];
    platformLinks = [];
  }

  const slides: LandingHeroSlide[] = rawSlides
    .map((raw) => {
      try {
        const v = heroSlideSchema.parse(raw);
        const isSlide1 = raw.id === 'slide-1' || (raw as any).sortOrder === 1;
        const isSlide2 = raw.id === 'slide-2' || (raw as any).sortOrder === 2;
        return {
          id: v.id || raw.id,
          bgFrom: v.bgFrom,
          bgTo: v.bgTo,
          bgAngle: (raw as any).bgAngle ?? 135,
          glowColor: v.glowColor,
          glowX: v.glowX,
          glowY: v.glowY,
          glowStrength: v.glowStrength <= 1 ? Math.round(v.glowStrength * 100) : v.glowStrength,
          bgImageSrc: (raw as any).bgImageUrl || (raw as any).fullImageUrl || null,
          mode: v.mode,
          photoSrc: (raw as any).photoSrc || (v as any).photoSrc || null,
          photoSrcSet: (raw as any).photoSrcSet || null,
          fadeStart: (raw as any).fadeStart ?? (v as any).fadeStart ?? null,
          fadeEnd: (raw as any).fadeEnd ?? (v as any).fadeEnd ?? null,
          gradStop: (raw as any).gradStop ?? (v as any).gradStop ?? 100,
          imageSrc: isSlide1 ? '/uploads/slide-1_1280w.webp' : (v.subjectImageUrl || (raw as any).imageSrc || undefined),
          imageSrcSet: isSlide1
            ? '/uploads/slide-1_1280w.webp 1280w, /uploads/slide-1_1600w.webp 1600w, /uploads/slide-1_2000w.webp 2000w'
            : (raw as any).imageSrcSet || undefined,
          avifSrcSet: isSlide1
            ? '/uploads/slide-1_1280w.avif 1280w, /uploads/slide-1_1600w.avif 1600w, /uploads/slide-1_2000w.avif 2000w'
            : undefined,
          alt: v.alt,
          rise: (raw as any).rise ?? (isSlide2 ? 79 : 68),
          scale: (raw as any).scale ?? (isSlide2 ? 1 : 1.15),
          offsetX: (raw as any).offsetX ?? 0,
          offsetY: (raw as any).offsetY ?? 0,
          visibleLeftPct: (raw as any).visibleLeftPct ?? 0,
          accent: v.accent,
          lineColor: (v as any).lineColor || (raw as any).lineColor || 'rgba(255, 255, 255, 0.45)',
        } as LandingHeroSlide;
      } catch {
        return null;
      }
    })
    .filter((s): s is LandingHeroSlide => s !== null);

  return {
    slides,
    title: 'AKIRA COZER',
    tagline: siteSettings.heroTagline || ['Cosplay', 'Designing', 'Propmaking'],
    intervalMs: siteSettings.heroIntervalMs || 10000,
    actions: (
      <HeroActions
        platformLinks={platformLinks}
        shopEnabled={siteSettings.shopEnabled}
      />
    ),
    shopEnabled: siteSettings.shopEnabled,
  };
}
