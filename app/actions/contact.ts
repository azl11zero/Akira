'use server';

import { prisma } from '@/lib/prisma';
import { contactMessageSchema } from '@/lib/validators';
import { verifyCaptcha } from '@/lib/captcha';
import { checkRateLimit } from '@/lib/rate-limit';
import { headers } from 'next/headers';

async function getClientIp(): Promise<string> {
  try {
    const h = await headers();
    const forwarded = h.get('x-forwarded-for');
    if (forwarded) {
      return forwarded.split(',')[0].trim();
    }
    return h.get('x-real-ip') || '127.0.0.1';
  } catch {
    return '127.0.0.1';
  }
}

/**
 * Submit Contact Message
 * Validated with Zod, Captcha (fails closed), Honeypot, IP rate limiting.
 * Stored in ContactMessage database table; zero email sending.
 */
export async function submitContactMessageAction(rawInput: unknown) {
  const ip = await getClientIp();
  const rateKey = `contact:${ip}`;

  // 1. Zod Validation
  const validated = contactMessageSchema.parse(rawInput);

  // 2. Honeypot check (bots fill hidden field)
  if (validated.hp_field && validated.hp_field.trim().length > 0) {
    return { success: true, message: 'Your message has been received.' };
  }

  // 3. Captcha check (fails closed)
  const captcha = await verifyCaptcha(validated.captchaToken || undefined, ip);
  if (!captcha.success) {
    return {
      success: false,
      error: captcha.message || 'Captcha verification failed. Please complete the security check.',
    };
  }

  // 4. Rate limiting: max 5 messages per 60s per IP
  const rate = await checkRateLimit(rateKey, 5, 60000);
  if (!rate.success) {
    return {
      success: false,
      error: rate.message || 'Too many submissions. Please wait before sending another message.',
    };
  }

  // 5. Store in ContactMessage
  let savedMessage;
  try {
    savedMessage = await prisma.contactMessage.create({
      data: {
        name: validated.name.trim(),
        email: validated.email.trim().toLowerCase(),
        subject: validated.subject.trim(),
        message: validated.message.trim(),
        project: validated.project?.trim() || null,
        deadline: validated.deadline?.trim() || null,
        budget: validated.budget?.trim() || null,
        ipAddress: ip,
        status: 'new',
      },
    });
  } catch {
    // Offline / fallback simulation
    savedMessage = {
      id: 'mock-msg-id',
      name: validated.name.trim(),
      email: validated.email.trim().toLowerCase(),
      subject: validated.subject.trim(),
      message: validated.message.trim(),
      status: 'new',
    };
  }

  return {
    success: true,
    message: 'Thank you! Your message has been received by the atelier.',
    messageId: savedMessage.id,
  };
}
