'use client';

import { useState, useRef } from 'react';
import Link from 'next/link';
import { PlatformLink } from '@/types';
import dynamic from 'next/dynamic';
const PlatformDialog = dynamic(() => import('@/components/PlatformDialog'), { ssr: false });

type Props = {
  platformLinks: PlatformLink[];
  shopEnabled: boolean;
  soonLabel?: string;
};

export function HeroActions({ platformLinks, shopEnabled, soonLabel = 'Coming soon' }: Props) {
  const [isPlatformDialogOpen, setIsPlatformDialogOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);

  const validLinks = platformLinks.filter((link) => {
    if (!link.visible) return false;
    try {
      const url = new URL(link.url);
      return url.protocol === 'https:';
    } catch {
      return false;
    }
  });

  return (
    <>
      {validLinks.length > 0 && (
        <button
          ref={triggerRef}
          type="button"
          id="hero-platforms-btn"
          className="hero-btn"
          onClick={() => setIsPlatformDialogOpen(true)}
        >
          Platforms
        </button>
      )}
      <Link href="/patterns" className="hero-btn">
        Shop
        {!shopEnabled && soonLabel && soonLabel.length <= 15 && (
          <span className="tag-soon">{soonLabel}</span>
        )}
      </Link>
      <PlatformDialog
        isOpen={isPlatformDialogOpen}
        onClose={() => setIsPlatformDialogOpen(false)}
        links={validLinks}
        triggerRef={triggerRef}
      />
    </>
  );
}
