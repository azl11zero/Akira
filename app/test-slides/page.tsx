import React from 'react';
import { notFound } from 'next/navigation';
import { LandingStage } from '@/components/landing/LandingStage';
import { HeroActions } from '@/components/landing/HeroActions';
import { FeaturedPosts } from '@/components/landing/FeaturedPosts';
import type { HeroSlide as LandingHeroSlide, FeaturedTile as LandingFeaturedTile } from '@/components/landing/types';
import { PlatformLink } from '@/types';

export const dynamic = 'force-dynamic';

export default async function TestSlidesPage({
  searchParams,
}: {
  searchParams: Promise<{ count?: string; interval?: string; platforms?: string; controls?: string }>;
}) {
  // Exclude test harnesses from production cloud builds
  if (process.env.VERCEL_ENV === 'production' && !process.env.PLAYWRIGHT) {
    notFound();
  }

  const params = await searchParams;
  const count = params.count !== undefined ? parseInt(params.count, 10) : 2;
  const interval = params.interval ? parseInt(params.interval, 10) : 10000;
  const showPlatforms = params.platforms !== 'none';
  const showControls = params.controls !== 'false';

  const mockPlatforms: PlatformLink[] = [
    {
      id: 'plat-1',
      label: 'Instagram',
      url: 'https://www.instagram.com/akiracozer?utm_source=ig_web_button_share_sheet&cplk=ZDNlZDc0MzIxNw==',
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

  const mockSlides: LandingHeroSlide[] = [
    {
      id: 'mock-slide-1',
      mode: 'cutout',
      imageSrc: '/api/test-image?slide=1',
      alt: 'Slide 1 Master Armorer',
      bgFrom: '#14343f',
      bgTo: '#13100f',
      bgAngle: 175,
      accent: '#041b84',
      lineColor: '#999999',
      glowColor: 'rgb(80 50 160 / 0.28)',
      glowX: 59,
      glowY: 55,
      glowStrength: 38,
      rise: 68,
      scale: 1,
      offsetX: -2.3,
      offsetY: 0,
      visibleLeftPct: 0.08,
    },
    {
      id: 'mock-slide-2',
      mode: 'canvas',
      imageSrc: '/api/test-image?slide=2',
      alt: 'Slide 2 Artisan Armorer',
      bgFrom: '#5e130e',
      bgTo: '#000000',
      bgAngle: 100,
      gradStop: 56,
      accent: '#6d0000',
      lineColor: '#8e1610',
      glowColor: 'transparent',
      glowX: 0,
      glowY: 0,
      glowStrength: 0,
      rise: 84,
      scale: 1,
      offsetX: 0,
      offsetY: 0,
      fadeStart: 0,
      fadeEnd: 0,
      visibleLeftPct: 29.6,
    },
    {
      id: 'mock-slide-3',
      mode: 'canvas',
      imageSrc: '/api/test-image?slide=3',
      alt: 'Slide 3 Green Cosplay',
      bgFrom: '#0b0306',
      bgTo: '#275542',
      bgAngle: 102,
      gradStop: 70,
      accent: '#024231',
      lineColor: '#9d9d9d',
      glowColor: 'transparent',
      glowX: 0,
      glowY: 0,
      glowStrength: 0,
      rise: 95,
      scale: 1,
      offsetX: 0,
      offsetY: 0,
      fadeStart: 0,
      fadeEnd: 0,
      visibleLeftPct: 32.0,
    },
    {
      id: 'mock-slide-4',
      mode: 'canvas',
      imageSrc: '/api/test-image?slide=4',
      alt: 'Slide 4 Purple Cosplay',
      bgFrom: '#010103',
      bgTo: '#280a3f',
      bgAngle: 110,
      gradStop: 65,
      glowColor: 'rgb(90 25 150 / 0.55)',
      glowX: 15,
      glowY: 95,
      glowStrength: 28,
      accent: '#2c0b48',
      lineColor: '#9d9d9d',
      rise: 75,
      scale: 1,
      offsetX: 0,
      offsetY: 0,
      fadeStart: 0,
      fadeEnd: 0,
      visibleLeftPct: 30.0,
    },
  ];

  const slidesToRender = mockSlides.slice(0, count);

  const mockTiles: LandingFeaturedTile[] = [
    { id: 'tile-1', label: 'New Cosplay', href: '/portfolio', imageSrc: null, alt: 'New Cosplay', mode: 'cover' },
    { id: 'tile-2', label: 'Browse Patterns', href: '/patterns', imageSrc: null, alt: 'Browse Patterns', mode: 'cover' },
    { id: 'tile-3', label: 'Tutorials', href: '/tutorials', imageSrc: null, alt: 'Tutorials', mode: 'cover' },
    { id: 'tile-4', label: 'Featured', href: '/featured', imageSrc: null, alt: 'Featured', mode: 'cover' },
  ];

  return (
    <div className="min-h-[100dvh] bg-paper">
      <LandingStage
        slides={slidesToRender}
        title="AKIRA COZER"
        tagline={['Cosplay', 'Designing', 'Propmaking']}
        intervalMs={interval}
        showControls={showControls}
        actions={
          <HeroActions
            platformLinks={showPlatforms ? mockPlatforms : []}
            shopEnabled={true}
          />
        }
      >
        <FeaturedPosts
          title="Featured Posts"
          viewAll={{ label: 'View All', href: '/featured' }}
          tiles={mockTiles}
        />
      </LandingStage>
    </div>
  );
}
