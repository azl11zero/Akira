import React from 'react';
import { HeroStage } from '@/components/landing/HeroStage';
import { FeaturedPosts } from '@/components/landing/FeaturedPosts';
import type { FeaturedTile as LandingFeaturedTile } from '@/components/landing/types';
import Calibrator from '@/components/Calibrator';
import { prisma } from '@/lib/prisma';
import { getHeroProps } from '@/lib/hero';
import { CalcMaterial, CalcScale, FeaturedTile } from '@/types';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export const metadata = {
  title: 'Akira Cozer: Master Armor Blueprints, Cosplay Patterns & Atelier Store',
  description: 'Creator-led cosplay armorer, costume designer, and prop-maker storefront and portfolio. Verified 1:1 true-scale fabrication standards.',
  alternates: {
    canonical: 'https://akiracozer.com/',
  },
};

export default async function HomePage() {
  const heroProps = await getHeroProps();
  let materials: CalcMaterial[] = [];
  let scales: CalcScale[] = [];
  let featuredTiles: FeaturedTile[] = [];

  // Calibrator constant defaults
  let baseHeightCm = 175;
  let sheetWeightKg = 0.38;
  let baseDensityRef = 75;
  let hoursPerSheet = 7.5;

  try {
    materials = await prisma.calcMaterial.findMany({
      where: { active: true },
    });

    scales = await prisma.calcScale.findMany({
      where: { active: true },
    });

    featuredTiles = await prisma.featuredTile.findMany({
      where: { visible: true },
      orderBy: { sortOrder: 'asc' },
    });

    // Database settings for calibrator
    const settings = await prisma.siteSetting.findMany({
      where: {
        key: {
          in: [
            'calc_base_height',
            'calc_sheet_weight',
            'calc_density_ref',
            'calc_hours_per_sheet',
          ],
        },
      },
    });

    settings.forEach((s) => {
      if (s.key === 'calc_base_height') baseHeightCm = parseFloat(s.value) || 175;
      if (s.key === 'calc_sheet_weight') sheetWeightKg = parseFloat(s.value) || 0.38;
      if (s.key === 'calc_density_ref') baseDensityRef = parseFloat(s.value) || 75;
      if (s.key === 'calc_hours_per_sheet') hoursPerSheet = parseFloat(s.value) || 7.5;
    });
  } catch {
    materials = [];
    scales = [];
    featuredTiles = [];
  }

  const sourceTiles = featuredTiles;

  // Map database featured tiles: imageSrc is set when admin uploaded an image or initial static
  const mappedTiles: LandingFeaturedTile[] = sourceTiles.map((t) => ({
    id: t.id,
    label: t.label,
    href: t.href,
    imageSrc: t.imageUrl || (t as any).imageSrc || null,
    alt: t.label,
    mode: (t.displayMode === 'cutout' ? 'cutout' : 'cover') as 'cutout' | 'cover',
  }));

  return (
    <main id="main-content">
      <HeroStage {...heroProps} titleAs="h1">
        <FeaturedPosts
          title="Featured Posts"
          viewAll={{ label: 'View All', href: '/featured' }}
          tiles={mappedTiles}
        />
      </HeroStage>

      {/* Scale & Material Calibrator */}
      <Calibrator
        materials={materials}
        scales={scales}
        baseHeightCm={baseHeightCm}
        sheetWeightKg={sheetWeightKg}
        baseDensityRef={baseDensityRef}
        hoursPerSheet={hoursPerSheet}
        shopEnabled={heroProps.shopEnabled ?? true}
      />
    </main>
  );
}
