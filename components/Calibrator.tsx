'use client';

import React, { useState } from 'react';
import { CalcMaterial, CalcScale } from '@/types';
import { DEFAULT_CALC_MATERIALS, DEFAULT_CALC_SCALES } from '@/lib/data';
import { useCart } from './CartContext';

interface CalibratorProps {
  materials?: CalcMaterial[];
  scales?: CalcScale[];
}

export default function Calibrator({
  materials = DEFAULT_CALC_MATERIALS,
  scales = DEFAULT_CALC_SCALES,
}: CalibratorProps) {
  const { addItem } = useCart();

  const [blueprint, setBlueprint] = useState('kabuto');
  const [height, setHeight] = useState(180);
  const [materialId, setMaterialId] = useState(materials[0]?.id || 'eva75');
  const [scaleId, setScaleId] = useState(scales[0]?.id || '100');

  // Base sheets by blueprint
  const baseSheets = blueprint === 'kabuto' ? 2.4 : blueprint === 'gauntlets' ? 1.2 : 3.0;

  // Selected material
  const selectedMat = materials.find(m => m.id === materialId) || materials[0];
  const selectedScale = scales.find(s => s.id === scaleId) || scales[0];

  // Verified physics formulas
  const scaleRatio = (height / 175) * (selectedScale ? selectedScale.ratio : 1.0);
  const estimatedSheets = Math.max(0.5, baseSheets * Math.pow(scaleRatio, 2) * (selectedMat?.densityFactor || 1.0));
  const estimatedWeightKg = estimatedSheets * 0.38 * ((selectedMat?.densityKg || 75) / 75);
  const estimatedHours = Math.round(estimatedSheets * 7.5 * (selectedMat?.timeFactor || 1.0));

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
          <h2 className="font-display font-extrabold text-3xl sm:text-4xl text-ink tracking-tight mb-4">
            Scale &amp; Material Calibrator
          </h2>
          <p className="text-ink-secondary text-base lg:text-lg">
            Calculate estimated EVA foam sheet counts, finished armor weights, and bench hours tailored to your body dimensions before cutting.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
          
          {/* Controls */}
          <div className="bg-paper p-8 border-2 border-border-subtle">
            <h3 className="font-display font-bold text-xl mb-6">Parameters</h3>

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
                    {m.name}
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
                    {s.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Results Readout */}
          <div className="bg-paper p-8 border-2 border-border-subtle">
            <h3 className="font-display font-bold text-xl mb-6">Engineering Estimates</h3>

            <div className="bg-paper-card p-6 mb-6">
              <div className="font-display font-extrabold text-4xl text-ink leading-tight">
                {estimatedSheets.toFixed(1)} Sheets
              </div>
              <p className="text-sm font-medium text-ink-secondary mt-1">
                Estimated Standard Sheets (100cm &times; 100cm)
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4 mb-6">
              <div className="bg-paper-card p-6">
                <div className="font-display font-extrabold text-2xl text-ink">
                  {estimatedWeightKg.toFixed(2)} kg
                </div>
                <p className="text-sm font-medium text-ink-secondary mt-1">
                  Estimated Finished Weight
                </p>
              </div>
              <div className="bg-paper-card p-6">
                <div className="font-display font-extrabold text-2xl text-ink">
                  {estimatedHours} Hours
                </div>
                <p className="text-sm font-medium text-ink-secondary mt-1">
                  Estimated Assembly Time
                </p>
              </div>
            </div>

            <p className="text-sm text-ink-secondary mb-6 leading-relaxed">
              <em>Engineering estimate only: Formula: Estimated Sheets = (Height Ratio)&sup2; &times; Base Area &times; Material Coefficient. Actual foam yield depends on pattern nesting.</em>
            </p>

            <button
              type="button"
              onClick={handleAddToCart}
              className="w-full h-[52px] bg-ink text-white font-body font-bold text-sm tracking-wider uppercase hover:bg-brand-red transition-colors flex items-center justify-center"
            >
              Add Calibrated Blueprint to Cart
            </button>
          </div>

        </div>

      </div>
    </section>
  );
}
