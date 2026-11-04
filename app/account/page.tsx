import React from 'react';
import { notFound } from 'next/navigation';

export default function AccountPage() {
  // In production, until auth exists in Phase 3, return 404
  if (process.env.NODE_ENV === 'production') {
    notFound();
  }

  return (
    <main className="py-16 lg:py-24 bg-paper min-h-[60vh]">
      <div className="max-w-[1000px] mx-auto px-6 lg:px-12">
        <h1 className="font-display text-4xl lg:text-5xl text-ink tracking-tight mb-4">
          Customer Account &amp; Downloads
        </h1>
        <p className="text-ink-secondary text-lg mb-10">
          Manage your order history, verified license keys, and expiring pattern download links.
        </p>

        <div className="bg-paper-soft border-2 border-border-subtle p-8">
          <h2 className="font-display text-2xl mb-4">Download Grants</h2>
          <p className="text-ink-secondary text-base mb-6">
            You do not have any active purchases under this session. Patterns purchased through checkout will generate secure, one-time download URLs valid for 60 seconds.
          </p>
          <div className="pt-6 border-t-2 border-border-subtle flex items-center justify-between text-sm text-ink-secondary">
            <span>Customer Authentication Powered by Next.js &amp; Prisma</span>
            <span className="font-bold text-ink">Role: Customer</span>
          </div>
        </div>
      </div>
    </main>
  );
}
