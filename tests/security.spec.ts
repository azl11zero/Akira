import { test, expect } from '@playwright/test';

test.describe('Pre-Auth Production Security & Route Guards', () => {

  test('Production mode: /admin returns 404 when auth does not yet exist', async ({ page }) => {
    const res = await page.goto('/admin');
    expect(res?.status()).toBe(404);
  });

  test('Production mode: /account returns 404 when auth does not yet exist', async ({ page }) => {
    const res = await page.goto('/account');
    expect(res?.status()).toBe(404);
  });

});
