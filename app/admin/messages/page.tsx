import React from 'react';
import { requireRole } from '@/lib/session';
import { prisma } from '@/lib/prisma';
import AdminNav from '@/components/AdminNav';
import AdminMessagesManager from '@/components/AdminMessagesManager';
import { ContactMessage } from '@/types';

export const dynamic = 'force-dynamic';

export default async function AdminMessagesPage() {
  await requireRole(['ADMIN', 'EDITOR']);

  let messages: ContactMessage[] = [];
  try {
    messages = (await prisma.contactMessage.findMany({
      orderBy: { createdAt: 'desc' },
    })) as unknown as ContactMessage[];
  } catch {
    messages = [];
  }

  return (
    <main className="py-12 bg-[#141414] text-white min-h-[85vh]">
      <div className="max-w-[1200px] mx-auto px-6">
        <div className="flex items-center justify-between pb-6 border-b-2 border-white/10 mb-8">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-brand-red">
              Inbox &amp; Inquiries
            </span>
            <h1 className="font-display text-3xl text-white mt-1">
              Contact &amp; Commission Messages
            </h1>
          </div>
        </div>

        <AdminNav />

        <AdminMessagesManager initialMessages={messages} />
      </div>
    </main>
  );
}
