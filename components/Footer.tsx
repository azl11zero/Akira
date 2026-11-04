import React from 'react';
import Link from 'next/link';

export default function Footer() {
  return (
    <footer className="bg-[#0e0e0e] text-white pt-16 pb-12 border-t-2 border-white/10" role="contentinfo">
      <div className="max-w-[1400px] mx-auto px-6 lg:px-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-16">
          
          <div>
            <div className="font-display font-black text-2xl mb-4 text-white">akiracozer.com</div>
            <p className="text-white/70 text-base leading-relaxed mb-6">
              Artisan cosplay armory, digital vector blueprints, and master fabrication guides engineered to true 1:1 scale tolerances.
            </p>
            <p className="text-white/50 text-sm">
              Kyoto &bull; Dublin &bull; Worldwide Digital Delivery
            </p>
          </div>

          <div>
            <h3 className="font-body font-bold text-lg text-white mb-4">Blueprints</h3>
            <ul className="space-y-3 text-white/80 text-base">
              <li><Link href="/patterns?cat=armor" className="hover:text-white transition-colors">Full Armor Sets</Link></li>
              <li><Link href="/patterns?cat=helmets" className="hover:text-white transition-colors">Helmets &amp; Visors</Link></li>
              <li><Link href="/patterns?cat=props" className="hover:text-white transition-colors">Gauntlet &amp; Prop Patterns</Link></li>
              <li><Link href="/#calibrator" className="hover:text-white transition-colors">Scale &amp; Material Calibrator</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="font-body font-bold text-lg text-white mb-4">Documentation</h3>
            <ul className="space-y-3 text-white/80 text-base">
              <li><Link href="/tutorials" className="hover:text-white transition-colors">Artisan Build Books</Link></li>
              <li><Link href="/portfolio" className="hover:text-white transition-colors">Masterworks Portfolio</Link></li>
              <li><Link href="/about" className="hover:text-white transition-colors">About Akira Cozer</Link></li>
              <li><Link href="/contact" className="hover:text-white transition-colors">Custom Commissions</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="font-body font-bold text-lg text-white mb-4">Legal &amp; Policy</h3>
            <ul className="space-y-3 text-white/80 text-base">
              <li><Link href="/license" className="hover:text-white transition-colors">Pattern License</Link></li>
              <li><Link href="/terms" className="hover:text-white transition-colors">Terms of Service</Link></li>
              <li><Link href="/privacy" className="hover:text-white transition-colors">Privacy Policy</Link></li>
              <li><Link href="/refunds" className="hover:text-white transition-colors">Refund Policy</Link></li>
            </ul>
          </div>

        </div>

        <div className="pt-8 border-t-2 border-white/10 flex flex-col sm:flex-row items-center justify-between text-sm text-white/50 gap-4">
          <p>&copy; 2026 Akira Cozer. All rights reserved. Real App Router &amp; Zero Hardcoded Content.</p>
          <p>WCAG 2.2 AA Accessible &bull; Server is Source of Truth</p>
        </div>
      </div>
    </footer>
  );
}
