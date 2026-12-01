import React from 'react';
import Link from 'next/link';

export const metadata = {
  title: 'Page Not Found • Akira Cozer Atelier',
};

export default function NotFound() {
  return (
    <main id="main-content" tabIndex={-1} className="min-h-[70vh] flex items-center justify-center px-6 py-24 text-center">
      <div className="max-w-md mx-auto">
        <p className="font-body text-xs font-bold uppercase tracking-widest text-brand-red mb-3">
          Error 404 • Missing Blueprint
        </p>
        <h1 className="font-display text-4xl md:text-5xl text-ink mb-4 font-normal">
          Page Not Found
        </h1>
        <p className="font-body text-ink/70 text-sm md:text-base mb-8 leading-relaxed">
          The requested page or blueprint pattern does not exist, has been moved, or remains unpublished.
        </p>
        <div className="flex justify-center gap-4">
          <Link
            href="/"
            className="hero-btn inline-flex items-center justify-center px-6 py-3 bg-ink text-paper text-sm uppercase tracking-wider font-display hover:bg-brand-red transition-colors"
          >
            Return to Atelier Home
          </Link>
        </div>
      </div>
    </main>
  );
}
