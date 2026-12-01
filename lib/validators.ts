import { z } from 'zod';

export const heroSlideSchema = z.object({
  id: z.string().optional(),
  sortOrder: z.number().int().min(0).default(0),
  status: z.enum(['DRAFT', 'PUBLISHED']).default('PUBLISHED'),
  mode: z.enum(['cutout', 'canvas', 'fullImage']).default('cutout'),
  subjectImageUrl: z.string().optional().nullable(),
  photoSrc: z.string().optional().nullable(),
  photoSrcSet: z.string().optional().nullable(),
  fadeStart: z.number().min(0).max(100).optional().nullable(),
  fadeEnd: z.number().min(0).max(100).optional().nullable(),
  gradStop: z.number().min(0).max(100).optional().nullable().default(100),
  bgAngle: z.number().optional().nullable().default(135),
  fullImageUrl: z.string().optional().nullable(),
  bgImageUrl: z.string().optional().nullable(),
  alt: z.string().min(2, 'Alt text is required and must be at least 2 characters'),
  bgFrom: z.string().min(4, 'Valid bgFrom color is required'),
  bgTo: z.string().min(4, 'Valid bgTo color is required'),
  accent: z.string().min(4, 'Valid accent color is required'),
  lineColor: z.string().min(4, 'Valid lineColor color is required').default('rgba(255, 255, 255, 0.45)'),
  glowColor: z.string().min(4, 'Valid glowColor is required'),
  glowX: z.number().min(0).max(100).default(68),
  glowY: z.number().min(0).max(100).default(45),
  glowStrength: z.number().min(0).max(100).default(60),
  headlineOverride: z.string().optional().nullable(),
  taglineOverride: z.string().optional().nullable(),
  primaryCta: z.string().optional().nullable(),
  secondaryCta: z.string().optional().nullable(),
  startsAt: z.string().optional().nullable(),
  endsAt: z.string().optional().nullable(),
}).superRefine((data, ctx) => {
  if (data.mode === 'canvas' && data.status === 'PUBLISHED') {
    if (!data.photoSrc) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Add photo and cutout to publish',
        path: ['photoSrc'],
      });
    }
    if (!data.subjectImageUrl) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Add photo and cutout to publish',
        path: ['subjectImageUrl'],
      });
    }
  }
  if (data.mode === 'canvas') {
    if (data.fadeStart === undefined || data.fadeStart === null) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'fadeStart is required for canvas mode',
        path: ['fadeStart'],
      });
    }
    if (data.fadeEnd === undefined || data.fadeEnd === null) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'fadeEnd is required for canvas mode',
        path: ['fadeEnd'],
      });
    }
  }
});

export const featuredTileSchema = z.object({
  id: z.string().optional(),
  label: z.string().min(2, 'Tile label must be at least 2 characters'),
  href: z.string().min(1, 'Target link href is required'),
  sortOrder: z.number().int().min(0).default(0),
  displayMode: z.enum(['cutout', 'cover']).default('cover'),
  useLatestFromCategory: z.boolean().default(false),
  imageUrl: z.string().optional().nullable(),
  visible: z.boolean().default(true),
});

export const navItemSchema = z.object({
  id: z.string().optional(),
  label: z.string().min(1, 'Nav label is required'),
  href: z.string().min(1, 'Nav target URL is required'),
  parentId: z.string().optional().nullable(),
  location: z.enum(['header', 'footer']).default('header'),
  sortOrder: z.number().int().min(0).default(0),
  visible: z.boolean().default(true),
});

export const platformLinkSchema = z.object({
  id: z.string().optional(),
  label: z.string().min(1, 'Platform name is required'),
  url: z
    .string()
    .url('Must be a valid URL')
    .refine((val) => val.startsWith('https://'), {
      message: 'Platform URL must use secure https:// protocol',
    }),
  iconKey: z.string().default('globe'),
  sortOrder: z.number().int().min(0).default(0),
  visible: z.boolean().default(true),
});

export const siteSettingsSchema = z.object({
  heroIntervalMs: z.number().int().min(1000).max(60000).default(10000),
  shopEnabled: z.boolean().default(false),
  shopComingSoonText: z.string().min(5, 'Coming soon message is required'),
  commissionsEnabled: z.boolean().default(true),
  ownerName: z.string().min(1, 'Owner name is required').default('Akira Cozer'),
  creatorName: z.string().min(1, 'Creator name is required').default('lowres.0p'),
  creatorUrl: z
    .string()
    .url('Must be a valid URL')
    .refine((url) => url.startsWith('https://'), { message: 'Creator URL must use https:// protocol' })
    .default('https://www.instagram.com/lowres.0p/'),
  contactEmail: z.string().email('Must be a valid email address').default('akiracozer.connect@gmail.com'),
  featuredIntro: z
    .string()
    .default('Made something using one of my patterns? Email me your photos to be featured here!'),
});

export const featuredBuildSchema = z.object({
  id: z.string().optional(),
  image: z.string().min(1, 'Image is required'),
  alt: z.string().min(1, 'Alt text is required'),
  builderName: z.string().min(1, 'Builder name is required'),
  caption: z.string().min(1, 'Caption is required'),
  url: z
    .string()
    .url('Must be a valid URL')
    .refine((u) => u.startsWith('https://'), { message: 'Link must use secure https:// protocol' })
    .optional()
    .nullable()
    .or(z.literal('')),
  permissionConfirmed: z.boolean().default(false),
  sortOrder: z.number().int().default(0),
  status: z.enum(['DRAFT', 'PUBLISHED']).default('DRAFT'),
});

