/**
 * Cloudflare Turnstile & hCaptcha Anti-Bot Validation Helper
 */
export async function verifyCaptcha(token?: string, ip?: string): Promise<{ success: boolean; message?: string }> {
  const secretKey = process.env.TURNSTILE_SECRET_KEY || process.env.HCAPTCHA_SECRET_KEY;

  // If secret key is configured, strictly enforce anti-bot token verification (fails closed)
  if (secretKey) {
    if (!token) {
      return { success: false, message: 'Anti-bot verification required. Please complete the captcha challenge.' };
    }

    try {
      const formData = new URLSearchParams();
      formData.append('secret', secretKey);
      formData.append('response', token);
      if (ip) formData.append('remoteip', ip);

      const endpoint = process.env.HCAPTCHA_SECRET_KEY
        ? 'https://hcaptcha.com/siteverify'
        : 'https://challenges.cloudflare.com/turnstile/v0/siteverify';

      const res = await fetch(endpoint, {
        method: 'POST',
        body: formData,
      });

      const data = await res.json();
      if (data.success) {
        return { success: true };
      }

      return {
        success: false,
        message: 'Anti-bot verification failed. Please try again.',
      };
    } catch {
      return { success: false, message: 'Captcha service unavailable. Please retry.' };
    }
  }

  // If no secret key is configured in dev/test, bypass cleanly
  return { success: true };
}
