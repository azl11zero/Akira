export type HeroSlide = {
  id: string;
  bgFrom: string;
  bgTo: string;
  bgAngle: number;
  glowColor: string;
  glowX: number;
  glowY: number;
  glowStrength: number;
  bgImageSrc?: string | null;
  mode: 'cutout' | 'fullImage' | 'plain' | 'canvas';
  photoSrc?: string | null;
  photoSrcSet?: string | null;
  fadeStart?: number | null;
  fadeEnd?: number | null;
  gradStop?: number | null;
  imageSrc?: string;
  imageSrcSet?: string;
  avifSrcSet?: string;
  alt: string;
  rise: number;
  scale: number;
  offsetX: number;
  offsetY: number;
  visibleLeftPct?: number;
  accent: string;
  lineColor: string;
};

export type FeaturedTile = {
  id: string;
  label: string;
  href: string;
  imageSrc?: string | null;   // ONLY set when the admin uploaded an image for this tile
  imageSrcSet?: string;
  alt?: string;
  mode?: 'cutout' | 'cover';
};

export type NavNode = {
  id: string;
  label: string;
  href: string;
  soon?: boolean;
  children?: NavNode[];
};
