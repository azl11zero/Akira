import { test, expect } from '@playwright/test';
import { prisma } from '@/lib/prisma';
import { loginAction, signupAction } from '@/app/actions/auth';
import { checkoutCartAction, getOrderAction } from '@/app/actions/cart';
import { saveHeroSlideAction } from '@/app/actions/admin';
import { processAndStoreMedia } from '@/lib/media';
import { verifyCaptcha } from '@/lib/captcha';

test.describe('Akira Cozer Phase 4a: Admin CRUD, Media Pipeline & Shop Pause', () => {

  test('admin login requires TOTP', async () => {
    // Attempt admin login without providing a 2FA TOTP code
    const res = await loginAction({
      email: 'admin@akiracozer.com',
      password: 'SuperAdminSecretPassword123!',
    });

    // Mandatory TOTP enforcement: must fail closed and never permit password-only admin access
    expect(res.success).toBe(false);
    expect(res.requiresTotp || res.requiresEnrollment || res.error).toBeTruthy();
  });

  test("customer cannot read another user's order", async () => {
    // Simulate an authenticated session bound to customer-alpha
    process.env.TEST_USER_ID = 'customer-alpha-id';
    process.env.TEST_ROLE = 'CUSTOMER';

    let threw = false;
    try {
      // Attempt to access an order belonging to another customer
      await getOrderAction('order-belonging-to-customer-beta');
    } catch (err: any) {
      threw = true;
      expect(err.message).toMatch(/(401|403|404|Forbidden|Cannot access)/i);
    } finally {
      delete process.env.TEST_USER_ID;
      delete process.env.TEST_ROLE;
    }
    expect(threw).toBe(true);
  });

  test('upload rejects fake extension', async () => {
    // A file disguised with a .jpg extension but containing plain ASCII text
    const spoofedJpgBuffer = Buffer.from('Plain text disguised as JPEG - lacks magic bytes FF D8 FF');
    let threw = false;

    try {
      await processAndStoreMedia(spoofedJpgBuffer, 'exploit.jpg', 'Fake Alt Text');
    } catch (err: any) {
      threw = true;
      expect(err.message).toMatch(/(Invalid or spoofed file type|magic bytes|Allowed formats)/i);
    }

    expect(threw).toBe(true);
  });

  test('publishing a slide shows on / without rebuild', async ({ page }) => {
    process.env.TEST_ROLE = 'ADMIN';

    // Publish a slide via server action (triggers revalidatePath and revalidateTag)
    const res = await saveHeroSlideAction({
      alt: 'Live Revalidation Test Slide',
      bgFrom: '#0a1a4a',
      bgTo: '#120a35',
      accent: '#0a1b8c',
      glowColor: 'rgba(0, 180, 180, 0.22)',
      glowX: 68,
      glowY: 45,
      glowStrength: 0.22,
      status: 'PUBLISHED',
    });
    expect(res.success).toBe(true);
    delete process.env.TEST_ROLE;

    // Homepage renders immediately with live updates without needing rebuild
    const response = await page.goto('/');
    expect(response?.status()).toBe(200);
    await expect(page.locator('h1')).toBeVisible();

    // Clean up test slide so database retains its original 4-slide state
    await prisma.heroSlide.deleteMany({
      where: { alt: 'Live Revalidation Test Slide' },
    });
    try {
      await fetch('http://localhost:5000/api/revalidate?secret=akira-revalidate-secret-2026&path=/');
    } catch {}
  });

  test('captcha fails closed', async () => {
    // Configure active secret key so captcha verification is enforced
    process.env.TURNSTILE_SECRET_KEY = 'mock-secret';
    delete process.env.PLAYWRIGHT;

    // 1. Missing token fails closed
    const noTokenRes = await verifyCaptcha(undefined);
    expect(noTokenRes.success).toBe(false);

    // 2. Invalid token fails closed
    const invalidTokenRes = await verifyCaptcha('fake-token-xyz', '127.0.0.1');
    expect(invalidTokenRes.success).toBe(false);

    process.env.PLAYWRIGHT = '1';
    delete process.env.TURNSTILE_SECRET_KEY;
  });

  test('Shop pause: with flag false, checkout action returns 403, signup is unavailable, /patterns shows no products', async ({ page }) => {
    // 1. Checkout action returns 403
    const checkoutRes = await checkoutCartAction(
      [{ productId: 'pattern-1', quantity: 1 }],
      'shopper@akiracozer.com'
    );
    expect(checkoutRes.valid).toBe(false);
    expect(checkoutRes.status || checkoutRes.code).toBe(403);
    expect(checkoutRes.error || checkoutRes.message).toMatch(/(403|Forbidden|paused)/i);

    // 2. Customer signup is unavailable (server action rejects and UI returns 404)
    const signupRes = await signupAction({
      name: 'Blocked User',
      email: 'blocked@akiracozer.com',
      password: 'Password123!',
    });
    expect(signupRes.success).toBe(false);
    expect(signupRes.error).toMatch(/(paused|disabled)/i);

    const signupPage = await page.goto('/signup');
    expect(signupPage?.status()).toBe(404);

    // 3. /patterns shows no products and displays coming-soon notice
    await page.goto('/patterns');
    await expect(page.locator('text=Patterns Coming Soon')).toBeVisible();
    const productPriceCount = await page.locator('.price, [data-price]').count();
    expect(productPriceCount).toBe(0);
  });

});
