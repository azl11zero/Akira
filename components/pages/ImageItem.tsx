import React from 'react';
import type { PageItem } from '@/lib/page-items';

export type ImageItemProps = {
  item: PageItem;
  index: number;
  variant?: 'stack' | 'masonry' | 'grid';
  onClick?: () => void;
};

export function ImageItem({ item, index, variant = 'grid', onClick }: ImageItemProps) {
  const isEager = index < 3;
  const w = item.width || (variant === 'grid' ? 800 : 1200);
  const h = item.height || (variant === 'grid' ? 1000 : 800);
  const isClickable = Boolean(onClick);

  return (
    <figure
      className={`m-0 p-0 block transition-opacity duration-150 hover:opacity-85 motion-reduce:transition-none ${
        isClickable ? 'cursor-pointer' : ''
      }`}
      onClick={onClick}
      role={isClickable ? 'button' : undefined}
      tabIndex={isClickable ? 0 : undefined}
      onKeyDown={
        isClickable
          ? (e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onClick?.();
              }
            }
          : undefined
      }
      aria-label={isClickable ? `View ${item.title} in lightbox` : undefined}
    >
      {variant === 'stack' && (
        <h3
          className="text-ink mb-3 leading-snug"
          style={{
            fontFamily: "var(--font-display, 'DM Serif Display'), Georgia, serif",
            fontWeight: 400,
            fontSize: '22px',
          }}
        >
          {item.title}
        </h3>
      )}

      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={item.url}
        srcSet={item.srcSet}
        alt={item.title}
        width={w}
        height={h}
        loading={isEager ? 'eager' : 'lazy'}
        fetchPriority={isEager ? 'high' : 'auto'}
        decoding="async"
        className={`w-full block ${
          variant === 'grid'
            ? 'aspect-[4/5] object-cover'
            : variant === 'stack'
            ? 'h-auto object-cover'
            : 'h-auto'
        }`}
      />

      {variant !== 'stack' && (
        <figcaption
          className="mt-2.5 leading-normal"
          style={{
            fontSize: '15px',
            color: '#5b5b5b',
          }}
        >
          {item.title}
        </figcaption>
      )}
    </figure>
  );
}
