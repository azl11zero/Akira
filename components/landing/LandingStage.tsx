'use client';

import {
  useCallback, useEffect, useMemo, useRef, useState,
  type CSSProperties, type KeyboardEvent, type PointerEvent, type ReactNode,
} from 'react';
import { preload } from 'react-dom';
import dynamic from 'next/dynamic';

const HeroControls = dynamic(() => import('./HeroControls'), { ssr: false });
import type { HeroSlide } from './types';

const TRANSITION_MS = 900;
const THEME_AT_MS = 360; // 40% of the transition: tiles recolor mid-slide

type Props = {
  slides: HeroSlide[];        // published slides, already sorted; may be empty or length 1
  title: string;              // from SiteSetting
  tagline: string[];          // from SiteSetting, e.g. three items
  intervalMs: number;         // SiteSetting.heroIntervalMs (10000)
  actions?: ReactNode;        // hero buttons, each with className="hero-btn" (PLATFORMS trigger, SHOP)
  children?: ReactNode;       // <FeaturedPosts/> so it shares the slide theme variables
  showControls?: boolean;     // bottom carousel controls bar
  titleAs?: 'h1' | 'p';       // HTML tag for the hero title (h1 on /, p on /about)
};

const bgVars = (s: HeroSlide): CSSProperties => {
  const strength = s.glowStrength <= 1 ? s.glowStrength * 100 : s.glowStrength;
  const gradStop = s.gradStop ?? 100;
  const angle = s.bgAngle ?? 135;
  return ({
    '--bg-from': s.bgFrom,
    '--bg-to': s.bgTo,
    '--angle': `${angle}deg`,
    '--grad-stop': `${gradStop}%`,
    '--glow': s.glowColor,
    '--gx': `${s.glowX}%`,
    '--gy': `${s.glowY}%`,
    '--gs': `${strength}%`,
    ...(s.bgImageSrc ? { '--bg-img': `url("${s.bgImageSrc.replace(/["\\\n]/g, '')}")` } : {}),
  }) as CSSProperties;
};

