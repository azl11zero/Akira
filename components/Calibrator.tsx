'use client';

import React, { useState } from 'react';
import { CalcMaterial, CalcScale } from '@/types';
import { useCart } from './CartContext';

interface CalibratorProps {
  materials?: CalcMaterial[];
  scales?: CalcScale[];
  baseHeightCm?: number;
  sheetWeightKg?: number;
  baseDensityRef?: number;
  hoursPerSheet?: number;
  shopEnabled?: boolean;
}

export default function Calibrator({
  materials = [],
  scales = [],
  baseHeightCm = 175,
  sheetWeightKg = 0.38,
  baseDensityRef = 75,
  hoursPerSheet = 7.5,
  shopEnabled = false,
}: CalibratorProps) {
  const { addItem } = useCart();

  const [blueprint, setBlueprint] = useState('kabuto');
  const [height, setHeight] = useState(180);
  const [materialId, setMaterialId] = useState(materials[0]?.id || '');
  const [scaleId, setScaleId] = useState(scales[0]?.id || '');

  // Hide the tool completely when no materials exist
  if (!materials || materials.length === 0) {
    return null;
  }

  // Base sheets by blueprint
  const baseSheets = blueprint === 'kabuto' ? 2.4 : blueprint === 'gauntlets' ? 1.2 : 3.0;

  // Selected material & scale
  const selectedMat = materials.find(m => m.id === materialId) || materials[0];
  const selectedScale = scales.find(s => s.id === scaleId) || scales[0];

  // Exact physics formulas matching database constants
  const scaleRatio = (height / baseHeightCm) * (selectedScale ? selectedScale.ratio : 1.0);
  const estimatedSheets = Math.max(0.5, baseSheets * Math.pow(scaleRatio, 2) * (selectedMat?.densityFactor || 1.0));
  const estimatedWeightKg = estimatedSheets * sheetWeightKg * ((selectedMat?.densityKg || baseDensityRef) / baseDensityRef);
  const estimatedHours = Math.round(estimatedSheets * hoursPerSheet * (selectedMat?.timeFactor || 1.0));

  const handleAddToCart = () => {
    addItem({
      id: `calib-${Date.now()}`,
      title: `Calibrated Blueprint (${height}cm - ${selectedMat?.name || 'EVA'})`,
      priceInCents: 3400,
      format: 'Vector PDF + STL',
      type: 'digital',
    });
  };

  return (
    <section className="py-16 lg:py-24 bg-paper-soft border-y-2 border-border-subtle" id="calibrator">
      <div className="max-w-[1400px] mx-auto px-6 lg:px-12">
        
        <div className="max-w-2xl mb-12">
          <h2 className="font-display text-3xl sm:text-4xl text-ink tracking-tight mb-4">
            Scale &amp; Material Calibrator
          </h2>
          <p className="text-ink-secondary text-base lg:text-lg">
            Calculate rough estimate EVA foam sheet counts, finished armor weights, and bench hours tailored to your body dimensions before cutting.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
          
          {/* Controls */}
          <div className="bg-paper p-8 border-2 border-border-subtle">
            <h3 className="font-display text-xl mb-6">Parameters</h3>

            <div className="mb-6">
              <label htmlFor="calib-blueprint" className="block text-base font-semibold mb-2">Armor Blueprint Set</label>
              <select
                id="calib-blueprint"
                value={blueprint}
                onChange={(e) => setBlueprint(e.target.value)}
                className="w-full h-12 px-4 bg-paper border-2 border-border-strong text-base outline-none focus:border-brand-red"
              >
                <option value="kabuto">Ronin Cyber-Kabuto Helmet (Base 1.75m)</option>
                <option value="gauntlets">Aegis Articulated Gauntlets (Base Hand 85mm)</option>
                <option value="cuirass">Full Body Cuirass (Base 1.80m)</option>
              </select>
            </div>

            <div className="mb-6">
              <label htmlFor="calib-height" className="block text-base font-semibold mb-2">
                Target Wearer Height: <span className="font-bold text-ink">{height} cm</span>
              </label>
              <input
                id="calib-height"
                type="range"
                min="150"
                max="210"
                value={height}
                onChange={(e) => setHeight(parseInt(e.target.value, 10))}
                className="w-full accent-brand-red cursor-pointer"
              />
            </div>

            <div className="mb-6">
              <label htmlFor="calib-material" className="block text-base font-semibold mb-2">Fabrication Material</label>
              <select
                id="calib-material"
                value={materialId}
                onChange={(e) => setMaterialId(e.target.value)}
                className="w-full h-12 px-4 bg-paper border-2 border-border-strong text-base outline-none focus:border-brand-red"
              >
                {materials.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name} ({m.densityKg} kg/m&sup3;)
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="calib-scale" className="block text-base font-semibold mb-2">Scale Preset</label>
              <select
                id="calib-scale"
                value={scaleId}
                onChange={(e) => setScaleId(e.target.value)}
                className="w-full h-12 px-4 bg-paper border-2 border-border-strong text-base outline-none focus:border-brand-red"
              >
                {scales.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.label} ({s.ratio}x)
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Results Readout */}
          <div className="bg-paper p-8 border-2 border-border-subtle">
            <h3 className="font-display text-xl mb-6">Rough Estimate</h3>

            <div className="bg-paper-card p-6 mb-6">
              <div className="font-display text-4xl text-ink leading-tight">
                {estimatedSheets.toFixed(1)} Sheets
              </div>
              <p className="text-sm font-medium text-ink-secondary mt-1">
                Rough Estimate: Standard Sheets (100cm &times; 100cm)
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4 mb-6">
              <div className="bg-paper-card p-6">
                <div className="font-display text-2xl text-ink">
                  {estimatedWeightKg.toFixed(2)} kg
                </div>
                <p className="text-sm font-medium text-ink-secondary mt-1">
                  Rough Estimated Weight
                </p>
              </div>
              <div className="bg-paper-card p-6">
                <div className="font-display text-2xl text-ink">
                  {estimatedHours} Hours
                </div>
                <p className="text-sm font-medium text-ink-secondary mt-1">
                  Rough Estimated Time
                </p>
              </div>
            </div>

            <p className="text-sm text-ink-secondary mb-6 leading-relaxed">
              <em>Rough estimate only: Formula: Estimated Sheets = Base Sheets &times; (Wearer Height / {baseHeightCm}cm &times; Scale Ratio)&sup2; &times; Material Density Factor. Finished Weight = Sheets &times; {sheetWeightKg}kg &times; (Material Density / {baseDensityRef}). Hours = Sheets &times; {hoursPerSheet}h &times; Time Multiplier. Actual yields depend on cutting layout.</em>
            </p>

            {shopEnabled ? (
              <button
                type="button"
                onClick={handleAddToCart}
                className="w-full h-[52px] bg-ink text-white font-body font-bold text-sm tracking-wider uppercase hover:bg-brand-red transition-colors flex items-center justify-center"
              >
                Add Calibrated Blueprint to Cart
              </button>
            ) : (
              <div className="w-full py-4 bg-paper-card border-2 border-border-subtle text-center text-xs font-bold uppercase tracking-wider text-ink-secondary">
                Atelier Shop Paused &bull; Blueprints Coming Soon
              </div>
            )}
          </div>

        </div>

      </div>
    </section>
  );
}
