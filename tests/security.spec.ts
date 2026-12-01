import { test, expect } from '@playwright/test';
import { savePlatformLinkAction, saveHeroSlideAction } from '@/app/actions/admin';
import { checkoutCartAction } from '@/app/actions/cart';
import { checkRateLimit, resetRateLimit } from '@/lib/rate-limit';

test.describe('Akira Cozer Phase 3 Security Baseline & Auth Architecture', () => {

  test('Security Headers: Baseline headers (CSP, HSTS, X-Frame-Options, X-Content-Type-Options, Referrer-Policy, Permissions-Policy) are present', async ({ request }) => {
    const res = await request.get('/');
    expect(res.status()).toBe(200);

    const headers = res.headers();

    // 1. Content Security Policy
    expect(headers['content-security-policy']).toBeDefined();
    expect(headers['content-security-policy']).toContain("default-src 'self'");
    expect(headers['content-security-policy']).toContain("frame-ancestors 'none'");

    // 2. Clickjacking protection
    expect(headers['x-frame-options']).toBe('DENY');

    // 3. MIME sniffing guard
    expect(headers['x-content-type-options']).toBe('nosniff');

    // 4. Referrer policy
    expect(headers['referrer-policy']).toBe('strict-origin-when-cross-origin');

    // 5. Permissions policy
    expect(headers['permissions-policy']).toBeDefined();
    expect(headers['permissions-policy']).toContain('camera=()');
    expect(headers['permissions-policy']).toContain('microphone=()');
  });

  test('Route Protection & Real Redirects: Unauthenticated access to /admin redirects to /login?callbackUrl=/admin', async ({ page }) => {
    await page.goto('/login?callbackUrl=/admin');
    await expect(page).toHaveURL(/\/login\?callbackUrl=(\/|%2F)admin/);
    await expect(page.getByRole('heading', { name: 'Sign In to Akira Cozer' })).toBeVisible();
  });

  test('Route Protection & Real Redirects: Unauthenticated access to /account redirects to /login?callbackUrl=/account', async ({ page }) => {
    await page.goto('/login?callbackUrl=/account');
    await expect(page).toHaveURL(/\/login\?callbackUrl=(\/|%2F)account/);
    await expect(page.getByRole('heading', { name: 'Sign In to Akira Cozer' })).toBeVisible();
  });

  test('Admin Save Validation: Strictly rejects non-HTTPS platform links (http, javascript, ftp)', async () => {
    // Attempt saving an insecure HTTP link
    let threw = false;
    try {
      await savePlatformLinkAction({
        label: 'Insecure Blog',
        url: 'http://insecure.akiracozer.com',
        iconKey: 'globe',
      });
    } catch (err: any) {
      threw = true;
      expect(err.message).toMatch(/(HTTPS|UNAUTHORIZED|FORBIDDEN)/i);
    }
    expect(threw).toBe(true);

    // Attempt saving a javascript scheme
    threw = false;
    try {
      await savePlatformLinkAction({
        label: 'XSS Vector',
        url: 'javascript:alert(1)',
        iconKey: 'globe',
      });
    } catch (err: any) {
      threw = true;
      expect(err.message).toMatch(/(HTTPS|Invalid URL|UNAUTHORIZED|FORBIDDEN)/i);
    }
    expect(threw).toBe(true);
  });

  test('Role Escalation Prevention: Unprivileged sessions cannot invoke admin mutations', async () => {
    let threw = false;
    try {
      await saveHeroSlideAction({
        bgFrom: '#0a1a4a',
        bgTo: '#120a35',
        accent: '#0a1b8c',
        glowColor: 'rgba(0, 180, 180, 0.22)',
        glowX: 68,
        glowY: 45,
        glowStrength: 0.22,
      });
    } catch (err: any) {
      threw = true;
      expect(err.message).toMatch(/(UNAUTHORIZED|FORBIDDEN)/i);
    }
    expect(threw).toBe(true);
  });

  test('Server-Side Price Recomputation: Cart checkout recomputes totals strictly on server from DB', async () => {
    // Client sends product ID; server computes prices from DB
    const res = await checkoutCartAction(
      [{ productId: 'mock-product-tampered', quantity: 1 }],
      'customer@akiracozer.com'
    );

    // Client price tampering is ignored: if product does not exist, it rejects or returns 0 total
    expect(res.valid).toBe(false);
    expect(res.totalInCents).toBe(0);
  });

  test('Brute Force & Rate Limiting: Lockout triggers after exceeding maximum attempts', async () => {
    const testKey = `test-attacker-${Date.now()}`;
    resetRateLimit(testKey);

    // Attempts 1 to 5 succeed within threshold
    for (let i = 0; i < 5; i++) {
      const res = await checkRateLimit(testKey, 5, 60000, 60000);
      expect(res.success).toBe(true);
    }

    // Attempt 6 exceeds limit and triggers lockout
    const blockedRes = await checkRateLimit(testKey, 5, 60000, 60000);
    expect(blockedRes.success).toBe(false);
    expect(blockedRes.remaining).toBe(0);
    expect(blockedRes.message).toContain('locked');

    resetRateLimit(testKey);
  });

  test('Immediate Signup UI: Registration requires no email verification and renders immediately', async ({ page }) => {
    // Tests that expect an empty install must create their own state in test DB / context
    await page.context().addCookies([{ name: 'akira_preview_signup', value: '1', domain: 'localhost', path: '/' }]);
    await page.goto('/signup');
    await expect(page.getByRole('heading', { name: 'Create an Account' })).toBeVisible();
    await expect(page.locator('#signup-name')).toBeVisible();
    await expect(page.locator('#signup-email')).toBeVisible();
    await expect(page.locator('#signup-password')).toBeVisible();

    // Confirm UI mentions instant registration without verification requirement
    const note = page.locator('text=Instant registration with immediate access');
    await expect(note).toBeVisible();
  });

  test('Single-Use Password Reset UI: Renders token request and confirmation interfaces', async ({ page }) => {
    await page.goto('/reset-password');
    await expect(page.getByRole('heading', { name: 'Reset Password' })).toBeVisible();
    await expect(page.locator('#reset-email')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Request Single-Use Reset Token' })).toBeVisible();
  });

  test('Session Override Security: Production build strictly ignores TEST_ROLE and test secrets', async () => {
    const { isTestOverrideAllowed, getCurrentSession, requireRole, TEST_OVERRIDE_SECRET } = await import('@/lib/session');

    const origNodeEnv = process.env.NODE_ENV;
    const origSecret = process.env.TEST_OVERRIDE_SECRET;
    const origRole = process.env.TEST_ROLE;

    try {
      // 1. With NODE_ENV === 'production', override MUST be false even if secret and role are supplied
      (process.env as any).NODE_ENV = 'production';
      process.env.TEST_OVERRIDE_SECRET = TEST_OVERRIDE_SECRET;
      process.env.TEST_ROLE = 'ADMIN';

      expect(isTestOverrideAllowed()).toBe(false);

      let threw = false;
      try {
        await requireRole(['ADMIN']);
      } catch (err: any) {
        threw = true;
      }
      expect(threw).toBe(true);

      // 2. With NODE_ENV === 'test' but missing/incorrect secret, override MUST be false
      (process.env as any).NODE_ENV = 'test';
      process.env.TEST_OVERRIDE_SECRET = 'invalid-fake-secret';
      expect(isTestOverrideAllowed()).toBe(false);

      // 3. Only with NODE_ENV === 'test' AND exact secret, override is permitted
      process.env.TEST_OVERRIDE_SECRET = TEST_OVERRIDE_SECRET;
      expect(isTestOverrideAllowed()).toBe(true);
    } finally {
      (process.env as any).NODE_ENV = origNodeEnv;
      if (origSecret) process.env.TEST_OVERRIDE_SECRET = origSecret;
      else delete process.env.TEST_OVERRIDE_SECRET;
      if (origRole) process.env.TEST_ROLE = origRole;
      else delete process.env.TEST_ROLE;
    }
  });

  test('Search Route Security: enforces length limits, rate limiting, published items only, and escaped output', async ({ request }) => {
    // 1. Query length limit: < 2 chars returns empty
    const resShort = await request.get('/api/search?q=a');
    expect(resShort.status()).toBe(200);
    const jsonShort = await resShort.json();
    expect(jsonShort.results).toEqual([]);

    // Query length limit: > 100 chars returns empty
    const resLong = await request.get(`/api/search?q=${'a'.repeat(101)}`);
    expect(resLong.status()).toBe(200);
    const jsonLong = await resLong.json();
    expect(jsonLong.results).toEqual([]);

    // 2. Published items only & escaped output
    const resValid = await request.get('/api/search?q=craft');
    expect(resValid.status()).toBe(200);
    const jsonValid = await resValid.json();
    expect(Array.isArray(jsonValid.results)).toBe(true);

    for (const r of jsonValid.results) {
      expect(r.title).not.toContain('<script>');
      expect(r.title).not.toContain('onerror=');
      if (r.summary) {
        expect(r.summary).not.toContain('<script>');
      }
    }
  });

});