export const pageBlockSchema = z.object({
  id: z.string(),
  type: z.enum(['heading', 'text', 'image', 'quote', 'gallery']),
  level: z.number().int().min(1).max(4).optional(),
  text: z.string().optional(),
  content: z.string().optional(),
  url: z.string().optional(),
  alt: z.string().optional(),
  caption: z.string().optional(),
  author: z.string().optional(),
  images: z
    .array(
      z.object({
        url: z.string(),
        alt: z.string(),
        caption: z.string().optional(),
      })
    )
    .optional(),
});

export const pageSchema = z.object({
  key: z.enum(['about', 'terms', 'privacy', 'refunds', 'license']),
  title: z.string().min(2, 'Page title must be at least 2 characters'),
  blocks: z.array(pageBlockSchema),
  published: z.boolean().default(false),
  seoTitle: z.string().optional().nullable(),
  seoDescription: z.string().optional().nullable(),
});

export const faqItemSchema = z.object({
  id: z.string().optional(),
  question: z.string().min(5, 'Question must be at least 5 characters'),
  answer: z.string().min(5, 'Answer must be at least 5 characters'),
  sortOrder: z.number().int().min(0).default(0),
  visible: z.boolean().default(true),
});

export const contactMessageSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Please enter a valid email address'),
  subject: z.string().min(3, 'Subject must be at least 3 characters'),
  message: z.string().min(10, 'Message must be at least 10 characters'),
  project: z.string().optional().nullable(),
  deadline: z.string().optional().nullable(),
  budget: z.string().optional().nullable(),
  hp_field: z.string().optional().nullable(), // Honeypot field
  captchaToken: z.string().optional().nullable(),
});

export const RESERVED_PORTFOLIO_SLUGS = ['cosplays', 'commissions'] as const;
export const RESERVED_PRODUCT_SLUGS = ['stl-files', 'fabric', 'armour-prop'] as const;

export const portfolioItemSchema = z.object({
  id: z.string().optional(),
  title: z.string().min(2, 'Title must be at least 2 characters'),
  type: z.enum(['COSPLAY', 'COMMISSION']).default('COSPLAY'),
  slug: z
    .string()
    .min(2, 'Slug must be at least 2 characters')
    .regex(/^[a-z0-9-]+$/, 'Slug may only contain lowercase alphanumeric characters and hyphens')
    .refine((s) => !RESERVED_PORTFOLIO_SLUGS.includes(s as any), {
      message: 'This slug is reserved for system portfolio categories ("cosplays", "commissions")',
    })
    .refine((s) => !RESERVED_PRODUCT_SLUGS.includes(s as any), {
      message: 'This slug is reserved for system product categories ("stl-files", "fabric", "armour-prop")',
    }),
  series: z.string().optional().nullable(),
  character: z.string().optional().nullable(),
  year: z.number().int().min(1900).max(2100).optional().nullable(),
  cover: z.string().optional().nullable(),
  summary: z.string().optional().nullable(),
  body: z.string().optional().nullable(),
  tags: z.string().optional().nullable(),
  awards: z.string().optional().nullable(),
  status: z.enum(['DRAFT', 'PUBLISHED']).default('DRAFT'),
  isFeatured: z.boolean().default(false),
  seoTitle: z.string().optional().nullable(),
  seoDescription: z.string().optional().nullable(),
  images: z
    .array(
      z.object({
        media: z.string().min(1, 'Media URL is required'),
        caption: z.string().optional().nullable(),
        sortOrder: z.number().int().default(0),
      })
    )
    .optional(),
});

export const productSchema = z.object({
  id: z.string().optional(),
  title: z.string().min(2, 'Title is required'),
  slug: z
    .string()
    .min(2, 'Slug must be at least 2 characters')
    .regex(/^[a-z0-9-]+$/, 'Slug may only contain lowercase alphanumeric characters and hyphens')
    .refine((s) => !RESERVED_PRODUCT_SLUGS.includes(s as any), {
      message: 'This slug is reserved for system product categories ("stl-files", "fabric", "armour-prop")',
    }),
});

export const buildBookSchema = z.object({
  id: z.string().optional(),
  title: z.string().min(2, 'Title must be at least 2 characters'),
  slug: z
    .string()
    .min(2, 'Slug must be at least 2 characters')
    .regex(/^[a-z0-9-]+$/, 'Slug may only contain lowercase alphanumeric characters and hyphens'),
  summary: z.string().min(5, 'Summary must be at least 5 characters'),
  difficulty: z.string().default('Intermediate'),
  estimatedHours: z.number().int().min(1, 'Estimated hours must be at least 1').default(12),
  cover: z.string().optional().nullable(),
  materials: z.string().optional().nullable(),
  steps: z.string().optional().nullable(),
  status: z.enum(['DRAFT', 'PUBLISHED']).default('DRAFT'),
  isFeatured: z.boolean().default(false),
  relatedProductId: z.string().optional().nullable(),
  seoTitle: z.string().optional().nullable(),
  seoDescription: z.string().optional().nullable(),
});
