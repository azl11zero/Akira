import { test, expect } from '@playwright/test';
import { saveFeaturedBuildAction, savePortfolioItemAction } from '@/app/actions/admin';
import { prisma } from '@/lib/prisma';

test.describe('Navigation, Featured, Portfolio, and Clearance Specs', () => {

  test('1. Nav order and children come from DB; coming-soon tags only on right items', async ({ page }) => {
    await page.goto('/');

    const nav = page.locator('.site-nav');
    await expect(nav).toBeVisible();

    const topLinks = nav.locator('> li > a, > li > button');
    await expect(topLinks).toHaveCount(6);

    const expectedLabels = [/home/i, /shop/i, /categories/i, /portfolio/i, /featured/i, /contact/i];
    for (let i = 0; i < expectedLabels.length; i++) {
      await expect(topLinks.nth(i)).toHaveText(expectedLabels[i]);
      // Top items never show "Coming soon" tag
      await expect(topLinks.nth(i).locator('.tag-soon')).toHaveCount(0);
    }

    // Check Shop children
    const shopItem = nav.locator('.site-nav__item').nth(1);
    const shopMenu = shopItem.locator('.site-nav__menu');
    await expect(shopMenu.locator('a[href="/patterns"]')).toContainText('Patterns and Templates');
    await expect(shopMenu.locator('a[href="/patterns"] .tag-soon')).toHaveCount(1);
    await expect(shopMenu.locator('a[href="/patterns/stl-files"]')).toContainText('STL Files');
    await expect(shopMenu.locator('a[href="/patterns/stl-files"] .tag-soon')).toHaveCount(1);

    // Check Categories children
    const catItem = nav.locator('.site-nav__item').nth(2);
    const catMenu = catItem.locator('.site-nav__menu');
    await expect(catMenu.locator('a[href="/patterns/fabric"]')).toContainText('Fabric Patterns');
    await expect(catMenu.locator('a[href="/patterns/fabric"] .tag-soon')).toHaveCount(1);
    await expect(catMenu.locator('a[href="/patterns/armour-prop"]')).toContainText('Armour/Prop Patterns');
    await expect(catMenu.locator('a[href="/patterns/armour-prop"] .tag-soon')).toHaveCount(1);
    await expect(catMenu.locator('a[href="/tutorials"]')).toContainText('Tutorials / Book Builds');
    // Tutorials / Book Builds must NOT have tag-soon
    await expect(catMenu.locator('a[href="/tutorials"] .tag-soon')).toHaveCount(0);

    // Check Portfolio children
    const portItem = nav.locator('.site-nav__item').nth(3);
    const portMenu = portItem.locator('.site-nav__menu');
    await expect(portMenu.locator('a[href="/portfolio/cosplays"]')).toContainText('Cosplays');
    await expect(portMenu.locator('a[href="/portfolio/cosplays"] .tag-soon')).toHaveCount(0);
    await expect(portMenu.locator('a[href="/portfolio/commissions"]')).toContainText('Commissions');
    await expect(portMenu.locator('a[href="/portfolio/commissions"] .tag-soon')).toHaveCount(0);

    // About removed from header, present in footer
    await expect(nav.locator('a[href="/about"]')).toHaveCount(0);
    const footer = page.locator('footer');
    await expect(footer.locator('a[href="/about"]')).toBeVisible();
  });

  test('2. Portfolio type filtering and empty neutral line', async ({ page }) => {
    process.env.TEST_ROLE = 'ADMIN';

    // Clean up test portfolio items first to test empty state
    await prisma.portfolioItem.deleteMany();

    // 1. Visit empty subpages
    await page.goto('/portfolio/cosplays');
    await expect(page.locator('text=Nothing here yet.')).toBeVisible();

    await page.goto('/portfolio/commissions');
    await expect(page.getByText(/No commission.*published yet/i)).toBeVisible();

    // 2. Add one cosplay and one commission
    const cosplaySlug = `cosplay-test-${Date.now()}`;
    const commSlug = `comm-test-${Date.now()}`;

    await savePortfolioItemAction({
      title: 'Neon Ronin Cosplay',
      slug: cosplaySlug,
      summary: 'Cyberpunk foam armor cosplay',
      type: 'COSPLAY',
      status: 'PUBLISHED',
    });

    await savePortfolioItemAction({
      title: 'Titan Buster Commission',
      slug: commSlug,
      summary: 'Private prop commission build',
      type: 'COMMISSION',
      status: 'PUBLISHED',
    });

    delete process.env.TEST_ROLE;

    // Verify /portfolio shows both and filter chips
    await page.goto('/portfolio');
    await expect(page.locator(`a[href="/portfolio/${cosplaySlug}"]`).first()).toBeVisible();
    await expect(page.locator(`a[href="/portfolio/${commSlug}"]`).first()).toBeVisible();
    const filterNav = page.locator('div[aria-label="Portfolio category filter"]');
    await expect(filterNav.locator('a[href="/portfolio"]')).toBeVisible();
    await expect(filterNav.locator('a[href="/portfolio/cosplays"]')).toBeVisible();
    await expect(filterNav.locator('a[href="/portfolio/commissions"]')).toBeVisible();

    // Verify /portfolio/cosplays shows New Cosplays architecture
    await page.goto('/portfolio/cosplays');
    await expect(page.locator('h1')).toHaveText('New Cosplays');
    await expect(page.locator('text=Nothing here yet.')).toBeVisible();

    // Verify /portfolio/commissions shows only commission
    await page.goto('/portfolio/commissions');
    await expect(page.locator(`a[href="/portfolio/${commSlug}"]`).first()).toBeVisible();
    await expect(page.locator(`a[href="/portfolio/${cosplaySlug}"]`)).toHaveCount(0);
  });

  test('3. /featured page intro text, mailto link, and build permission validation', async ({ page }) => {
    process.env.TEST_ROLE = 'ADMIN';

    // 1. Publishing without permission must fail
    let threwError = false;
    try {
      await saveFeaturedBuildAction({
        image: '/uploads/test.webp',
        alt: 'Test build',
        builderName: 'Builder Without Permission',
        caption: 'This should fail validation',
        status: 'PUBLISHED',
        permissionConfirmed: false,
      });
    } catch (e: any) {
      threwError = true;
      expect(e.message).toContain('permission');
    }
    expect(threwError).toBe(true);

    // 2. Draft without permission succeeds
    const draftRes = await saveFeaturedBuildAction({
      image: '/uploads/test-draft.webp',
      alt: 'Draft build',
      builderName: 'Draft Maker',
      caption: 'Draft build awaiting permission',
      status: 'DRAFT',
      permissionConfirmed: false,
    });
    expect(draftRes.success).toBe(true);

    // 3. Publishing with permission succeeds
    const pubRes = await saveFeaturedBuildAction({
      image: '/uploads/test-pub.webp',
      alt: 'Approved build',
      builderName: 'Elena Armorcrafter',
      caption: 'Articulated cuirass built from pattern blueprints',
      status: 'PUBLISHED',
      permissionConfirmed: true,
      url: 'https://instagram.com/elena_crafts',
    });
    expect(pubRes.success).toBe(true);

    delete process.env.TEST_ROLE;

    // 4. Verify /featured page renders PageShell architecture
    await page.goto('/featured');
    await expect(page.locator('h1')).toHaveText('Featured');

    const introText = 'Made something using one of my patterns? Email me your photos to be featured here!';
    await expect(page.locator('text=' + introText)).toBeVisible();

    const emailButton = page.locator('main a[href^="mailto:akiracozer.connect@gmail.com"]');
    await expect(emailButton).toContainText('Email your photos');

    // FeaturedBuild grid removed from public /featured page; shows empty state when no PageItems
    await expect(page.locator('text=Nothing here yet.')).toBeVisible();
  });

  test('4. Nav fit and visible subject clearance on both slides at 1280, 1440, 1672, and 1920', async ({ page }) => {
    for (const slideIndex of [0, 1]) {
      for (const width of [1280, 1440, 1672, 1920]) {
        await page.setViewportSize({ width, height: 1080 });
        await page.goto('/test-slides?count=2');
        if (slideIndex === 1) {
          await page.keyboard.press('ArrowRight');
          await page.waitForTimeout(1100);
        } else {
          await page.waitForTimeout(100);
        }

        const nav = page.locator('.site-nav');
        const navBox = await nav.boundingBox();
        const subject = page.locator('.slide__subject').last();
        const subjectBox = await subject.boundingBox();

        expect(navBox).toBeTruthy();
        expect(subjectBox).toBeTruthy();

        if (navBox && subjectBox) {
          const navRight = navBox.x + navBox.width;
          const visibleLeftPct = parseFloat((await subject.getAttribute('data-visible-left-pct')) || '0');
          const visibleSubjectLeft = subjectBox.x + subjectBox.width * (visibleLeftPct / 100);

          if (width === 1672) {
            console.log(`[1672px Slide ${slideIndex + 1}] Nav left: ${navBox.x.toFixed(1)}px (${((navBox.x / width) * 100).toFixed(1)}%), Nav right: ${navRight.toFixed(1)}px (${((navRight / width) * 100).toFixed(1)}%), Visible subject left: ${visibleSubjectLeft.toFixed(1)}px, Clearance: ${(visibleSubjectLeft - navRight).toFixed(1)}px`);
          }

          expect(visibleSubjectLeft).toBeGreaterThanOrEqual(navRight + 16);
        }
      }
    }
  });

  test('5. Reserved slugs rejected in validators with clear message', async () => {
    process.env.TEST_ROLE = 'ADMIN';

    for (const reserved of ['cosplays', 'commissions', 'stl-files', 'fabric', 'armour-prop']) {
      let threw = false;
      try {
        await savePortfolioItemAction({
          title: `Reserved Item ${reserved}`,
          slug: reserved,
          summary: 'Should fail validation',
          type: 'COSPLAY',
          status: 'PUBLISHED',
        });
      } catch (err: any) {
        threw = true;
        expect(err.message).toMatch(/reserved/i);
      }
      expect(threw, `Expected slug "${reserved}" to be rejected`).toBe(true);
    }

    delete process.env.TEST_ROLE;
  });

});
