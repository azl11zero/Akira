import React from 'react';

export default function AboutPage() {
  return (
    <main className="py-16 lg:py-24 bg-paper min-h-[60vh]">
      <div className="max-w-[1000px] mx-auto px-6 lg:px-12">
        <h1 className="font-display font-extrabold text-4xl lg:text-5xl text-ink tracking-tight mb-8">
          About Akira Cozer
        </h1>
        <div className="prose prose-lg text-ink-secondary space-y-6">
          <p>
            Akira Cozer is a creator-led cosplay armory and digital fabrication atelier specializing in high-density EVA foam templating, precision 3D modeling, and wearable engineering.
          </p>
          <p>
            Every pattern published through the atelier is calibrated against physical test builds to ensure true 1:1 scale fidelity, optimized cut nesting, and ergonomic articulation on stage.
          </p>
          <p>
            Operating between Dublin and Kyoto, the studio ships digital blueprints worldwide and accepts select private mastercraft armor commissions each season.
          </p>
        </div>
      </div>
    </main>
  );
}
