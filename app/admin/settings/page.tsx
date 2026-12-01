import React from 'react';
import { requireRole } from '@/lib/session';
import { getSiteSettings } from '@/lib/settings';
import AdminNav from '@/components/AdminNav';
import AdminSettingsForm from '@/components/AdminSettingsForm';

export const dynamic = 'force-dynamic';

export default async function AdminSettingsPage() {
  await requireRole(['ADMIN']);
  const settings = await getSiteSettings();

  return (
    <main className="py-12 bg-[#141414] text-white min-h-[85vh]">
      <div className="max-w-[1200px] mx-auto px-6">
        <div className="flex items-center justify-between pb-6 border-b-2 border-white/10 mb-8">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-brand-red">
              System Configuration
            </span>
            <h1 className="font-display text-3xl text-white mt-1">
              Site Settings &amp; Shop Controls
            </h1>
          </div>
        </div>

        <AdminNav />

        <AdminSettingsForm initialSettings={settings} />
      </div>
    </main>
  );
}
