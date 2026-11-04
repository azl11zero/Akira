import React from 'react';
import { notFound } from 'next/navigation';
import HeroSlideshow from '@/components/HeroSlideshow';
import { HeroSlide } from '@/types';

export const dynamic = 'force-dynamic';

export default async function TestSlidesPage({
  searchParams,
}: {
  searchParams: Promise<{ count?: string; interval?: string; platforms?: string }>;
}) {
  // Exclude test harnesses from production builds (accessible only when PLAYWRIGHT=1)
  if (process.env.NODE_ENV === 'production' && !process.env.PLAYWRIGHT) {
    notFound();
  }

  const params = await searchParams;
  const count = params.count !== undefined ? parseInt(params.count, 10) : 2;
  const interval = params.interval ? parseInt(params.interval, 10) : 10000;
  const showPlatforms = params.platforms !== 'none';

  const mockPlatforms = [
    {
      id: 'plat-1',
      label: 'Instagram',
      url: 'https://instagram.com/akiracozer',
      iconKey: 'instagram',
      sortOrder: 1,
      visible: true,
    },
    {
      id: 'plat-2',
      label: 'TikTok',
      url: 'https://tiktok.com/@akiracozer',
      iconKey: 'tiktok',
      sortOrder: 2,
      visible: true,
    },
    {
      id: 'plat-3',
      label: 'YouTube',
      url: 'https://youtube.com/@akiracozer',
      iconKey: 'youtube',
      sortOrder: 3,
      visible: true,
    },
  ];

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
      <HeroSlideshow
        slides={slidesToRender}
        heroIntervalMs={interval}
        platformLinks={showPlatforms ? mockPlatforms : []}
      />
    </div>
  );
}
