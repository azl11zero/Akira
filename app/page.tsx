import React from 'react';
import HeroSlideshow from '@/components/HeroSlideshow';
import FeaturedTiles from '@/components/FeaturedTiles';
import Calibrator from '@/components/Calibrator';
import { prisma } from '@/lib/prisma';
import { DEFAULT_CALC_MATERIALS, DEFAULT_CALC_SCALES } from '@/lib/data';

// Server Component fetching published slides or defaulting to fresh install 0-slide state
export default async function HomePage() {
  let slides: any[] = [];
  try {
    slides = await prisma.heroSlide.findMany({
      where: { status: 'PUBLISHED' },
      orderBy: { sortOrder: 'asc' },
    });
  } catch {
    slides = [];
  }

  return (
    <main id="main-content">
      <div className="landing-stack">
        {/* Hero Slideshow: 0-slide clean fallback or live admin-uploaded slides */}
        <HeroSlideshow slides={slides} heroIntervalMs={10000} />
      </div>

      {/* 4 Parallelogram Featured Posts Tiles */}
      <FeaturedTiles />

      {/* Scale & Material Calibrator */}
      <Calibrator materials={DEFAULT_CALC_MATERIALS} scales={DEFAULT_CALC_SCALES} />
    </main>
  );
}
