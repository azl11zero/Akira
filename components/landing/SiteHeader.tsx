/* eslint-disable react-hooks/exhaustive-deps */
'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState, useRef } from 'react';
import dynamic from 'next/dynamic';

const SearchOverlay = dynamic(() => import('./SearchOverlay'), { ssr: false });
import { useCart } from '@/components/CartContext';

export type NavNode = { id: string; label: string; href: string; soon?: boolean; children?: NavNode[] };

type Props = {
  logo: string;                    // SiteSetting (text) or render your uploaded logo instead
  nav: NavNode[];                  // NavItem records (location: header), tree already built
  soonLabel?: string;              // "Coming soon" text from settings
  cartCount: number | null;        // null hides the cart (shop paused)
  accountHref: string | null;      // null hides the account icon
  onSearch?: () => void;
  onCart?: () => void;
};

const I = ({ children }: { children: React.ReactNode }) => <svg viewBox="0 0 24 24" aria-hidden="true">{children}</svg>;
const Search = () => <I><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></I>;
const User = () => <I><circle cx="12" cy="8" r="4" /><path d="M4.5 21c.6-4 3.8-6.5 7.5-6.5s6.9 2.5 7.5 6.5" /></I>;
const Cart = () => <I><path d="M3 4h2.2l2.1 10.2a1.5 1.5 0 0 0 1.5 1.2h8.5a1.5 1.5 0 0 0 1.5-1.1L20.5 8H6" /><circle cx="9.5" cy="19.5" r="1.4" /><circle cx="17" cy="19.5" r="1.4" /></I>;
const Chevron = () => <I><path d="m6 9 6 6 6-6" /></I>;

interface SearchResult {
  id: string;
  title: string;
  type: 'portfolio' | 'tutorial' | 'page';
  href: string;
  summary?: string | null;
}

export function SiteHeader({ logo, nav, soonLabel = 'Coming soon', cartCount, accountHref, onSearch, onCart }: Props) {
  const pathname = usePathname();
  const [open, setOpen] = useState<string | null>(null);
  const [drawer, setDrawer] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const searchTriggerRef = useRef<HTMLButtonElement | null>(null);
  

  const cartContext = useCart();

  const handleCartClick = () => {
    if (onCart) {
      onCart();
    } else if (cartContext?.openCart) {
      cartContext.openCart();
    }
  };

  const handleSearchClick = () => {
    if (onSearch) {
      onSearch();
    } else {
      setSearchOpen(true);
    }
  };

  const closeSearch = () => {
    setSearchOpen(false);
    setTimeout(() => {
      searchTriggerRef.current?.focus();
    }, 50);
  };

  const effectiveCartCount = cartCount !== null ? (cartContext?.cart ? cartContext.cart.length : cartCount) : null;

  

  // Focus management & keyboard shortcuts (Escape, Tab trap)
  useEffect(() => {
    if (searchOpen) {
      document.body.style.overflow = 'hidden';
      
    } else {
      document.body.style.overflow = drawer ? 'hidden' : '';
    }
  }, [searchOpen, drawer]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (searchOpen) {
          closeSearch();
        } else {
          setOpen(null);
          setDrawer(false);
        }
      }

      
    };

    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [searchOpen, drawer]);

  useEffect(() => {
    setOpen(null);
    setDrawer(false);
    setSearchOpen(false);
  }, [pathname]);

  const active = (href: string) => (href === '/' ? pathname === '/' : pathname.startsWith(href));
  const Soon = ({ on }: { on?: boolean }) => (on ? <span className="tag-soon">{soonLabel}</span> : null);

  return (
    <>
      <header className="site-header" role="banner">
        <div className="site-header__bar" aria-hidden="true" />
        <div className="site-header__inner">
          <Link href="/" className="site-logo">
            {logo}
          </Link>

          <nav aria-label="Main Navigation">
            <ul className="site-nav">
              {nav.map((n) => (
                <li key={n.id} className={`site-nav__item${open === n.id ? ' is-open' : ''}`}>
                  {n.children && n.children.length > 0 ? (
                    <>
                      <button
                        type="button"
                        className={`site-nav__link${active(n.href) ? ' is-active' : ''}`}
                        aria-expanded={open === n.id}
                        aria-haspopup="true"
                        onClick={() => setOpen(open === n.id ? null : n.id)}
                      >
                        {n.label}<Chevron />
                      </button>
                      <ul className="site-nav__menu">
                        {n.children.map((c) => (
                          <li key={c.id}>
                            <Link
                              href={c.href}
                              className={active(c.href) ? 'is-active' : undefined}
                              aria-current={active(c.href) ? 'page' : undefined}
                            >
                              <span>{c.label}</span>
                              <Soon on={c.soon} />
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </>
                  ) : (
                    <Link
                      href={n.href}
                      className={`site-nav__link${active(n.href) ? ' is-active' : ''}`}
                      aria-current={active(n.href) ? 'page' : undefined}
                    >
                      {n.label}
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          </nav>

          <div className="site-actions">
            <button
              ref={searchTriggerRef}
              id="search-btn"
              type="button"
              className="icon-btn"
              aria-label="Search site"
              onClick={handleSearchClick}
            >
              <Search />
            </button>
            {accountHref && (
              <Link href={accountHref} className="icon-btn" aria-label="Account">
                <User />
              </Link>
            )}
            {effectiveCartCount !== null && (
              <button
                type="button"
                className="icon-btn"
                aria-label={`Cart, ${effectiveCartCount} items`}
                onClick={handleCartClick}
              >
                <Cart />
                <span className="cart-badge">{effectiveCartCount}</span>
              </button>
            )}
            <button
              type="button"
              className="icon-btn menu-toggle"
              aria-label="Open menu"
              aria-expanded={drawer}
              onClick={() => setDrawer(true)}
            >
              <I><path d="M4 7h16M4 12h16M4 17h16" /></I>
            </button>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        <div
          className={`site-drawer${drawer ? ' is-open' : ''}`}
          role="dialog"
          aria-modal="true"
          aria-label="Mobile Navigation Menu"
          hidden={!drawer}
        >
          <button
            type="button"
            className="icon-btn site-drawer__close"
            aria-label="Close menu"
            onClick={() => setDrawer(false)}
          >
            <I><path d="M5 5l14 14M19 5L5 19" /></I>
          </button>
          {nav.map((n) => (
            <div key={n.id}>
              <Link href={n.href}>{n.label}</Link>
              {n.children?.map((c) => (
                <Link key={c.id} href={c.href} className="sub">
                  {c.label}
                  <Soon on={c.soon} />
                </Link>
              ))}
            </div>
          ))}
        </div>
      </header>

      <SearchOverlay isOpen={searchOpen} onClose={closeSearch} />
    </>
  );
}
