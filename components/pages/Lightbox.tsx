'use client';

import React, { useEffect, useRef } from 'react';
import type { PageItem } from '@/lib/page-items';

export type LightboxProps = {
  items: PageItem[];
  activeIdx: number | null;
  onClose: () => void;
  onNavigate: (idx: number) => void;
  triggerEl?: HTMLElement | null;
};

export function Lightbox({ items, activeIdx, onClose, onNavigate, triggerEl }: LightboxProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const triggerRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (triggerEl) {
      triggerRef.current = triggerEl;
    }
  }, [triggerEl]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (activeIdx !== null && !dialog.open) {
      try {
        dialog.showModal();
      } catch {
        // Fallback for browsers with restricted showModal
      }
    } else if (activeIdx === null && dialog.open) {
      dialog.close();
    }
  }, [activeIdx]);

  const handleClose = () => {
    const dialog = dialogRef.current;
    if (dialog && dialog.open) {
      dialog.close();
    }
    onClose();
    if (triggerRef.current) {
      triggerRef.current.focus();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDialogElement>) => {
    if (activeIdx === null || items.length === 0) return;

    if (e.key === 'Escape') {
      e.preventDefault();
      handleClose();
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      const prev = (activeIdx - 1 + items.length) % items.length;
      onNavigate(prev);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      const next = (activeIdx + 1) % items.length;
      onNavigate(next);
    }
  };

  const currentItem = activeIdx !== null ? items[activeIdx] : null;

  return (
    <dialog
      ref={dialogRef}
      onKeyDown={handleKeyDown}
      onClose={() => {
        onClose();
        if (triggerRef.current) {
          triggerRef.current.focus();
        }
      }}
      onClick={(e) => {
        // Click on backdrop closes
        if (e.target === dialogRef.current) {
          handleClose();
        }
      }}
      aria-label="Image lightbox"
      aria-modal="true"
      className="m-0 p-0 border-0 bg-transparent text-white max-w-none max-h-none w-full h-full backdrop:bg-black/90 focus:outline-none"
      style={{
        display: activeIdx !== null ? 'flex' : 'none',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        position: 'fixed',
        inset: 0,
        zIndex: 9999,
      }}
    >
      {currentItem && (
        <div
          className="relative max-w-[92vw] max-h-[90vh] flex flex-col items-center justify-center p-4"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Close button */}
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close lightbox"
            className="absolute -top-12 right-0 text-white/80 hover:text-white text-3xl font-light p-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-white transition-opacity duration-150 motion-reduce:transition-none"
          >
            &times;
          </button>

          {/* Navigation arrows */}
          {items.length > 1 && (
            <>
              <button
                type="button"
                onClick={() => onNavigate((activeIdx! - 1 + items.length) % items.length)}
                aria-label="Previous image"
                className="absolute left-0 sm:-left-16 top-1/2 -translate-y-1/2 text-white/80 hover:text-white text-4xl p-4 focus:outline-none focus-visible:ring-2 focus-visible:ring-white transition-opacity duration-150 motion-reduce:transition-none"
              >
                &#8249;
              </button>
              <button
                type="button"
                onClick={() => onNavigate((activeIdx! + 1) % items.length)}
                aria-label="Next image"
                className="absolute right-0 sm:-right-16 top-1/2 -translate-y-1/2 text-white/80 hover:text-white text-4xl p-4 focus:outline-none focus-visible:ring-2 focus-visible:ring-white transition-opacity duration-150 motion-reduce:transition-none"
              >
                &#8250;
              </button>
            </>
          )}

          {/* Image */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={currentItem.url}
            srcSet={currentItem.srcSet}
            alt={currentItem.title}
            width={currentItem.width || 1200}
            height={currentItem.height || 900}
            className="max-h-[75vh] max-w-[90vw] w-auto h-auto object-contain block select-none"
          />

          {/* Caption & Counter */}
          <div className="mt-4 text-center max-w-[70ch]">
            <p className="text-[16px] text-white/95 m-0 font-medium">
              {currentItem.title}
            </p>
            {items.length > 1 && (
              <p className="text-[13px] text-white/60 mt-1 mb-0">
                {activeIdx! + 1} of {items.length}
              </p>
            )}
          </div>
        </div>
      )}
    </dialog>
  );
}
