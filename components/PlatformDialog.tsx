'use client';

import React, { useEffect, useRef } from 'react';
import { PlatformLink } from '@/types';

interface PlatformDialogProps {
  isOpen: boolean;
  onClose: () => void;
  links: PlatformLink[];
  triggerRef?: React.RefObject<HTMLElement | null>;
}

// Bundled Accessible SVG Icons
function PlatformIcon({ iconKey }: { iconKey: string }) {
  const key = iconKey.toLowerCase();

  switch (key) {
    case 'instagram':
      return (
        <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
        </svg>
      );
    case 'tiktok':
      return (
        <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M19.59 6.69a4.83 4.83 0 01-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 01-5.2 1.74 2.89 2.89 0 012.31-4.64c.29 0 .58.04.85.12V9.38a6.34 6.34 0 00-6.62 6.32 6.34 6.34 0 006.34 6.34 6.34 6.34 0 006.34-6.34V8.71a8.2 8.2 0 004.95 1.63v-3.45a4.85 4.85 0 01-1.75-.2z" />
        </svg>
      );
    case 'youtube':
      return (
        <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M23.498 6.186a3.016 3.016 0 00-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 00.502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 002.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 002.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
        </svg>
      );
    case 'twitter':
    case 'x':
      return (
        <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
        </svg>
      );
    case 'discord':
      return (
        <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M20.317 4.37a19.791 19.791 0 00-4.885-1.515.074.074 0 00-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 00-5.487 0 12.64 12.64 0 00-.617-1.25.077.077 0 00-.079-.037A19.736 19.736 0 003.677 4.37a.07.07 0 00-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 00.031.057 19.9 19.9 0 005.993 3.03.078.078 0 00.084-.028c.462-.63.874-1.295 1.226-1.994.021-.041.001-.09-.041-.106a13.107 13.107 0 01-1.872-.892.077.077 0 01-.008-.128 10.2 10.2 0 00.372-.292.074.074 0 01.077-.01c3.929 1.793 8.18 1.793 12.061 0a.074.074 0 01.078.01c.12.098.246.198.373.292a.077.077 0 01-.006.127 12.299 12.299 0 01-1.873.894.077.077 0 00-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 00.084.028 19.839 19.839 0 006.002-3.03.077.077 0 00.032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 00-.031-.028zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z" />
        </svg>
      );
    case 'patreon':
      return (
        <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M15.386.5c-4.764 0-8.64 3.876-8.64 8.64 0 4.75 3.876 8.613 8.64 8.613 4.75 0 8.614-3.864 8.614-8.613C24 4.376 20.136.5 15.386.5zM0 23.5h4.19V.5H0v23z" />
        </svg>
      );
    case 'twitch':
      return (
        <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M2.149 0L.537 4.119v16.143h5.373v3.738h3.761l3.762-3.738h4.835L23.463 15V0H2.149zm19.164 13.91l-3.224 3.224H12.91l-3.224 3.224v-3.224H5.91V2.149h15.403v11.761zM17.015 6.433h-2.149v6.433h2.149V6.433zm-5.373 0H9.493v6.433h2.149V6.433z" />
        </svg>
      );
    default:
      return (
        <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 17.93c-3.95-.49-7-3.85-7-7.93 0-.62.08-1.21.21-1.79L9 15v1c0 1.1.9 2 2 2v1.93zm6.9-2.54c-.26-.81-1-1.39-1.9-1.39h-1v-3c0-.55-.45-1-1-1H8v-2h2c.55 0 1-.45 1-1V7h2c1.1 0 2-.9 2-2v-.41c2.93 1.19 5 4.06 5 7.41 0 2.08-.8 3.97-2.1 5.39z" />
        </svg>
      );
  }
}

