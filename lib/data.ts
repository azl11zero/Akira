import { HeroSlide, FeaturedTile, CalcMaterial, CalcScale } from '@/types';

// Default material coefficients for the Calibrator (backed by CalcMaterial schema)
export const DEFAULT_CALC_MATERIALS: CalcMaterial[] = [
  { id: 'eva75', name: 'High-Density EVA Foam (75 kg/m³)', densityFactor: 1.0, densityKg: 75, timeFactor: 1.0, active: true },
  { id: 'eva45', name: 'Low-Density EVA Foam (45 kg/m³)', densityFactor: 0.85, densityKg: 45, timeFactor: 0.8, active: true },
  { id: 'worbla', name: 'Worbla Black Thermoplastic', densityFactor: 1.4, densityKg: 120, timeFactor: 1.5, active: true },
  { id: 'pla', name: 'PLA+ 3D Printing Filament', densityFactor: 1.55, densityKg: 125, timeFactor: 2.0, active: true },
];

export const DEFAULT_CALC_SCALES: CalcScale[] = [
  { id: '100', label: '100% (1:1 True Scale Default)', ratio: 1.0, active: true },
  { id: '92', label: '92% (Petit / Slim Proportion)', ratio: 0.92, active: true },
  { id: '108', label: '108% (Oversized Heroic Proportion)', ratio: 1.08, active: true },
];

// Initial empty state: Zero slides and zero preset pictures shipped
export const INITIAL_FEATURED_TILES: FeaturedTile[] = [
  { id: 'tile-1', label: 'NEW COSPLAY', href: '/portfolio', sortOrder: 1, displayMode: 'cover', useLatestFromCategory: false, visible: true },
  { id: 'tile-2', label: 'BROWSE PATTERNS', href: '/patterns', sortOrder: 2, displayMode: 'cover', useLatestFromCategory: false, visible: true },
  { id: 'tile-3', label: 'TUTORIALS', href: '/tutorials', sortOrder: 3, displayMode: 'cover', useLatestFromCategory: false, visible: true },
  { id: 'tile-4', label: 'FEATURED', href: '/#featured', sortOrder: 4, displayMode: 'cover', useLatestFromCategory: false, visible: true },
];
