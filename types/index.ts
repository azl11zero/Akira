export type HeroSlide = {
  id: string;
  sortOrder: number;
  status: string;
  mode: 'cutout' | 'canvas' | 'fullImage';
  subjectImageUrl?: string | null;
  photoSrc?: string | null;
  photoSrcSet?: string | null;
  fadeStart?: number | null;
  fadeEnd?: number | null;
  gradStop?: number | null;
  fullImageUrl?: string | null;
  alt: string;
  bgFrom: string;
  bgTo: string;
  bgAngle?: number;
  accent: string;
  lineColor: string;
  glowColor: string;
  glowX: number;
  glowY: number;
  glowStrength: number;
  headlineOverride?: string | null;
  taglineOverride?: string | null;
  primaryCta?: string | null;
  secondaryCta?: string | null;
  startsAt?: Date | string | null;
  endsAt?: Date | string | null;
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

export type BuildBookStep = {
  id: string;
  title: string;
  content: string;
  imageUrl?: string | null;
};

export type BuildBookMaterial = {
  name: string;
  quantity: string;
  note?: string;
};

export type BuildBook = {
  id: string;
  slug: string;
  title: string;
  summary: string;
  difficulty: string;
  estimatedHours: number;
  cover?: string | null;
  coverImage?: string | null;
  materials?: string | null; // JSON string of BuildBookMaterial[]
  steps?: string | null; // JSON string of BuildBookStep[]
  status: 'DRAFT' | 'PUBLISHED';
  published: boolean;
  isFeatured: boolean;
  relatedProductId?: string | null;
  linkedProductSlug?: string | null;
  seoTitle?: string | null;
  seoDescription?: string | null;
  createdAt?: string | Date;
  updatedAt?: string | Date;
};

export type PortfolioImage = {
  id: string;
  portfolioItemId: string;
  media: string;
  caption?: string | null;
  sortOrder: number;
};

export type PortfolioItem = {
  id: string;
  slug: string;
  title: string;
  type?: 'COSPLAY' | 'COMMISSION';
  series?: string | null;
  character?: string | null;
  year?: number | null;
  cover?: string | null;
  coverImage?: string | null;
  summary?: string | null;
  body?: string | null;
  tags?: string | null;
  awards?: string | null;
  award?: string | null;
  hoursSpent?: number | null;
  status: 'DRAFT' | 'PUBLISHED';
  published: boolean;
  isFeatured: boolean;
  seoTitle?: string | null;
  seoDescription?: string | null;
  images?: PortfolioImage[];
  createdAt?: string | Date;
  updatedAt?: string | Date;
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
  seoTitle?: string | null;
  seoDescription?: string | null;
  createdAt?: string | Date;
  updatedAt?: string | Date;
  versions?: PageVersion[];
};

export type PageVersion = {
  id: string;
  pageKey: string;
  title?: string | null;
  body?: string | null;
  seoTitle?: string | null;
  seoDescription?: string | null;
  createdAt: string | Date;
};

export type ContentBlockType = 'heading' | 'text' | 'image' | 'quote' | 'gallery';

export interface HeadingBlock {
  id: string;
  type: 'heading';
  level: 1 | 2 | 3 | 4;
  text: string;
}

export interface TextBlock {
  id: string;
  type: 'text';
  content: string;
}

export interface ImageBlock {
  id: string;
  type: 'image';
  url: string;
  alt: string;
  caption?: string;
}

export interface QuoteBlock {
  id: string;
  type: 'quote';
  text: string;
  author?: string;
}

export interface GalleryBlock {
  id: string;
  type: 'gallery';
  images: Array<{
    url: string;
    alt: string;
    caption?: string;
  }>;
}

export type PageBlock = HeadingBlock | TextBlock | ImageBlock | QuoteBlock | GalleryBlock;

export type FaqItem = {
  id: string;
  question: string;
  answer: string;
  sortOrder: number;
  visible: boolean;
  createdAt?: string | Date;
  updatedAt?: string | Date;
};

export type ContactMessage = {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  project?: string | null;
  deadline?: string | null;
  budget?: string | null;
  status: 'new' | 'read' | 'replied' | 'spam';
  ipAddress?: string | null;
  createdAt: string | Date;
  updatedAt?: string | Date;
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

export type NavItem = {
  id: string;
  label: string;
  href: string;
  parentId?: string | null;
  location?: string;
  sortOrder: number;
  visible: boolean;
  children?: NavItem[];
};

export type AuditLog = {
  id: string;
  adminId: string;
  action: string;
  targetType: string;
  targetId?: string | null;
  details?: string | null;
  ipAddress?: string | null;
  createdAt: string | Date;
};
