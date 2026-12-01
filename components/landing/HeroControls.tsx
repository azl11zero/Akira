'use client';

import React from 'react';

export type HeroControlsProps = {
  target: number;
  n: number;
  shown: number;
  reduced: boolean;
  userPaused: boolean;
  onPrev: () => void;
  onNext: () => void;
  onTogglePause: () => void;
  onProgressEnd: () => void;
};

export function HeroControls({
  target,
  n,
  shown,
  reduced,
  userPaused,
  onPrev,
  onNext,
  onTogglePause,
  onProgressEnd,
}: HeroControlsProps) {
  return (
    <div className="hero__controls">
      <span
        id="hero-counter"
        className="hero__counter"
        data-current={target + 1}
        aria-label={`Slide ${target + 1} of ${n}`}
      >
        {String(target + 1).padStart(2, '0')} / {String(n).padStart(2, '0')}
      </span>
      {!reduced && (
        <div className="hero__progress" aria-hidden="true">
          <i key={target} onAnimationEnd={onProgressEnd} />
        </div>
      )}
      <button
        type="button"
        id="hero-prev-btn"
        className="hero__ctl"
        onClick={onPrev}
        aria-label="Previous slide"
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M15 5l-7 7 7 7" />
        </svg>
      </button>
      <button
        type="button"
        id="hero-next-btn"
        className="hero__ctl"
        onClick={onNext}
        aria-label="Next slide"
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M9 5l7 7-7 7" />
        </svg>
      </button>
      {!reduced && (
        <button
          type="button"
          id="hero-pause-btn"
          className="hero__ctl hero__ctl--pause"
          onClick={onTogglePause}
          aria-label={userPaused ? 'Resume slideshow' : 'Pause slideshow'}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            {userPaused ? <path d="M8 5l11 7-11 7z" /> : <path d="M9 5v14M15 5v14" />}
          </svg>
        </button>
      )}
    </div>
  );
}

export default HeroControls;
