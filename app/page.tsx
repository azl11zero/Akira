import React from 'react';
import HeroSlideshow from '@/components/HeroSlideshow';
import FeaturedTiles from '@/components/FeaturedTiles';
import Calibrator from '@/components/Calibrator';
import { prisma } from '@/lib/prisma';
import { HeroSlide, PlatformLink, CalcMaterial, CalcScale } from '@/types';

export default async function HomePage() {
  let slides: HeroSlide[] = [];
  let platformLinks: PlatformLink[] = [];
  let materials: CalcMaterial[] = [];
  let scales: CalcScale[] = [];

  // Calibrator constant defaults
  let baseHeightCm = 175;
  let sheetWeightKg = 0.38;
  let baseDensityRef = 75;
  let hoursPerSheet = 7.5;

  try {
    slides = await prisma.heroSlide.findMany({
      where: { status: 'PUBLISHED' },
      orderBy: { sortOrder: 'asc' },
    });

    platformLinks = await prisma.platformLink.findMany({
      where: { visible: true, active: true },
      orderBy: { sortOrder: 'asc' },
    });

    materials = await prisma.calcMaterial.findMany({
      where: { active: true },
    });

    scales = await prisma.calcScale.findMany({
      where: { active: true },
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
    // Fresh install or offline DB: empty states
    slides = [];
    platformLinks = [];
    materials = [];
    scales = [];
  }

  return (
    <main id="main-content">
      <div className="landing-stack">
        {/* Hero Slideshow: 0-slide fallback or live admin-uploaded slides */}
        <HeroSlideshow
          slides={slides}
          heroIntervalMs={10000}
          platformLinks={platformLinks}
        />
      </div>

      {/* 4 Parallelogram Featured Posts Tiles */}
      <FeaturedTiles />

      {/* Scale & Material Calibrator: hidden when no materials exist */}
      <Calibrator
        materials={materials}
        scales={scales}
        baseHeightCm={baseHeightCm}
        sheetWeightKg={sheetWeightKg}
        baseDensityRef={baseDensityRef}
        hoursPerSheet={hoursPerSheet}
      />
    </main>
  );
}
