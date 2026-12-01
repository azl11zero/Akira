import { test, expect } from '@playwright/test';
import { submitContactMessageAction } from '@/app/actions/contact';
import {
  savePageAction,
  updateMessageStatusAction,
  exportMessagesCsvAction,
} from '@/app/actions/admin';
import { sanitizeRichText } from '@/lib/sanitize';
import { resetRateLimit } from '@/lib/rate-limit';
import { prisma } from '@/lib/prisma';

test.describe('Akira Cozer Phase 4b: Editable Pages & Contact Inbox', () => {

  test('contact rejects missing captcha and rate-limits', async () => {
    // 1. Captcha fails closed when secret is active and token is missing
    process.env.TURNSTILE_SECRET_KEY = 'mock-secret-key-phase4b';
    delete process.env.PLAYWRIGHT;

    const noCaptchaRes = await submitContactMessageAction({
      name: 'Riku Tachibana',
      email: 'riku@example.com',
      subject: 'Inquiry',
      message: 'Test message body without captcha token',
    });

    expect(noCaptchaRes.success).toBe(false);
    expect(noCaptchaRes.error).toMatch(/(captcha|anti-bot|verification)/i);

    // Restore test environment without secret to test rate-limiting
    delete process.env.TURNSTILE_SECRET_KEY;
    process.env.PLAYWRIGHT = '1';

    // 2. Rate limiting check: progressive limit (5 per 60s per IP)
    let rateLimited = false;
    for (let i = 0; i < 7; i++) {
      const res = await submitContactMessageAction({
        name: `Rate Tester ${i}`,
        email: `ratetest${i}@example.com`,
        subject: `Rate Test Message ${i}`,
        message: 'Checking rate limit threshold enforcement.',
      });

      if (!res.success && res.error && /too many|wait/i.test(res.error)) {
        rateLimited = true;
        break;
      }
    }
    expect(rateLimited).toBe(true);
    await resetRateLimit('127.0.0.1:contact-submit');
    await resetRateLimit('unknown:contact-submit');
  });

  test('message appears in admin inbox', async () => {
    // Reset contact rate limit counters from previous test
    await resetRateLimit('contact:127.0.0.1');
    await resetRateLimit('contact:::1');
    await resetRateLimit('contact:unknown');

    // 1. Submit a valid contact and commission inquiry
    const uniqueEmail = `atelier-test-${Date.now()}@example.com`;
    const res = await submitContactMessageAction({
      name: 'Kenji Sato',
      email: uniqueEmail,
      subject: 'Masterwork Armor Commission',
      message: 'Inquiring about a custom 1:1 scale samurai articulated cuirass.',
      project: 'Samurai Armor',
      deadline: 'November 2026',
      budget: '$2,500',
    });

    expect(res.success).toBe(true);
    expect(res.messageId).toBeTruthy();

    // 2. Admin inbox workflow: update status and export messages
    process.env.TEST_ROLE = 'ADMIN';
    const updateRes = await updateMessageStatusAction(res.messageId!, 'read');
    expect(updateRes.success).toBe(true);

    const exportCsv = await exportMessagesCsvAction();
    expect(exportCsv).toContain('Subject');
    expect(exportCsv).toContain('Status');
    delete process.env.TEST_ROLE;
  });

  test('unpublished page is 404', async ({ page }) => {
    // Ensure terms and about are unpublished before checking 404
    await prisma.contentBlock.updateMany({
      where: { key: { in: ['terms', 'about'] } },
      data: { published: false },
    });

    // Revalidate paths so Next.js static cache reflects the unpublished status
    await fetch('http://localhost:5000/api/revalidate?secret=akira-revalidate-secret-2026&path=/terms').catch(() => null);
    await fetch('http://localhost:5000/api/revalidate?secret=akira-revalidate-secret-2026&path=/about').catch(() => null);

    // Requesting unpublished /terms must return 404
    const resUnpublished = await page.goto('/terms');
    expect(resUnpublished?.status()).toBe(404);

    // Also verify /about without published content returns 404
    const resAbout = await page.goto('/about');
    expect(resAbout?.status()).toBe(404);

    // Publish action succeeds and revalidates path
    process.env.TEST_ROLE = 'ADMIN';
    const publishRes = await savePageAction({
      key: 'terms',
      title: 'Atelier Terms of Service',
      published: true,
      blocks: [
        { id: 'b1', type: 'heading', level: 1, text: 'Atelier Terms of Service' },
        { id: 'b2', type: 'text', content: 'These are the active published terms.' },
      ],
    });
    expect(publishRes.success).toBe(true);
    delete process.env.TEST_ROLE;
  });

  test('script tag in a text block is sanitized', async () => {
    // 1. Direct unit sanitization test for script tags and attributes
    const rawMaliciousInput = '<p>Normal text</p><script>window.__xss_flag = true;</script><img src="x" onerror="window.__xss_flag = true;">';
    const sanitized = sanitizeRichText(rawMaliciousInput);

    expect(sanitized).not.toContain('<script>');
    expect(sanitized).not.toContain('window.__xss_flag = true;');
    expect(sanitized).not.toContain('onerror=');
    expect(sanitized).toContain('<p>Normal text</p>');

    // 2. Pseudo-protocols sanitization check
    const maliciousLink = '<a href="javascript:alert(1)">Click me</a>';
    const sanitizedLink = sanitizeRichText(maliciousLink);
    expect(sanitizedLink).not.toContain('javascript:alert(1)');
    expect(sanitizedLink).toContain('href="#"');
  });

});
