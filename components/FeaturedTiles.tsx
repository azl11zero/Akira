import React from 'react';
import Link from 'next/link';
import { FeaturedTile } from '@/types';
import { INITIAL_FEATURED_TILES } from '@/lib/data';

interface FeaturedTilesProps {
  tiles?: FeaturedTile[];
}

export default function FeaturedTiles({
  tiles = INITIAL_FEATURED_TILES,
}: FeaturedTilesProps) {
  return (
    <section className="py-16 lg:py-24 bg-paper overflow-hidden" id="featured" aria-labelledby="featured-posts-heading">
      <div className="max-w-[1400px] mx-auto px-6 lg:px-12">
        
        <div className="flex items-end justify-between mb-10">
          <h2 id="featured-posts-heading" className="font-display font-extrabold text-3xl sm:text-4xl text-ink uppercase tracking-tight transition-colors duration-500">
            Featured Posts
          </h2>
          <Link
            href="/patterns"
            className="font-body font-bold text-sm tracking-wider uppercase text-ink hover:text-brand-red transition-colors inline-flex items-center gap-1"
          >
            View All <span aria-hidden="true">&rarr;</span>
          </Link>
        </div>

        {/* 4 Parallelogram Tiles (-20deg skew) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {tiles.map((tile) => (
            <Link
              key={tile.id}
              href={tile.href}
              className="featured-tile group"
              aria-label={tile.label}
            >
              <div className="featured-tile-inner">
                <span className="featured-tile-btn" aria-hidden="true">
                  &rarr;
                </span>
                <span className="font-body text-lg font-black uppercase tracking-wider text-white mt-auto">
                  {tile.label}
                </span>
              </div>
            </Link>
          ))}
        </div>

      </div>
    </section>
  );
}
