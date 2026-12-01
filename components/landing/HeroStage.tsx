'use client';

import React, { ReactNode } from 'react';
import { LandingStage } from './LandingStage';
import type { HeroSlide } from './types';

export type HeroStageProps = {
  slides: HeroSlide[];
  title: string;
  tagline: string[];
  intervalMs: number;
  actions?: ReactNode;
  children?: ReactNode;
  showControls?: boolean;
  titleAs?: 'h1' | 'p';
};

export function HeroStage({
  slides,
  title,
  tagline,
  intervalMs,
  actions,
  children,
  showControls = false,
  titleAs = 'h1',
}: HeroStageProps) {
  return (
    <LandingStage
      slides={slides}
      title={title}
      tagline={tagline}
      intervalMs={intervalMs}
      actions={actions}
      showControls={showControls}
      titleAs={titleAs}
    >
      {children}
    </LandingStage>
  );
}
