import React from 'react';
import { getSiteSettings } from '@/lib/settings';
import ContactForm from '@/components/ContactForm';
import { PageShell } from '@/components/pages/PageShell';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Contact • Akira Cozer',
  description: 'Inquire about custom armor fabrication, weapon props, digital vector drafting, or licensing.',
  alternates: {
    canonical: 'https://akiracozer.com/contact',
  },
};

export default async function ContactPage() {
  const settings = await getSiteSettings();

  const introNode = settings.contactEmail ? (
    <p className="m-0 text-[15px] text-[#5b5b5b]">
      Prefer email?{' '}
      <a
        href={`mailto:${settings.contactEmail}`}
        className="text-[#0b0b0b] underline hover:opacity-80 transition-opacity font-medium"
      >
        {settings.contactEmail}
      </a>
    </p>
  ) : null;

  return (
    <PageShell title="Contact" intro={introNode}>
      <div className="max-w-[70ch]">
        <ContactForm commissionsEnabled={settings.commissionsEnabled} />
      </div>
    </PageShell>
  );
}
