import React from 'react';

export default function LicensePage() {
  return (
    <main className="py-16 lg:py-24 bg-paper min-h-[60vh]">
      <div className="max-w-[900px] mx-auto px-6 lg:px-12">
        <h1 className="font-display font-extrabold text-4xl lg:text-5xl text-ink tracking-tight mb-8">
          Digital Blueprint Personal License
        </h1>
        <div className="space-y-6 text-ink-secondary text-base leading-relaxed">
          <p>
            All pattern files (PDF, STL, DXF, SVG) sold on akiracozer.com are licensed for individual personal maker use only.
          </p>
          <p>
            You may fabricate finished armor suits, props, and costumes for yourself or as convention competition pieces.
          </p>
          <p>
            Redistribution, public sharing, mass resale of raw files, or unlicensed mass-production of physical kits is strictly prohibited.
          </p>
        </div>
      </div>
    </main>
  );
}
