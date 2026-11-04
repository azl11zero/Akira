'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { HeroSlide, PlatformLink } from '@/types';
import PlatformDialog from './PlatformDialog';

interface HeroSlideshowProps {
  slides?: HeroSlide[];
  heroIntervalMs?: number;
  platformLinks?: PlatformLink[];
}

export default function HeroSlideshow({
  slides = [],
  heroIntervalMs = 10000,
  platformLinks = [],
}: HeroSlideshowProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const [isTabHidden, setIsTabHidden] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [progressPercent, setProgressPercent] = useState(0);
  const [isPlatformDialogOpen, setIsPlatformDialogOpen] = useState(false);

  const progressIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const lastAdvanceTimeRef = useRef<number>(Date.now());
  const elapsedPauseTimeRef = useRef<number>(0);
  const touchStartXRef = useRef<number>(0);

  const hasMultipleSlides = slides.length > 1;
  const currentSlide = slides[currentIndex];
  const nextIndex = hasMultipleSlides ? (currentIndex + 1) % slides.length : 0;
  const nextSlideData = hasMultipleSlides ? slides[nextIndex] : null;

  // Filter valid https:// platform links
  const validPlatformLinks = platformLinks.filter((link) => {
    if (!link.visible) return false;
    try {
      const parsed = new URL(link.url);
      return parsed.protocol === 'https:';
    } catch {
      return false;
    }
  });

  // Dynamic data-driven slide background style
  const getSlideStyle = useCallback((slide?: HeroSlide) => {
    if (!slide) return undefined;
    const glowColor =
      slide.glowColor ||
      (slide.accent === '#8f0f0f'
        ? 'rgba(180, 20, 20, 0.28)'
        : 'rgba(0, 180, 180, 0.22)');
    const glowX = slide.glowX ?? (slide.accent === '#8f0f0f' ? 70 : 68);
    const glowY = slide.glowY ?? (slide.accent === '#8f0f0f' ? 50 : 45);
    return {
      background: `radial-gradient(circle at ${glowX}% ${glowY}%, ${glowColor} 0%, rgba(0, 0, 0, 0) 65%), linear-gradient(135deg, ${slide.bgFrom} 0%, ${slide.bgTo} 100%)`, /* taste-skill-ignore: AGENTS.md hero glow */
    };
  }, []);

  // Check reduced motion
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
      setReducedMotion(mq.matches);
      const listener = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
      mq.addEventListener('change', listener);
      return () => mq.removeEventListener('change', listener);
    }
  }, []);

  // Check tab visibility
  useEffect(() => {
    const handleVisibilityChange = () => {
      setIsTabHidden(document.hidden);
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, []);

  // Dynamic Theme Synchronization (40% Hook)
  const applyTheme = useCallback((slide: HeroSlide) => {
    if (typeof document === 'undefined') return;
    document.documentElement.style.setProperty('--slide-bg-from', slide.bgFrom);
    document.documentElement.style.setProperty('--slide-bg-to', slide.bgTo);
    document.documentElement.style.setProperty('--slide-accent', slide.accent);

    const tiles = document.querySelectorAll<HTMLElement>('.featured-tile');
    tiles.forEach((tile) => {
      tile.style.backgroundColor = slide.accent;
    });

    const heading = document.getElementById('featured-posts-heading');
    if (heading) heading.style.color = slide.accent;

    const activeNav = document.querySelector<HTMLElement>('.site-header .text-brand-red');
    if (activeNav) activeNav.style.color = slide.accent;
  }, []);

  // Apply initial theme when slide changes
  useEffect(() => {
    if (currentSlide) {
      applyTheme(currentSlide);
    } else {
      if (typeof document !== 'undefined') {
        document.documentElement.style.setProperty('--slide-bg-from', '#0e1222');
        document.documentElement.style.setProperty('--slide-bg-to', '#06070d');
        document.documentElement.style.setProperty('--slide-accent', '#8f0f0f');
      }
    }
  }, [currentSlide, applyTheme]);

  // Slide navigation
  const goToSlide = useCallback(
    (targetIndex: number) => {
      if (targetIndex === currentIndex || !hasMultipleSlides) return;
      const incomingSlide = slides[targetIndex];

      // Theme hook at 40% into 900ms transition (360ms)
      setTimeout(() => {
        if (incomingSlide) applyTheme(incomingSlide);
      }, 360);

      setCurrentIndex(targetIndex);
      setProgressPercent(0);
      lastAdvanceTimeRef.current = Date.now();
      elapsedPauseTimeRef.current = 0;
    },
    [currentIndex, hasMultipleSlides, slides, applyTheme]
  );

  const nextSlide = useCallback(() => {
    if (!hasMultipleSlides) return;
    const nextIdx = (currentIndex + 1) % slides.length;
    goToSlide(nextIdx);
  }, [hasMultipleSlides, currentIndex, slides.length, goToSlide]);

  const prevSlide = useCallback(() => {
    if (!hasMultipleSlides) return;
    const prevIdx = (currentIndex - 1 + slides.length) % slides.length;
    goToSlide(prevIdx);
  }, [hasMultipleSlides, currentIndex, slides.length, goToSlide]);

  // Keyboard navigation (ArrowLeft & ArrowRight)
  useEffect(() => {
    if (!hasMultipleSlides) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      // Do not intercept if user is typing in an input or dialog
      if (
        document.activeElement?.tagName === 'INPUT' ||
        document.activeElement?.tagName === 'TEXTAREA' ||
        isPlatformDialogOpen
      ) {
        return;
      }
      if (e.key === 'ArrowLeft') {
        prevSlide();
      } else if (e.key === 'ArrowRight') {
        nextSlide();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [hasMultipleSlides, prevSlide, nextSlide, isPlatformDialogOpen]);

  // Touch swipe handling
  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartXRef.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (!hasMultipleSlides) return;
    const deltaX = e.changedTouches[0].clientX - touchStartXRef.current;
    if (Math.abs(deltaX) > 50) {
      if (deltaX < 0) {
        nextSlide();
      } else {
        prevSlide();
      }
    }
  };

  // Autoplay and Progress timer with Focus Pause & Hover Pause
  const isPausedCombined =
    !hasMultipleSlides ||
    isPaused ||
    isHovered ||
    isFocused ||
    isTabHidden ||
    reducedMotion;

  useEffect(() => {
    if (isPausedCombined) {
      if (progressIntervalRef.current) clearInterval(progressIntervalRef.current);
      return;
    }

    lastAdvanceTimeRef.current = Date.now() - elapsedPauseTimeRef.current;

    progressIntervalRef.current = setInterval(() => {
      const elapsed = Date.now() - lastAdvanceTimeRef.current;
      const pct = Math.min((elapsed / heroIntervalMs) * 100, 100);
      setProgressPercent(pct);
      if (elapsed >= heroIntervalMs) {
        nextSlide();
      }
    }, 50);

    return () => {
      if (progressIntervalRef.current) clearInterval(progressIntervalRef.current);
    };
  }, [isPausedCombined, heroIntervalMs, nextSlide]);

  // 1. Zero-Slide Fallback (Fresh Install State)
  if (slides.length === 0) {
    return (
      <>
        <section
          className="hero-viewport hero-plain-brand flex items-center"
          id="hero-section"
          aria-label="Akira Cozer Introduction"
        >
          <div className="max-w-[1400px] mx-auto px-6 lg:px-12 w-full">
            <div className="max-w-2xl text-white">
              <h1 className="font-display text-4xl sm:text-5xl lg:text-7xl uppercase tracking-tight leading-none mb-4">
                AKIRA COZER
              </h1>
              <div className="flex items-center gap-4 mb-8">
                <span className="h-[1px] w-12 bg-white/40" />
                <p className="font-display italic text-lg sm:text-xl text-white/90">
                  Cosplay Blueprints &bull; Designing &bull; Propmaking
                </p>
                <span className="h-[1px] w-12 bg-white/40" />
              </div>
              <div className="flex flex-col sm:flex-row items-center gap-4">
                {validPlatformLinks.length > 0 && (
                  <button
                    type="button"
                    id="hero-platforms-btn"
                    onClick={() => setIsPlatformDialogOpen(true)}
                    className="w-full sm:w-auto h-[52px] min-w-[160px] px-8 bg-white text-ink font-body font-bold text-sm tracking-wider uppercase border-2 border-white hover:bg-transparent hover:text-white transition-[background-color,color] duration-200"
                  >
                    PLATFORMS
                  </button>
                )}
                <Link
                  href="/patterns"
                  className="w-full sm:w-auto h-[52px] min-w-[160px] px-8 bg-white text-ink font-body font-bold text-sm tracking-wider uppercase border-2 border-white hover:bg-transparent hover:text-white transition-[background-color,color] duration-200 inline-flex items-center justify-center"
                >
                  SHOP
                </Link>
              </div>
            </div>
          </div>
        </section>

        <PlatformDialog
          isOpen={isPlatformDialogOpen}
          onClose={() => setIsPlatformDialogOpen(false)}
          links={validPlatformLinks}
        />
      </>
    );
  }

  // 2. Single Slide State (No controls, No timer)
  if (slides.length === 1) {
    const s = slides[0];
    return (
      <>
        <section
          className="hero-viewport flex items-center"
          id="hero-section"
          style={getSlideStyle(s)}
          aria-label="Akira Cozer Showcase"
        >
          <div className="max-w-[1400px] mx-auto px-6 lg:px-12 w-full flex items-center justify-between">
            <div className="max-w-2xl text-white relative z-10">
              <h1 className="font-display text-4xl sm:text-5xl lg:text-7xl uppercase tracking-tight leading-none mb-4">
                {s.headlineOverride || 'AKIRA COZER'}
              </h1>
              <div className="flex items-center gap-4 mb-8">
                <span className="h-[1px] w-12 bg-white/40" />
                <p className="font-display italic text-lg sm:text-xl text-white/90">
                  {s.taglineOverride || 'Cosplay Blueprints • Designing • Propmaking'}
                </p>
                <span className="h-[1px] w-12 bg-white/40" />
              </div>
              <div className="flex flex-col sm:flex-row items-center gap-4">
                {validPlatformLinks.length > 0 && (
                  <button
                    type="button"
                    id="hero-platforms-btn"
                    onClick={() => setIsPlatformDialogOpen(true)}
                    className="w-full sm:w-auto h-[52px] min-w-[160px] px-8 bg-white text-ink font-body font-bold text-sm tracking-wider uppercase border-2 border-white hover:bg-transparent hover:text-white transition-[background-color,color] duration-200"
                  >
                    {s.primaryCta || 'PLATFORMS'}
                  </button>
                )}
                <Link
                  href="/patterns"
                  className="w-full sm:w-auto h-[52px] min-w-[160px] px-8 bg-white text-ink font-body font-bold text-sm tracking-wider uppercase border-2 border-white hover:bg-transparent hover:text-white transition-[background-color,color] duration-200 inline-flex items-center justify-center"
                >
                  {s.secondaryCta || 'SHOP'}
                </Link>
              </div>
            </div>

            {s.subjectImageUrl && (
              <div className="hero-subject-wrapper" aria-hidden="true">
                <Image
                  src={s.subjectImageUrl}
                  alt={s.alt}
                  width={800}
                  height={1000}
                  priority
                  className="hero-subject-img"
                />
              </div>
            )}
          </div>
        </section>

        <PlatformDialog
          isOpen={isPlatformDialogOpen}
          onClose={() => setIsPlatformDialogOpen(false)}
          links={validPlatformLinks}
        />
      </>
    );
  }

  // 3. Multi-Slide State (10s timer, pause on hover/focus, keyboard, swipe)
  return (
    <>
      {/* Preload next slide subject image */}
      {nextSlideData?.subjectImageUrl && (
        <link rel="preload" as="image" href={nextSlideData.subjectImageUrl} />
      )}

      <section
        className="hero-viewport flex items-center"
        id="hero-section"
        style={getSlideStyle(currentSlide)}
        aria-label="Hero Slideshow"
        aria-roledescription="carousel"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        <div className="max-w-[1400px] mx-auto px-6 lg:px-12 w-full h-full relative flex items-center justify-between">
          
          {/* Active Slide Copy (z3) */}
          <div className="max-w-2xl text-white relative z-10">
            <h1 className="font-display text-4xl sm:text-5xl lg:text-7xl uppercase tracking-tight leading-none mb-4">
              {currentSlide.headlineOverride || 'AKIRA COZER'}
            </h1>
            <div className="flex items-center gap-4 mb-8">
              <span className="h-[1px] w-12 bg-white/40" />
              <p className="font-display italic text-lg sm:text-xl text-white/90">
                {currentSlide.taglineOverride || 'Cosplay Blueprints • Designing • Propmaking'}
              </p>
              <span className="h-[1px] w-12 bg-white/40" />
            </div>
            <div className="flex flex-col sm:flex-row items-center gap-4">
              {validPlatformLinks.length > 0 && (
                <button
                  type="button"
                  id="hero-platforms-btn"
                  onClick={() => setIsPlatformDialogOpen(true)}
                  className="w-full sm:w-auto h-[52px] min-w-[160px] px-8 bg-white text-ink font-body font-bold text-sm tracking-wider uppercase border-2 border-white hover:bg-transparent hover:text-white transition-[background-color,color] duration-200"
                >
                  {currentSlide.primaryCta || 'PLATFORMS'}
                </button>
              )}
              <Link
                href="/patterns"
                className="w-full sm:w-auto h-[52px] min-w-[160px] px-8 bg-white text-ink font-body font-bold text-sm tracking-wider uppercase border-2 border-white hover:bg-transparent hover:text-white transition-[background-color,color] duration-200 inline-flex items-center justify-center"
              >
                {currentSlide.secondaryCta || 'SHOP'}
              </Link>
            </div>
          </div>

          {/* Subject Cutout (z2: rises into 95px header bar) */}
          {currentSlide.subjectImageUrl && (
            <div className="hero-subject-wrapper" aria-hidden="true">
              <Image
                src={currentSlide.subjectImageUrl}
                alt={currentSlide.alt}
                width={800}
                height={1000}
                priority
                className="hero-subject-img"
              />
            </div>
          )}

          {/* Accessible Controls Bar (z3) */}
          <div className="absolute bottom-6 left-6 lg:left-12 flex items-center gap-4 z-20">
            
            {/* Pause / Play Button */}
            <button
              type="button"
              id="hero-pause-btn"
              onClick={() => setIsPaused(!isPaused)}
              className="w-8 h-8 rounded-full bg-white/20 text-white flex items-center justify-center text-xs hover:bg-white/40 transition-colors"
              aria-label={isPaused ? 'Resume slideshow' : 'Pause slideshow'}
            >
              {isPaused ? (
                <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                  <polygon points="5,3 19,12 5,21" />
                </svg>
              ) : (
                <svg className="w-3 h-3 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                  <rect x="6" y="4" width="4" height="16" />
                  <rect x="14" y="4" width="4" height="16" />
                </svg>
              )}
            </button>

            {/* Visible Progress Bar */}
            <div className="w-28 sm:w-36 h-[3px] bg-white/30 relative overflow-hidden" aria-hidden="true">
              <div
                className="h-full bg-white transition-[width] duration-75"
                style={{ width: `${progressPercent}%` }}
              />
            </div>

            {/* Slide Dots */}
            <div className="flex items-center gap-2" role="tablist" aria-label="Slide Selector">
              {slides.map((s, idx) => (
                <button
                  key={s.id}
                  type="button"
                  id={`hero-dot-${idx}`}
                  onClick={() => goToSlide(idx)}
                  className={`w-2.5 h-2.5 rounded-full border border-white/60 transition-[background-color,transform] duration-200 ${
                    idx === currentIndex ? 'bg-white scale-125' : 'bg-white/30'
                  }`}
                  role="tab"
                  aria-selected={idx === currentIndex}
                  aria-label={`Go to slide ${idx + 1} of ${slides.length}`}
                />
              ))}
            </div>

            {/* Prev / Next Arrows */}
            <button
              type="button"
              id="hero-prev-btn"
              onClick={prevSlide}
              className="w-8 h-8 rounded-full bg-white/20 text-white flex items-center justify-center text-sm hover:bg-white/40 transition-colors"
              aria-label="Previous slide"
            >
              ←
            </button>
            <button
              type="button"
              id="hero-next-btn"
              onClick={nextSlide}
              className="w-8 h-8 rounded-full bg-white/20 text-white flex items-center justify-center text-sm hover:bg-white/40 transition-colors"
              aria-label="Next slide"
            >
              →
            </button>
          </div>

        </div>
      </section>

      <PlatformDialog
        isOpen={isPlatformDialogOpen}
        onClose={() => setIsPlatformDialogOpen(false)}
        links={validPlatformLinks}
      />
    </>
  );
}
