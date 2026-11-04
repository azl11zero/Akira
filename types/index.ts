export type HeroSlide = {
  id: string;
  sortOrder: number;
  status: string;
  mode: 'cutout' | 'fullImage';
  subjectImageUrl?: string | null;
  fullImageUrl?: string | null;
  alt: string;
  bgFrom: string;
  bgTo: string;
  accent: string;
  glowColor?: string | null;
  glowX?: number;
  glowY?: number;
  glowStrength?: number;
  headlineOverride?: string | null;
  taglineOverride?: string | null;
  primaryCta?: string | null;
  secondaryCta?: string | null;
};

export type FeaturedTile = {
  id: string;
  label: string;
  href: string;
  sortOrder: number;
  displayMode: 'cutout' | 'cover';
  useLatestFromCategory: boolean;
  imageUrl?: string | null;
  visible: boolean;
};

export type CalcMaterial = {
  id: string;
  name: string;
  densityFactor: number;
  densityKg: number;
  timeFactor: number;
  active: boolean;
};

export type CalcScale = {
  id: string;
  label: string;
  ratio: number;
  active: boolean;
};

export type Product = {
  id: string;
  slug: string;
  title: string;
  summary: string;
  priceInCents: number;
  type: 'digital' | 'physical';
  scaleRatio: string;
  densityNote?: string | null;
  formats: string;
  primaryImage?: string | null;
  published: boolean;
};

export type BuildBook = {
  id: string;
  slug: string;
  title: string;
  summary: string;
  difficulty: string;
  estimatedHours: number;
  linkedProductSlug?: string | null;
  published: boolean;
};

export type PortfolioItem = {
  id: string;
  slug: string;
  title: string;
  summary: string;
  award?: string | null;
  hoursSpent?: number | null;
  coverImage?: string | null;
  published: boolean;
};

export type CartItem = {
  id: string;
  title: string;
  priceInCents: number;
  format: string;
  type: 'digital' | 'physical';
};

export type PlatformLink = {
  id: string;
  label: string;
  url: string;
  iconKey: string;
  sortOrder: number;
  visible: boolean;
};

export type ContentBlock = {
  key: string;
  title?: string | null;
  body?: string | null;
  published: boolean;
};

export type SiteSetting = {
  key: string;
  value: string;
};

export type Media = {
  id: string;
  filename: string;
  url: string;
  mimeType: string;
  size: number;
  width?: number | null;
  height?: number | null;
  alt?: string | null;
};
