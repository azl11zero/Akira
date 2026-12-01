'use client';

import React, { useState } from 'react';
import { saveSiteSettingsAction } from '@/app/actions/admin';
import { SiteSettingsData } from '@/lib/settings';

export default function AdminSettingsForm({ initialSettings }: { initialSettings: SiteSettingsData }) {
  const [shopEnabled, setShopEnabled] = useState(initialSettings.shopEnabled);
  const [shopComingSoonText, setShopComingSoonText] = useState(initialSettings.shopComingSoonText);
  const [heroIntervalMs, setHeroIntervalMs] = useState(initialSettings.heroIntervalMs);
  const [ownerName, setOwnerName] = useState(initialSettings.ownerName || 'Akira Cozer');
  const [creatorName, setCreatorName] = useState(initialSettings.creatorName || 'lowres.0p');
  const [creatorUrl, setCreatorUrl] = useState(initialSettings.creatorUrl || 'https://www.instagram.com/lowres.0p/');
  const [contactEmail, setContactEmail] = useState(initialSettings.contactEmail || 'akiracozer.connect@gmail.com');
  const [featuredIntro, setFeaturedIntro] = useState(
    initialSettings.featuredIntro ||
      'Made something using one of my patterns? Email me your photos to be featured here!'
  );
  const [status, setStatus] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setStatus(null);

    try {
      await saveSiteSettingsAction({
        shopEnabled,
        shopComingSoonText,
        heroIntervalMs: Number(heroIntervalMs),
        commissionsEnabled: initialSettings.commissionsEnabled,
        ownerName,
        creatorName,
        creatorUrl,
        contactEmail,
        featuredIntro,
      });
      setStatus('Settings saved and cache revalidated successfully.');
    } catch (err: any) {
      setStatus(`Error: ${err?.message || 'Failed to save settings'}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="max-w-2xl bg-[#1f1f1f] p-8 border-2 border-white/10 space-y-6">
      {status && (
        <div
          className={`p-4 border-2 text-sm font-semibold ${
            status.startsWith('Error')
              ? 'bg-red-950/60 border-red-500 text-red-200'
              : 'bg-green-950/60 border-green-500 text-green-200'
          }`}
        >
          {status}
        </div>
      )}

      {/* Shop Pause Switch */}
      <div className="p-6 bg-black/40 border-2 border-white/10 space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-display text-lg text-white">Atelier Shop Status</h3>
            <p className="text-xs text-white/60">
              When paused, product checkouts and pattern downloads return 403, and public store pages show coming soon.
            </p>
          </div>
          <label className="relative inline-flex items-center cursor-pointer">
            <input
              type="checkbox"
              id="setting-shop-enabled"
              checked={shopEnabled}
              onChange={(e) => setShopEnabled(e.target.checked)}
              className="sr-only peer"
            />
            <div className="w-14 h-7 bg-white/20 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-[4px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-6 after:w-6 after:transition-all peer-checked:bg-brand-red" />
          </label>
        </div>
        <div className="text-xs font-bold uppercase tracking-wider">
          {shopEnabled ? (
            <span className="text-green-400">● Shop Active (Storefront Open)</span>
          ) : (
            <span className="text-amber-400">⏸ Shop Paused (Coming Soon Mode)</span>
          )}
        </div>
      </div>

      {/* Shop Coming Soon Text */}
      <div>
        <label htmlFor="setting-coming-soon-text" className="block text-sm font-bold uppercase tracking-wider text-white mb-2">
          Shop Coming Soon Message
        </label>
        <textarea
          id="setting-coming-soon-text"
          rows={3}
          value={shopComingSoonText}
          onChange={(e) => setShopComingSoonText(e.target.value)}
          className="w-full p-4 bg-black/40 border-2 border-white/20 text-white text-sm outline-none focus:border-brand-red"
          placeholder="Our handcrafted blueprint patterns and prop kits are coming soon. Stay tuned!"
        />
        <p className="text-xs text-white/50 mt-1">
          Displayed across /patterns and /patterns/[slug] while the shop is paused.
        </p>
      </div>

      {/* Hero Slideshow Autoplay Interval */}
      <div>
        <label htmlFor="setting-hero-interval" className="block text-sm font-bold uppercase tracking-wider text-white mb-2">
          Hero Slideshow Interval (Milliseconds)
        </label>
        <input
          id="setting-hero-interval"
          type="number"
          min={1000}
          max={60000}
          step={500}
          value={heroIntervalMs}
          onChange={(e) => setHeroIntervalMs(Number(e.target.value))}
          className="w-full h-12 px-4 bg-black/40 border-2 border-white/20 text-white text-base outline-none focus:border-brand-red"
        />
        <p className="text-xs text-white/50 mt-1">
          Default is 10,000 ms (10 seconds) per specification Section 4.
        </p>
      </div>

      {/* Site Credits & Attribution */}
      <div className="p-6 bg-black/40 border-2 border-white/10 space-y-4">
        <h3 className="font-display text-lg text-white">Credits &amp; Ownership</h3>

        <div>
          <label htmlFor="setting-owner-name" className="block text-xs font-bold uppercase tracking-wider text-white/80 mb-1">
            Site Owner Name
          </label>
          <input
            id="setting-owner-name"
            type="text"
            required
            value={ownerName}
            onChange={(e) => setOwnerName(e.target.value)}
            className="w-full h-11 px-4 bg-black/50 border border-white/20 text-white text-sm outline-none focus:border-brand-red"
          />
        </div>

        <div>
          <label htmlFor="setting-creator-name" className="block text-xs font-bold uppercase tracking-wider text-white/80 mb-1">
            Site Creator / Developer Name
          </label>
          <input
            id="setting-creator-name"
            type="text"
            required
            value={creatorName}
            onChange={(e) => setCreatorName(e.target.value)}
            className="w-full h-11 px-4 bg-black/50 border border-white/20 text-white text-sm outline-none focus:border-brand-red"
          />
        </div>

        <div>
          <label htmlFor="setting-creator-url" className="block text-xs font-bold uppercase tracking-wider text-white/80 mb-1">
            Creator Profile URL (HTTPS only)
          </label>
          <input
            id="setting-creator-url"
            type="url"
            required
            pattern="https://.*"
            value={creatorUrl}
            onChange={(e) => setCreatorUrl(e.target.value)}
            className="w-full h-11 px-4 bg-black/50 border border-white/20 text-white text-sm outline-none focus:border-brand-red"
            placeholder="https://www.instagram.com/lowres.0p/"
          />
        </div>
      </div>

      {/* Official Email & Featured Settings */}
      <div className="p-6 bg-black/40 border-2 border-white/10 space-y-4">
        <h3 className="font-display text-lg text-white">Contact &amp; Featured Settings</h3>

        <div>
          <label htmlFor="setting-contact-email" className="block text-xs font-bold uppercase tracking-wider text-white/80 mb-1">
            Official Contact Email
          </label>
          <input
            id="setting-contact-email"
            type="email"
            required
            value={contactEmail}
            onChange={(e) => setContactEmail(e.target.value)}
            className="w-full h-11 px-4 bg-black/50 border border-white/20 text-white text-sm outline-none focus:border-brand-red"
            placeholder="akiracozer.connect@gmail.com"
          />
          <p className="text-xs text-white/50 mt-1">
            Used across /contact, /featured, the footer, and schema.org metadata.
          </p>
        </div>

        <div>
          <label htmlFor="setting-featured-intro" className="block text-xs font-bold uppercase tracking-wider text-white/80 mb-1">
            Featured Page Intro Text
          </label>
          <textarea
            id="setting-featured-intro"
            rows={3}
            required
            value={featuredIntro}
            onChange={(e) => setFeaturedIntro(e.target.value)}
            className="w-full p-4 bg-black/50 border border-white/20 text-white text-sm outline-none focus:border-brand-red"
            placeholder="Made something using one of my patterns? Email me your photos to be featured here!"
          />
        </div>
      </div>

      <button
        type="submit"
        disabled={loading}
        className="px-8 py-3.5 bg-brand-red text-white font-body font-bold text-xs uppercase tracking-wider hover:bg-white hover:text-ink transition-colors disabled:opacity-50"
      >
        {loading ? 'Saving Settings...' : 'Save Site Settings'}
      </button>
    </form>
  );
}