export function LandingStage({ slides, title, tagline, intervalMs, actions, children, showControls = false, titleAs = 'h1' }: Props) {
  const uniqueSlides = useMemo(() => {
    const seen = new Set<string>();
    const res: typeof slides = [];
    for (const s of slides) {
      if (s && s.id && !seen.has(s.id)) {
        seen.add(s.id);
        res.push(s);
      }
    }
    return res;
  }, [slides]);
  const n = uniqueSlides.length;
  const [shown, setShown] = useState(0);
  const [incoming, setIncoming] = useState<number | null>(null);
  const [direction, setDirection] = useState<'next' | 'prev'>('next');
  const [themeIdx, setThemeIdx] = useState(0);
  const [userPaused, setUserPaused] = useState(false);
  const [hover, setHover] = useState(false);
  const [focusIn, setFocusIn] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [inView, setInView] = useState(true);
  const [reduced, setReduced] = useState(false);

  const heroRef = useRef<HTMLElement>(null);
  const timers = useRef<number[]>([]);
  const busy = useRef(false);
  const activeIdxRef = useRef(0);
  const reducedRef = useRef(false);
  const swipeX = useRef<number | null>(null);

  useEffect(() => { activeIdxRef.current = shown; }, [shown]);
  useEffect(() => { reducedRef.current = reduced; }, [reduced]);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onMq = () => setReduced(mq.matches);
    const onVis = () => setHidden(document.hidden);
    onMq(); onVis();
    mq.addEventListener('change', onMq);
    document.addEventListener('visibilitychange', onVis);
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.2 });
    if (heroRef.current) io.observe(heroRef.current);
    const pending = timers.current;
    return () => {
      mq.removeEventListener('change', onMq);
      document.removeEventListener('visibilitychange', onVis);
      io.disconnect();
      pending.forEach(clearTimeout);
    };
  }, []);

  // Preload only the NEXT slide's image, never all of them.
  useEffect(() => {
    if (n < 2) return;
    const next = uniqueSlides[(shown + 1) % n];
    if (next?.imageSrc) {
      try { preload(next.imageSrc, { as: 'image', imageSrcSet: next.imageSrcSet }); } catch { /* older React */ }
      if (typeof document !== 'undefined') {
        const sel = `link[rel="preload"][as="image"][href*="${next.imageSrc}"]`;
        if (!document.querySelector(sel)) {
          const l = document.createElement('link');
          l.rel = 'preload';
          l.as = 'image';
          l.href = next.imageSrc;
          document.head.appendChild(l);
        }
      }
    }
  }, [shown, n, slides]);

  const go = useCallback((to: number, explicitDir?: 'next' | 'prev') => {
    if (n < 2) return;
    const current = activeIdxRef.current;
    const nextIdx = ((to % n) + n) % n;
    if (nextIdx === current || (nextIdx === shown && incoming === null)) return;

    activeIdxRef.current = nextIdx;
    const dir = explicitDir || (nextIdx >= current ? 'next' : 'prev');
    setDirection(dir);

    timers.current.forEach(clearTimeout);
    timers.current = [];
    busy.current = true;
    setIncoming(nextIdx);
    const quick = reducedRef.current;
    timers.current.push(
      window.setTimeout(() => setThemeIdx(nextIdx), quick ? 0 : THEME_AT_MS),
      window.setTimeout(() => {
        setShown(nextIdx);
        setIncoming(null);
        busy.current = false;
      }, quick ? 250 : TRANSITION_MS),
    );
  }, [n, incoming, shown]);

  const target = incoming ?? shown;

  const running = n > 1 && !reduced && !userPaused && !hover && !focusIn && !hidden && inView;

  // Fallback timer for fake clocks (Playwright) while real browsers are driven by CSS onAnimationEnd
  useEffect(() => {
    if (!running || n < 2) return;
    const timer = window.setTimeout(() => {
      go(activeIdxRef.current + 1, 'next');
    }, intervalMs);
    return () => clearTimeout(timer);
  }, [running, n, intervalMs, target, go]);

  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.stopPropagation();
      go(activeIdxRef.current + (e.key === 'ArrowRight' ? 1 : -1), e.key === 'ArrowRight' ? 'next' : 'prev');
    }
  };

  useEffect(() => {
    const handleGlobalKey = (e: globalThis.KeyboardEvent) => {
      if (heroRef.current && heroRef.current.contains(document.activeElement)) return;
      const tag = (e.target as HTMLElement)?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
      if (e.key === 'ArrowRight') go(activeIdxRef.current + 1, 'next');
      if (e.key === 'ArrowLeft') go(activeIdxRef.current - 1, 'prev');
    };
    window.addEventListener('keydown', handleGlobalKey);
    return () => window.removeEventListener('keydown', handleGlobalKey);
  }, [go]);
  const onDown = (e: PointerEvent) => { swipeX.current = e.clientX; };
  const onUp = (e: PointerEvent) => {
    if (swipeX.current === null) return;
    const dx = e.clientX - swipeX.current;
    swipeX.current = null;
    if (Math.abs(dx) > 50) go(activeIdxRef.current + (dx < 0 ? 1 : -1), dx < 0 ? 'next' : 'prev');
  };

  const onHeroClick = (e: React.MouseEvent<HTMLElement>) => {
    const el = e.target as HTMLElement | null;
    if (el && el.closest('button, a, input, select, textarea, [role="dialog"], [role="button"], .hero__actions, .hero__controls, .hero__copy, header')) {
      return;
    }
    const rect = heroRef.current?.getBoundingClientRect();
    if (!rect) return;
    const clickX = e.clientX - rect.left;
    if (clickX <= rect.width * 0.12) {
      go(activeIdxRef.current - 1, 'prev');
    } else if (clickX >= rect.width * 0.88) {
      go(activeIdxRef.current + 1, 'next');
    }
  };

  const theme = uniqueSlides[themeIdx] ?? uniqueSlides[0];
  const stageStyle = theme
    ? ({ '--slide-accent': theme.accent, '--slide-line': theme.lineColor } as CSSProperties)
    : ({ '--slide-accent': '#1c2233' } as CSSProperties);
  const rendered = (incoming !== null && incoming !== shown && uniqueSlides[incoming]?.id !== uniqueSlides[shown]?.id)
    ? [shown, incoming]
    : [shown];
  const stateOf = (i: number) => (i === incoming ? 'entering' : incoming !== null ? 'leaving' : 'current');

  return (
    <div className="stage" id="stage" style={stageStyle}>
      {uniqueSlides[0]?.avifSrcSet ? (
        <link
          rel="preload"
          as="image"
          type="image/avif"
          imageSrcSet={uniqueSlides[0].avifSrcSet}
          imageSizes="100vw"
          fetchPriority="high"
        />
      ) : uniqueSlides[0]?.imageSrc && (
        <link
          rel="preload"
          as="image"
          imageSrcSet={uniqueSlides[0].imageSrcSet}
          href={uniqueSlides[0].imageSrc}
          imageSizes="100vw"
          fetchPriority="high"
        />
      )}
      <section
        ref={heroRef}
        id="hero-section"
        className="hero"
        data-dir={direction}
        aria-label="Featured work"
        aria-roledescription={n > 1 ? 'carousel' : undefined}
        style={{ '--interval': `${intervalMs}ms`, '--play': running ? 'running' : 'paused' } as CSSProperties}
        tabIndex={0}
        onKeyDown={onKey}
        onClick={onHeroClick}
        onPointerEnter={() => setHover(true)}
        onPointerLeave={() => setHover(false)}
        onPointerDown={onDown}
        onPointerUp={onUp}
        onFocus={() => setFocusIn(true)}
        onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setFocusIn(false); }}
      >
        <div className="hero__bg" id="bgs" aria-hidden="true">
          {n > 0 && rendered.map((i) => {
            const s = slides[i];
            if (!s) return null;
            return (
              <div key={s.id} className="slide" data-i={i} data-state={stateOf(i)}>
                <div className="slide__bg" style={bgVars(s)} />
                {s.mode === 'canvas' && s.photoSrc && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    className="slide__photo"
                    src={s.photoSrc}
                    srcSet={s.photoSrcSet || undefined}
                    alt=""
                    style={{
                      '--rise': `${s.rise ?? 0}px`,
                      '--fade-start': `${s.fadeStart ?? 0}%`,
                      '--fade-end': `${s.fadeEnd ?? 100}%`,
                      ...(s.fadeStart === 0 && s.fadeEnd === 0
                        ? { maskImage: 'none', WebkitMaskImage: 'none' }
                        : {}),
                    } as CSSProperties}
                  />
                )}
                {s.mode === 'fullImage' && s.imageSrc && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img className="slide__full" src={s.imageSrc} srcSet={s.imageSrcSet} sizes="100vw" alt="" />
                )}
              </div>
            );
          })}
        </div>

        <div className="hero__subjects" id="subjects">
          {n > 0 && rendered.map((i) => {
            const s = slides[i];
            if (!s || (s.mode !== 'cutout' && s.mode !== 'canvas') || !s.imageSrc) {
              return s ? <span key={s.id} className="sr-only">{s.alt}</span> : null;
            }
            const isCanvas = s.mode === 'canvas';
            return (
              <div key={s.id} className="slide" data-i={i} data-state={stateOf(i)}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  className={`slide__subject${isCanvas ? ' slide__subject--canvas' : ''}`}
                  data-visible-left-pct={s.visibleLeftPct ?? 0}
                  src={s.imageSrc}
                  srcSet={s.imageSrcSet}
                  sizes={isCanvas ? '100vw' : '(min-width: 1100px) 38vw, 90vw'}
                  alt={s.alt}
                  fetchPriority={i === 0 ? 'high' : 'auto'}
                  loading={i === 0 ? 'eager' : 'lazy'}
                  decoding="async"
                  style={{
                    '--rise': `${s.rise ?? 72}px`,
                    '--rise-n': s.rise ?? 0,
                    '--scale': isCanvas ? 1 : (s.scale ?? 1),
                    '--ox': isCanvas ? 0 : (s.offsetX ?? 0),
                    '--oy': isCanvas ? 0 : (s.offsetY ?? 0),
                  } as CSSProperties}
                />
              </div>
            );
          })}
        </div>

        {n > 1 && (
          <div className="hero__click-nav" aria-hidden="true">
            <div
              className="hero__click-zone hero__click-zone--prev"
              title="Previous slide"
              onClick={(e) => {
                e.stopPropagation();
                go(activeIdxRef.current - 1, 'prev');
              }}
            />
            <div
              className="hero__click-zone hero__click-zone--next"
              title="Next slide"
              onClick={(e) => {
                e.stopPropagation();
                go(activeIdxRef.current + 1, 'next');
              }}
            />
          </div>
        )}

        <div className="hero__copy">
          {titleAs === 'p' ? (
            <p className="hero__title">{title}</p>
          ) : (
            <h1 className="hero__title">{title}</h1>
          )}
          {tagline.length > 0 && (
            <p className="hero__tag">
              <span className="hero__tag-text">
                {tagline.map((t, i) => (
                  <span key={i}>
                    {i > 0 && <> <span className="hero__dot" aria-hidden="true">•</span> </>}
                    {t}
                  </span>
                ))}
              </span>
            </p>
          )}
          {actions && <div className="hero__actions">{actions}</div>}
        </div>

        {n > 1 && (
          <>
            <span className="sr-only" aria-live={running ? 'off' : 'polite'}>
              Slide {target + 1} of {n}
            </span>
            {showControls ? (
              <HeroControls
                target={target}
                n={n}
                shown={shown}
                reduced={reduced}
                userPaused={userPaused}
                onPrev={() => go(target - 1, 'prev')}
                onNext={() => go(target + 1, 'next')}
                onTogglePause={() => setUserPaused((p) => !p)}
                onProgressEnd={() => go(shown + 1, 'next')}
              />
            ) : (
              !reduced && (
                <div className="hero__progress sr-only" aria-hidden="true">
                  <i key={target} onAnimationEnd={() => go(shown + 1, 'next')} />
                </div>
              )
            )}
          </>
        )}
      </section>
      {children}
    </div>
  );
}
