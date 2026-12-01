import { prisma } from './prisma';

export interface SiteSettingsData {
  shopEnabled: boolean;
  shopComingSoonText: string;
  heroIntervalMs: number;
  commissionsEnabled: boolean;
  ownerName: string;
  creatorName: string;
  creatorUrl: string;
  heroTagline: string[];
  heroTitle: string;
  contactEmail: string;
  featuredIntro: string;
}

export async function getSiteSettings(): Promise<SiteSettingsData> {
  try {
    const settings = await prisma.siteSetting.findMany();
    const map = new Map(settings.map((s) => [s.key, s.value]));

    let heroTagline = ['Cosplay', 'Designing', 'Propmaking'];
    const rawTagline = map.get('heroTagline');
    if (rawTagline) {
      try {
        const parsed = JSON.parse(rawTagline);
        if (Array.isArray(parsed) && parsed.length > 0) heroTagline = parsed;
      } catch {
        heroTagline = rawTagline.split(',').map((t) => t.trim()).filter(Boolean);
      }
    }

    return {
      shopEnabled: map.get('shopEnabled') === 'true', // Default false
      shopComingSoonText:
        map.get('shopComingSoonText') ||
        map.get('comingSoon') ||
        'Our handcrafted blueprint patterns and prop kits are coming soon. Stay tuned!',
      heroIntervalMs: parseInt(map.get('heroIntervalMs') || map.get('heroInterval') || '10000', 10),
      commissionsEnabled: map.get('commissionsEnabled') !== 'false', // Default true
      ownerName: map.get('ownerName') || 'Akira Cozer',
      creatorName: map.get('creatorName') || 'lowres.0p',
      creatorUrl: map.get('creatorUrl') || 'https://www.instagram.com/lowres.0p/',
      heroTagline,
      heroTitle: map.get('heroTitle') || map.get('hero_title') || 'Akira Cozer',
      contactEmail: map.get('contactEmail') || 'akiracozer.connect@gmail.com',
      featuredIntro:
        map.get('featuredIntro') ||
        'Made something using one of my patterns? Email me your photos to be featured here!',
    };
  } catch {
    return {
      shopEnabled: false, // Default false
      shopComingSoonText: 'Our handcrafted blueprint patterns and prop kits are coming soon. Stay tuned!',
      heroIntervalMs: 10000,
      commissionsEnabled: true,
      ownerName: 'Akira Cozer',
      creatorName: 'lowres.0p',
      creatorUrl: 'https://www.instagram.com/lowres.0p/',
      heroTagline: ['Cosplay', 'Designing', 'Propmaking'],
      heroTitle: 'Akira Cozer',
      contactEmail: 'akiracozer.connect@gmail.com',
      featuredIntro:
        'Made something using one of my patterns? Email me your photos to be featured here!',
    };
  }
}
