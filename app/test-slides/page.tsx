import React from 'react';
import HeroSlideshow from '@/components/HeroSlideshow';
import { HeroSlide } from '@/types';

export default async function TestSlidesPage({
  searchParams,
}: {
  searchParams: Promise<{ count?: string; interval?: string }>;
}) {
  const params = await searchParams;
  const count = params.count ? parseInt(params.count, 10) : 2;
  const interval = params.interval ? parseInt(params.interval, 10) : 10000;

  const mockSlides: HeroSlide[] = [
    {
      id: 'mock-slide-1',
      sortOrder: 1,
      status: 'PUBLISHED',
      mode: 'cutout',
      subjectImageUrl: '/design/prototype/assets/subject-slide1-cutout.webp',
      alt: 'Slide 1 Master Armorer',
      bgFrom: '#0a1a4a',
      bgTo: '#120a35',
      accent: '#0a1b8c',
      headlineOverride: 'AKIRA COZER',
      taglineOverride: 'Cosplay Blueprints • Designing • Propmaking',
    },
    {
      id: 'mock-slide-2',
      sortOrder: 2,
      status: 'PUBLISHED',
      mode: 'cutout',
      subjectImageUrl: '/design/prototype/assets/subject-slide2-cutout.webp',
      alt: 'Slide 2 Artisan Armorer',
      bgFrom: '#2b0505',
      bgTo: '#0d0202',
      accent: '#8f0f0f',
      headlineOverride: 'AKIRA COZER',
      taglineOverride: 'Cosplay Blueprints • Designing • Propmaking',
    },
  ];

  const slidesToRender = mockSlides.slice(0, count);

  return (
    <div className="landing-stack min-h-[100dvh] bg-paper">
      <HeroSlideshow slides={slidesToRender} heroIntervalMs={interval} />
    </div>
  );
}
