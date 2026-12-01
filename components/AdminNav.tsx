'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

export default function AdminNav() {
  const pathname = usePathname();

  const links = [
    { label: 'Dashboard', href: '/admin' },
    { label: 'Setup Checklist', href: '/admin/setup' },
    { label: 'Portfolio', href: '/admin/portfolio' },
    { label: 'Build Books', href: '/admin/build-books' },
    { label: 'Featured Builds', href: '/admin/featured-builds' },
    { label: 'Pages & Content', href: '/admin/pages' },
    { label: 'FAQ', href: '/admin/faq' },
    { label: 'Inbox', href: '/admin/messages' },
    { label: 'Hero Slides', href: '/admin/slides' },
    { label: 'Featured Tiles', href: '/admin/tiles' },
    { label: 'Navigation', href: '/admin/navigation' },
    { label: 'Platforms', href: '/admin/platforms' },
    { label: 'Settings', href: '/admin/settings' },
  ];

  return (
    <nav className="flex items-center gap-2 overflow-x-auto pb-4 mb-8 border-b-2 border-white/10" aria-label="Admin Navigation Tabs">
      {links.map((link) => {
        const isActive = pathname === link.href;
        return (
          <Link
            key={link.href}
            href={link.href}
            className={`px-4 py-2 font-body font-bold text-xs uppercase tracking-wider transition-colors whitespace-nowrap ${
              isActive
                ? 'bg-brand-red text-white'
                : 'bg-white/5 text-white/70 hover:bg-white/10 hover:text-white'
            }`}
          >
            {link.label}
          </Link>
        );
      })}
    </nav>
  );
}
