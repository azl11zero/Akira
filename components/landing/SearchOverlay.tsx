'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';

export type SearchResult = {
  id: string;
  title: string;
  href: string;
  type: 'portfolio' | 'tutorial' | 'page';
};

export type SearchOverlayProps = {
  isOpen: boolean;
  onClose: () => void;
};

export function SearchOverlay({ isOpen, onClose }: SearchOverlayProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const searchModalRef = useRef<HTMLDivElement | null>(null);

  // Focus trap inside search modal
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => {
        searchInputRef.current?.focus();
      }, 50);
    }
  }, [isOpen]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isOpen) return;

      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        return;
      }

      // Tab trap inside search modal
      if (e.key === 'Tab' && searchModalRef.current) {
        const focusable = searchModalRef.current.querySelectorAll<HTMLElement>(
          'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
        );
        if (focusable.length > 0) {
          const first = focusable[0];
          const last = focusable[focusable.length - 1];
          if (e.shiftKey && document.activeElement === first) {
            e.preventDefault();
            last.focus();
          } else if (!e.shiftKey && document.activeElement === last) {
            e.preventDefault();
            first.focus();
          }
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  // Live search debounced fetch
  useEffect(() => {
    if (!isOpen || searchQuery.trim().length < 2) {
      setSearchResults([]);
      setIsSearching(false);
      return;
    }

    const timer = setTimeout(async () => {
      setIsSearching(true);
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(searchQuery.trim())}`);
        if (res.ok) {
          const data = await res.json();
          setSearchResults(data.results || []);
        } else {
          setSearchResults([]);
        }
      } catch {
        setSearchResults([]);
      } finally {
        setIsSearching(false);
      }
    }, 200);

    return () => clearTimeout(timer);
  }, [searchQuery, isOpen]);

  if (!isOpen) return null;

  return (
    <div
      id="search-dialog"
      className="fixed inset-0 z-50 bg-black/25"
      role="dialog"
      aria-modal="true"
      aria-label="Search"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={searchModalRef}
        className="w-full bg-white border-b border-[#e4dedc] shadow-lg"
        style={{
          paddingLeft: '3.2vw',
          paddingRight: '3.2vw',
          paddingTop: '2rem',
          paddingBottom: '2.5rem',
        }}
      >
        <div className="max-w-[1400px] mx-auto w-full">
          <div className="flex items-center gap-4">
            <input
              ref={searchInputRef}
              id="search-input"
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search portfolio, tutorials, pages..."
              aria-label="Search portfolio, tutorials, and pages"
              className="w-full h-12 px-4 border border-[#e4dedc] text-[#0b0b0b] bg-white text-base focus:outline-none focus:ring-2 focus:ring-[#8f0a0a] focus:border-transparent transition-all"
            />
            <button
              type="button"
              onClick={onClose}
              aria-label="Close search"
              className="h-12 px-6 bg-white border border-[#e4dedc] text-[#0b0b0b] text-sm font-medium hover:bg-[#f6f2f1] transition-colors flex-shrink-0"
            >
              Close
            </button>
          </div>

          {/* Grouped Results Area */}
          <div className="mt-6 max-h-[60vh] overflow-y-auto">
            {isSearching && (
              <p className="text-sm text-[#5b5b5b] py-4 text-center">
                Searching atelier archives...
              </p>
            )}

            {!isSearching && searchQuery.trim().length >= 2 && searchResults.length === 0 && (
              <p className="text-sm text-[#5b5b5b] py-4 text-center">
                No matching results found for &quot;{searchQuery}&quot;.
              </p>
            )}

            {!isSearching && searchQuery.trim().length < 2 && (
              <p className="text-xs text-[#5b5b5b] py-4 text-center uppercase tracking-wider">
                Type at least 2 characters to search archives
              </p>
            )}

            {!isSearching && searchResults.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pt-4">
                {/* Portfolio */}
                {searchResults.filter((r) => r.type === 'portfolio').length > 0 && (
                  <div data-testid="search-group-portfolio">
                    <h3
                      className="text-lg text-[#0b0b0b] mb-3"
                      style={{
                        fontFamily: "var(--font-display, 'DM Serif Display'), Georgia, serif",
                        fontWeight: 400,
                      }}
                    >
                      Portfolio
                    </h3>
                    <ul className="space-y-2">
                      {searchResults
                        .filter((r) => r.type === 'portfolio')
                        .map((item) => (
                          <li key={item.id}>
                            <Link
                              href={item.href}
                              onClick={onClose}
                              className="text-[#0b0b0b] text-[15px] no-underline hover:underline transition-all duration-150 block"
                            >
                              {item.title}
                            </Link>
                          </li>
                        ))}
                    </ul>
                  </div>
                )}

                {/* Tutorials */}
                {searchResults.filter((r) => r.type === 'tutorial').length > 0 && (
                  <div data-testid="search-group-tutorials">
                    <h3
                      className="text-lg text-[#0b0b0b] mb-3"
                      style={{
                        fontFamily: "var(--font-display, 'DM Serif Display'), Georgia, serif",
                        fontWeight: 400,
                      }}
                    >
                      Tutorials
                    </h3>
                    <ul className="space-y-2">
                      {searchResults
                        .filter((r) => r.type === 'tutorial')
                        .map((item) => (
                          <li key={item.id}>
                            <Link
                              href={item.href}
                              onClick={onClose}
                              className="text-[#0b0b0b] text-[15px] no-underline hover:underline transition-all duration-150 block"
                            >
                              {item.title}
                            </Link>
                          </li>
                        ))}
                    </ul>
                  </div>
                )}

                {/* Pages */}
                {searchResults.filter((r) => r.type === 'page').length > 0 && (
                  <div data-testid="search-group-pages">
                    <h3
                      className="text-lg text-[#0b0b0b] mb-3"
                      style={{
                        fontFamily: "var(--font-display, 'DM Serif Display'), Georgia, serif",
                        fontWeight: 400,
                      }}
                    >
                      Pages
                    </h3>
                    <ul className="space-y-2">
                      {searchResults
                        .filter((r) => r.type === 'page')
                        .map((item) => (
                          <li key={item.id}>
                            <Link
                              href={item.href}
                              onClick={onClose}
                              className="text-[#0b0b0b] text-[15px] no-underline hover:underline transition-all duration-150 block"
                            >
                              {item.title}
                            </Link>
                          </li>
                        ))}
                    </ul>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default SearchOverlay;
