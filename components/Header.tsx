'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useCart } from './CartContext';

export default function Header() {
  const pathname = usePathname();
  const { cart, openCart } = useCart();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const isActive = (path: string) => pathname === path;

  return (
    <>
      <header className="site-header" role="banner">
        <div className="max-w-[1400px] mx-auto px-6 lg:px-12 h-full header-inner">
          
          {/* Logo (Bold High-Contrast Serif) */}
          <Link href="/" className="font-display font-extrabold text-2xl lg:text-3xl text-ink tracking-tight hover:text-brand-red transition-colors">
            akiracozer.com
          </Link>

          {/* Primary Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-6 xl:gap-8" aria-label="Main Navigation">
            <Link
              href="/"
              className={`font-body text-sm font-bold uppercase tracking-wider py-2 transition-colors relative ${
                isActive('/') ? 'text-brand-red' : 'text-ink hover:text-brand-red'
              }`}
            >
              Home
              {isActive('/') && (
                <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-brand-red" />
              )}
            </Link>

            {/* Shop Dropdown */}
            <div className="relative group">
              <Link
                href="/patterns"
                className={`font-body text-base font-bold uppercase tracking-wider py-2 flex items-center gap-1 transition-colors ${
                  pathname.startsWith('/patterns') ? 'text-brand-red' : 'text-ink hover:text-brand-red'
                }`}
              >
                Shop
                <svg width="10" height="6" viewBox="0 0 10 6" fill="currentColor" aria-hidden="true">
                  <path d="M1 1L5 5L9 1" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </Link>
              <div
                className="absolute top-full left-0 min-w-[240px] bg-paper border-2 border-border-subtle p-2 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-opacity duration-200 z-50"
                role="menu"
                data-ui
                aria-hidden="true"
              >
                <Link href="/patterns" className="block px-4 py-2 text-sm font-semibold text-ink hover:bg-paper-soft hover:text-brand-red" role="menuitem">
                  All Blueprint Patterns
                </Link>
                <Link href="/patterns?cat=armor" className="block px-4 py-2 text-sm font-semibold text-ink hover:bg-paper-soft hover:text-brand-red" role="menuitem">
                  Full Armor Sets
                </Link>
                <Link href="/patterns?cat=helmets" className="block px-4 py-2 text-sm font-semibold text-ink hover:bg-paper-soft hover:text-brand-red" role="menuitem">
                  Helmets &amp; Visors
                </Link>
                <Link href="/patterns?cat=props" className="block px-4 py-2 text-sm font-semibold text-ink hover:bg-paper-soft hover:text-brand-red" role="menuitem">
                  Artisan Weapon Templates
                </Link>
              </div>
            </div>

            {/* Categories Dropdown */}
            <div className="relative group">
              <button
                type="button"
                className="font-body text-base font-bold uppercase tracking-wider py-2 flex items-center gap-1 text-ink hover:text-brand-red transition-colors"
                aria-haspopup="true"
              >
                Categories
                <svg width="10" height="6" viewBox="0 0 10 6" fill="currentColor" aria-hidden="true">
                  <path d="M1 1L5 5L9 1" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
              <div
                className="absolute top-full left-0 min-w-[240px] bg-paper border-2 border-border-subtle p-2 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-opacity duration-200 z-50"
                role="menu"
                data-ui
                aria-hidden="true"
              >
                <Link href="/patterns?format=pdf" className="block px-4 py-2 text-sm font-semibold text-ink hover:bg-paper-soft hover:text-brand-red" role="menuitem">
                  EVA Foam Patterns (PDF)
                </Link>
                <Link href="/patterns?format=stl" className="block px-4 py-2 text-sm font-semibold text-ink hover:bg-paper-soft hover:text-brand-red" role="menuitem">
                  3D Print Models (STL)
                </Link>
                <Link href="/patterns?format=dxf" className="block px-4 py-2 text-sm font-semibold text-ink hover:bg-paper-soft hover:text-brand-red" role="menuitem">
                  Laser Schematics (DXF/SVG)
                </Link>
              </div>
            </div>

            <Link
              href="/portfolio"
              className={`font-body text-base font-bold uppercase tracking-wider py-2 transition-colors ${
                isActive('/portfolio') ? 'text-brand-red' : 'text-ink hover:text-brand-red'
              }`}
            >
              Portfolio
            </Link>

            <Link
              href="/tutorials"
              className={`font-body text-base font-bold uppercase tracking-wider py-2 transition-colors ${
                isActive('/tutorials') ? 'text-brand-red' : 'text-ink hover:text-brand-red'
              }`}
            >
              Tutorials
            </Link>

            <Link
              href="/about"
              className={`font-body text-base font-bold uppercase tracking-wider py-2 transition-colors ${
                isActive('/about') ? 'text-brand-red' : 'text-ink hover:text-brand-red'
              }`}
            >
              About
            </Link>

            <Link
              href="/#featured"
              className="font-body text-base font-bold uppercase tracking-wider py-2 text-ink hover:text-brand-red transition-colors"
            >
              Featured
            </Link>

            <Link
              href="/contact"
              className={`font-body text-base font-bold uppercase tracking-wider py-2 transition-colors ${
                isActive('/contact') ? 'text-brand-red' : 'text-ink hover:text-brand-red'
              }`}
            >
              Contact
            </Link>
          </nav>

          {/* Right Action Icons */}
          <div className="flex items-center gap-4 lg:gap-5">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="w-10 h-10 flex items-center justify-center text-ink hover:text-brand-red transition-colors"
              aria-label="Open Search"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <circle cx="11" cy="11" r="8" />
                <line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
            </button>

            <Link
              href="/account"
              className="w-10 h-10 flex items-center justify-center text-ink hover:text-brand-red transition-colors"
              aria-label="My Account"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                <circle cx="12" cy="7" r="4" />
              </svg>
            </Link>

            <button
              type="button"
              onClick={openCart}
              className="w-10 h-10 flex items-center justify-center text-ink hover:text-brand-red transition-colors relative"
              aria-label={`Open Cart with ${cart.length} items`}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <circle cx="9" cy="21" r="1" />
                <circle cx="20" cy="21" r="1" />
                <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
              </svg>
              {cart.length > 0 && (
                <span className="absolute top-1 right-0 bg-brand-red text-white text-[12px] font-bold px-1.5 py-0.5 rounded-full min-w-[18px] text-center leading-none">
                  {cart.length}
                </span>
              )}
            </button>

            {/* Mobile Menu Toggle */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden flex flex-col justify-center gap-1.5 w-10 h-10 p-2"
              aria-label="Toggle Navigation Drawer"
              aria-expanded={mobileMenuOpen}
            >
              <span className="block w-full h-[2px] bg-ink" />
              <span className="block w-full h-[2px] bg-ink" />
              <span className="block w-full h-[2px] bg-ink" />
            </button>
          </div>

        </div>
      </header>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm lg:hidden flex">
          <div className="w-[300px] bg-paper h-full p-6 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between pb-6 border-b-2 border-border-subtle">
                <span className="font-display font-extrabold text-xl">akiracozer.com</span>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  className="text-2xl font-bold p-1"
                  aria-label="Close Navigation"
                >
                  &times;
                </button>
              </div>
              <nav className="flex flex-col gap-4 mt-6">
                <Link href="/" onClick={() => setMobileMenuOpen(false)} className="text-lg font-bold">Home</Link>
                <Link href="/patterns" onClick={() => setMobileMenuOpen(false)} className="text-lg font-bold">Shop Patterns</Link>
                <Link href="/portfolio" onClick={() => setMobileMenuOpen(false)} className="text-lg font-bold">Portfolio</Link>
                <Link href="/tutorials" onClick={() => setMobileMenuOpen(false)} className="text-lg font-bold">Tutorials</Link>
                <Link href="/about" onClick={() => setMobileMenuOpen(false)} className="text-lg font-bold">About</Link>
                <Link href="/contact" onClick={() => setMobileMenuOpen(false)} className="text-lg font-bold">Contact</Link>
                <Link href="/account" onClick={() => setMobileMenuOpen(false)} className="text-lg font-bold">My Account</Link>
                <Link href="/admin" onClick={() => setMobileMenuOpen(false)} className="text-lg font-bold text-brand-red">Admin Panel</Link>
              </nav>
            </div>
            <p className="text-sm text-ink-secondary">
              &copy; 2026 Akira Cozer. Verified 1:1 Scale Standards.
            </p>
          </div>
          <div className="flex-grow" onClick={() => setMobileMenuOpen(false)} />
        </div>
      )}

      {/* Search Overlay */}
      {searchOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-start justify-center pt-24 px-4">
          <div className="bg-paper w-full max-w-xl p-6 border-2 border-border-strong relative">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display font-bold text-xl text-ink">Search Blueprints &amp; Guides</h3>
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                className="text-2xl font-bold leading-none p-1"
                aria-label="Close Search"
              >
                &times;
              </button>
            </div>
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search patterns, helmets, EVA foam..."
              className="w-full px-4 py-3 border-2 border-border-strong text-base outline-none focus:border-brand-red"
              autoFocus
            />
            <div className="mt-4 text-sm text-ink-secondary">
              {searchQuery ? (
                <p>Showing matching blueprints and fabrication guides for &ldquo;{searchQuery}&rdquo;...</p>
              ) : (
                <p>Type above to query blueprints, build books, and portfolio masterworks.</p>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
