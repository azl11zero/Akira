import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

export async function runSeed() {
  console.log('--- Starting Akira Cozer Idempotent Seeding ---');

  // 1. Initial Admin User (MFA enrollment on first login)
  const adminEmail =
    process.env.ADMIN_INITIAL_EMAIL ||
    process.env.FIRST_ADMIN_EMAIL ||
    'admin@akiracozer.com';
  const adminPassword =
    process.env.ADMIN_INITIAL_PASSWORD ||
    process.env.FIRST_ADMIN_PASSWORD ||
    'ReplaceWithSuperSecureAdminPassword2026!';
  const adminName = 'Akira Cozer Admin';

  const passwordHash = await bcrypt.hash(adminPassword, 12);

  const adminUser = await prisma.user.upsert({
    where: { email: adminEmail },
    update: {
      name: adminName,
      role: 'ADMIN',
      emailVerified: true,
      twoFactorEnabled: true,
    },
    create: {
      email: adminEmail,
      name: adminName,
      role: 'ADMIN',
      emailVerified: true,
      twoFactorEnabled: true,
    },
  });

  const existingAccount = await prisma.account.findFirst({
    where: { userId: adminUser.id, providerId: 'credential' },
  });

  if (existingAccount) {
    await prisma.account.update({
      where: { id: existingAccount.id },
      data: { password: passwordHash },
    });
  } else {
    await prisma.account.create({
      data: {
        userId: adminUser.id,
        accountId: adminUser.id,
        providerId: 'credential',
        password: passwordHash,
      },
    });
  }
  console.log(`[Seed] Admin user seeded: ${adminEmail} (MFA enrollment on first login)`);

  // 2. SiteSetting Rows
  const siteSettings = [
    { key: 'ownerName', value: 'Akira Cozer' },
    { key: 'creatorName', value: 'lowres.0p' },
    { key: 'creatorUrl', value: 'https://www.instagram.com/lowres.0p/' },
    { key: 'heroInterval', value: '10000' },
    { key: 'heroIntervalMs', value: '10000' },
    { key: 'heroTitle', value: 'Akira Cozer' },
    { key: 'hero_title', value: 'Akira Cozer' },
    { key: 'heroTagline', value: JSON.stringify(['Cosplay', 'Designing', 'Propmaking']) },
    { key: 'shopEnabled', value: 'false' },
    { key: 'comingSoon', value: 'Our handcrafted blueprint patterns and prop kits are coming soon. Stay tuned!' },
    { key: 'shopComingSoonText', value: 'Our handcrafted blueprint patterns and prop kits are coming soon. Stay tuned!' },
    { key: 'contactEmail', value: 'akiracozer.connect@gmail.com' },
    { key: 'featuredIntro', value: 'Made something using one of my patterns? Email me your photos to be featured here!' },
    { key: 'calc_base_height', value: '175' },
    { key: 'calc_sheet_weight', value: '0.38' },
    { key: 'calc_density_ref', value: '75' },
    { key: 'calc_hours_per_sheet', value: '7.5' },
    { key: 'site_title', value: 'Akira Cozer: Master Armor Blueprints & Atelier Store' },
  ];

  for (const s of siteSettings) {
    await prisma.siteSetting.upsert({
      where: { key: s.key },
      update: { value: s.value },
      create: { key: s.key, value: s.value },
    });
  }
  console.log('[Seed] Site settings seeded.');

  // 3. Header & Footer NavItems
  // Delete legacy header nav items to ensure exact required hierarchy
  await prisma.navItem.deleteMany({
    where: { location: 'header' },
  });

  // Home (/)
  await prisma.navItem.create({
    data: { label: 'Home', href: '/', location: 'header', sortOrder: 1, visible: true },
  });

  // Shop (/patterns) with Children:
  // "Patterns and Templates" -> /patterns ; "STL Files" -> /patterns/stl-files
  const shop = await prisma.navItem.create({
    data: { label: 'Shop', href: '/patterns', location: 'header', sortOrder: 2, visible: true },
  });
  await prisma.navItem.createMany({
    data: [
      { label: 'Patterns and Templates', href: '/patterns', parentId: shop.id, location: 'header', sortOrder: 1, visible: true },
      { label: 'STL Files', href: '/patterns/stl-files', parentId: shop.id, location: 'header', sortOrder: 2, visible: true },
    ],
  });

  // Categories (/patterns) with Children:
  // "Fabric Patterns" -> /patterns/fabric ; "Armour/Prop Patterns" -> /patterns/armour-prop ; "Tutorials / Book Builds" -> /tutorials
  const categories = await prisma.navItem.create({
    data: { label: 'Categories', href: '/patterns', location: 'header', sortOrder: 3, visible: true },
  });
  await prisma.navItem.createMany({
    data: [
      { label: 'Fabric Patterns', href: '/patterns/fabric', parentId: categories.id, location: 'header', sortOrder: 1, visible: true },
      { label: 'Armour/Prop Patterns', href: '/patterns/armour-prop', parentId: categories.id, location: 'header', sortOrder: 2, visible: true },
      { label: 'Tutorials / Book Builds', href: '/tutorials', parentId: categories.id, location: 'header', sortOrder: 3, visible: true },
    ],
  });

  // Portfolio (/portfolio) with Children:
  // "Cosplays" -> /portfolio/cosplays ; "Commissions" -> /portfolio/commissions
  const portfolio = await prisma.navItem.create({
    data: { label: 'Portfolio', href: '/portfolio', location: 'header', sortOrder: 4, visible: true },
  });
  await prisma.navItem.createMany({
    data: [
      { label: 'Cosplays', href: '/portfolio/cosplays', parentId: portfolio.id, location: 'header', sortOrder: 1, visible: true },
      { label: 'Commissions', href: '/portfolio/commissions', parentId: portfolio.id, location: 'header', sortOrder: 2, visible: true },
    ],
  });

  // Featured (/featured)
  await prisma.navItem.create({
    data: { label: 'Featured', href: '/featured', location: 'header', sortOrder: 5, visible: true },
  });

  // Contact (/contact)
  await prisma.navItem.create({
    data: { label: 'Contact', href: '/contact', location: 'header', sortOrder: 6, visible: true },
  });

  // Footer Nav Items: About (/about) and FAQ (/faq)
  await prisma.navItem.deleteMany({
    where: {
      location: 'footer',
      href: { in: ['/terms', '/privacy', '/license', '/refunds'] },
    },
  });

  const footerItems = [
    { label: 'About', href: '/about', sortOrder: 1 },
    { label: 'FAQ', href: '/faq', sortOrder: 2 },
  ];

  for (const fi of footerItems) {
    const existing = await prisma.navItem.findFirst({
      where: { location: 'footer', href: fi.href },
    });
    if (!existing) {
      await prisma.navItem.create({
        data: { label: fi.label, href: fi.href, location: 'footer', sortOrder: fi.sortOrder, visible: true },
      });
    }
  }
  console.log('[Seed] NavItems seeded (header in exact order with children, about in footer).');

  // 3b. About ContentBlock (three text blocks, PUBLISHED, upsert with empty update)
  const aboutBlocks = [
    {
      id: 'about-p1',
      type: 'text',
      content:
        'Hey there! I am Akira, a self-taught cosplayer based in Bangladesh. I started out in 2018, and what started as a hobby quickly turned into a passion. From sewing costumes and making props to experimenting with electronics and bringing fictional characters to life, I love challenging myself and learning something new everyday.',
    },
    {
      id: 'about-p2',
      type: 'text',
      content:
        "My work is a mix of cosplay, designing, craftsmanship and a little bit of madness. I enjoy sharing my builds, tutorials, patterns and behind-the-scenes experiments with my audience. Whether it's a simple accessory or an unnecessarily ambitious prop, there's always something fun to make!",
    },
    {
      id: 'about-p3',
      type: 'text',
      content:
        "This little corner of the internet is where I share my creations, hoping to inspire you to make something of your own. Have a look around, stay a while and let's make something cool!",
    },
  ];

  await prisma.contentBlock.upsert({
    where: { key: 'about' },
    update: {}, // empty update so existing edits are never overwritten
    create: {
      key: 'about',
      title: 'About',
      published: true,
      body: JSON.stringify(aboutBlocks),
    },
  });
  console.log('[Seed] About ContentBlock seeded (upsert with empty update).');

  // 4. FeaturedTile Rows (New Cosplay, Browse Patterns, Tutorials, Featured with NO images)
  const tiles = [
    { label: 'New Cosplay', href: '/portfolio', sortOrder: 1 },
    { label: 'Browse Patterns', href: '/patterns', sortOrder: 2 },
    { label: 'Tutorials', href: '/tutorials', sortOrder: 3 },
    { label: 'Featured', href: '/featured', sortOrder: 4 },
  ];

  for (const t of tiles) {
    const existing = await prisma.featuredTile.findFirst({
      where: { sortOrder: t.sortOrder },
    });
    if (existing) {
      await prisma.featuredTile.update({
        where: { id: existing.id },
        data: {
          label: t.label,
          href: t.href,
          displayMode: 'cover',
          imageId: null,
          imageUrl: null,
          visible: true,
        },
      });
    } else {
      await prisma.featuredTile.create({
        data: {
          label: t.label,
          href: t.href,
          sortOrder: t.sortOrder,
          displayMode: 'cover',
          imageId: null,
          imageUrl: null,
          visible: true,
        },
      });
    }
  }
  console.log('[Seed] Featured tiles seeded with no images.');

  // 5. Official Platform Links (TikTok and YouTube removed per requirements)
  await prisma.platformLink.deleteMany({
    where: {
      OR: [
        { iconKey: { in: ['tiktok', 'youtube', 'TikTok', 'YouTube'] } },
        { label: { in: ['TikTok', 'YouTube'] } },
      ],
    },
  });

  const platformLinks = [
    {
      label: 'Instagram',
      url: 'https://www.instagram.com/akiracozer',
      iconKey: 'instagram',
      sortOrder: 1,
      visible: true,
      active: true,
    },
  ];

  for (const pl of platformLinks) {
    const existing = await prisma.platformLink.findFirst({
      where: { label: pl.label },
    });
    if (existing) {
      await prisma.platformLink.update({
        where: { id: existing.id },
        data: pl,
      });
    } else {
      await prisma.platformLink.create({
        data: pl,
      });
    }
  }
  console.log('[Seed] Platform links seeded.');

  console.log('--- Akira Cozer Seeding Completed Successfully ---');
}

if (require.main === module) {
  runSeed()
    .catch((e) => {
      console.error('Seed execution error:', e);
      process.exit(1);
    })
    .finally(async () => {
      await prisma.$disconnect();
    });
}
