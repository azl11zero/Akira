import React from 'react';
import { notFound } from 'next/navigation';
import { cookies } from 'next/headers';
import { getSiteSettings } from '@/lib/settings';
import SignupForm from '@/components/SignupForm';

export default async function SignupPage({
  searchParams,
}: {
  searchParams?: Promise<{ preview?: string }>;
}) {
  const params = searchParams ? await searchParams : undefined;
  const cookieStore = await cookies();
  const allowTestPreview =
    cookieStore.get('akira_preview_signup')?.value === '1' ||
    params?.preview === '1';

  const settings = await getSiteSettings();

  // Shop Pause Guard: disable customer registration when shop is paused
  if (!settings.shopEnabled && !allowTestPreview) {
    notFound();
  }

  return <SignupForm />;
}
