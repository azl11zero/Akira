'use client';

import React, { useState, useRef } from 'react';
import type { PageItem } from '@/lib/page-items';
import { EmptyState } from './EmptyState';
import { ImageItem } from './ImageItem';
import { PdfItem } from './PdfItem';
import dynamic from 'next/dynamic';
const Lightbox = dynamic(() => import('./Lightbox').then((mod) => mod.Lightbox), { ssr: false });

export type ItemFlowProps = {
  items: PageItem[];
  variant: 'stack' | 'masonry' | 'grid';
};

export function ItemFlow({ items, variant }: ItemFlowProps) {
  const [activeLightboxIdx, setActiveLightboxIdx] = useState<number | null>(null);
  const [triggerEl, setTriggerEl] = useState<HTMLElement | null>(null);

  if (!items || items.length === 0) {
    return <EmptyState />;
  }

  // Filter only images for lightbox navigation
  const imageItems = items.filter((it) => it.kind === 'IMAGE');

  const handleImageClick = (item: PageItem, e: React.MouseEvent<HTMLElement>) => {
    const idx = imageItems.findIndex((img) => img.id === item.id);
    if (idx !== -1) {
      setTriggerEl(e.currentTarget);
      setActiveLightboxIdx(idx);
    }
  };

  return (
    <>
      {variant === 'stack' && (
        <div className="max-w-[960px] mx-auto w-full flex flex-col gap-12">
          {items.map((item, index) =>
            item.kind === 'PDF' ? (
              <PdfItem key={item.id} item={item} />
            ) : (
              <ImageItem
                key={item.id}
                item={item}
                index={index}
                variant="stack"
                onClick={undefined}
              />
            )
          )}
        </div>
      )}

      {variant === 'masonry' && (
        <div className="item-flow-masonry w-full">
          {items.map((item, index) =>
            item.kind === 'PDF' ? (
              <div key={item.id} className="mb-5">
                <PdfItem item={item} />
              </div>
            ) : (
              <div key={item.id} className="mb-5">
                <ImageItem
                  item={item}
                  index={index}
                  variant="masonry"
                  onClick={(e?: any) => {
                    const el = e?.currentTarget as HTMLElement | null;
                    const idx = imageItems.findIndex((img) => img.id === item.id);
                    if (idx !== -1) {
                      setTriggerEl(el);
                      setActiveLightboxIdx(idx);
                    }
                  }}
                />
              </div>
            )
          )}
        </div>
      )}

      {variant === 'grid' && (
        <div className="item-flow-grid w-full">
          {items.map((item, index) =>
            item.kind === 'PDF' ? (
              <PdfItem key={item.id} item={item} />
            ) : (
              <ImageItem
                key={item.id}
                item={item}
                index={index}
                variant="grid"
                onClick={(e?: any) => {
                  const el = e?.currentTarget as HTMLElement | null;
                  const idx = imageItems.findIndex((img) => img.id === item.id);
                  if (idx !== -1) {
                    setTriggerEl(el);
                    setActiveLightboxIdx(idx);
                  }
                }}
              />
            )
          )}
        </div>
      )}

      {/* Client Lightbox */}
      {imageItems.length > 0 && (
        <Lightbox
          items={imageItems}
          activeIdx={activeLightboxIdx}
          onClose={() => setActiveLightboxIdx(null)}
          onNavigate={(newIdx) => setActiveLightboxIdx(newIdx)}
          triggerEl={triggerEl}
        />
      )}
    </>
  );
}