export default function PlatformDialog({
  isOpen,
  onClose,
  links,
  triggerRef,
}: PlatformDialogProps) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  const lastActiveElementRef = useRef<HTMLElement | null>(null);

  // Validate https:// URLs only
  const validLinks = links.filter((link) => {
    try {
      const url = new URL(link.url);
      return url.protocol === 'https:';
    } catch {
      return false;
    }
  });

  // Handle escape key, focus trapping, and focus restoration
  useEffect(() => {
    if (!isOpen) return;

    // In WebKit, clicking a button element moves focus to document.body rather than
    // the button. We prioritize explicit triggerRef, then non-body activeElement,
    // then fallback to #hero-platforms-btn.
    const currentTrigger = triggerRef?.current;
    const active = document.activeElement as HTMLElement | null;
    const trigger =
      currentTrigger ||
      (active && active !== document.body ? active : document.getElementById('hero-platforms-btn'));
    lastActiveElementRef.current = trigger;

    // Immediate focus + RAF fallback for cross-browser reliability
    closeButtonRef.current?.focus();
    const rafId = requestAnimationFrame(() => {
      closeButtonRef.current?.focus();
    });

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onCloseRef.current();
        return;
      }

      if (e.key === 'Tab') {
        if (!dialogRef.current) return;
        const focusables = Array.from(
          dialogRef.current.querySelectorAll<HTMLElement>(
            'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
          )
        ).filter((el) => !el.hasAttribute('disabled') && el.tabIndex !== -1);

        if (focusables.length === 0) return;

        const firstElement = focusables[0];
        const lastElement = focusables[focusables.length - 1];

        if (e.shiftKey) {
          if (document.activeElement === firstElement || document.activeElement === dialogRef.current) {
            e.preventDefault();
            lastElement.focus();
          }
        } else {
          if (document.activeElement === lastElement) {
            e.preventDefault();
            firstElement.focus();
          }
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('keydown', handleKeyDown);
      const toFocus = currentTrigger || lastActiveElementRef.current;
      if (toFocus && typeof toFocus.focus === 'function') {
        toFocus.focus();
        requestAnimationFrame(() => {
          toFocus.focus();
        });
      }
    };
  }, [isOpen, triggerRef]);

  if (!isOpen || validLinks.length === 0) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="platforms-dialog-title"
      data-ui
      onClick={onClose}
    >
      <div
        ref={dialogRef}
        className="w-full max-w-md bg-paper border-2 border-border-subtle p-6 sm:p-8"
        data-ui
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between pb-4 border-b-2 border-border-subtle mb-6">
          <h2 id="platforms-dialog-title" className="font-display text-2xl text-ink">
            Official Channels &amp; Stores
          </h2>
          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            className="text-2xl font-bold p-1 text-ink hover:text-brand-red"
            aria-label="Close Platforms Dialog"
          >
            &times;
          </button>
        </div>

        <p className="text-sm text-ink-secondary mb-6 leading-relaxed">
          Connect with Akira Cozer across verified fabrication archives, livestreams, and community platforms.
        </p>

        <ul className="space-y-3">
          {validLinks.map((link) => (
            <li key={link.id}>
              <a
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between p-3.5 border-2 border-border-subtle hover:border-ink hover:bg-paper-soft transition-[border-color,background-color] group"
              >
                <div className="flex items-center gap-3 text-ink group-hover:text-brand-red transition-colors">
                  <PlatformIcon iconKey={link.iconKey} />
                  <span className="font-body font-bold text-sm tracking-wider uppercase">
                    {link.label}
                  </span>
                </div>
                <span className="text-ink-secondary text-sm group-hover:translate-x-1 transition-transform" aria-hidden="true">
                  &rarr;
                </span>
              </a>
            </li>
          ))}
        </ul>

        <div className="pt-6 mt-6 border-t-2 border-border-subtle text-center text-xs text-ink-secondary">
          Links verified with HTTPS and secure rel=&quot;noopener noreferrer&quot;.
        </div>
      </div>
    </div>
  );
}
