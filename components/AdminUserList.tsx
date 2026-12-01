'use client';

import React, { useState } from 'react';
import { adminTriggerPasswordResetAction } from '@/app/actions/admin';

interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: string;
  twoFactorEnabled?: boolean | null;
  createdAt: string | Date;
}

export default function AdminUserList({ users }: { users: AdminUser[] }) {
  const [resetInfo, setResetInfo] = useState<{ userId: string; resetUrl: string } | null>(null);
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleTriggerReset = async (userId: string) => {
    setError(null);
    setResetInfo(null);
    setLoadingId(userId);

    try {
      const res = await adminTriggerPasswordResetAction(userId);
      if (res.success && res.resetToken) {
        setResetInfo({ userId, resetUrl: `/reset-password?token=${res.resetToken}` });
      }
    } catch (err: any) {
      setError(err?.message || 'Failed to trigger password reset.');
    } finally {
      setLoadingId(null);
    }
  };

  return (
    <div className="space-y-4">
      {error && (
        <div className="p-4 bg-red-950/60 border border-red-500 text-red-200 text-xs font-semibold">
          {error}
        </div>
      )}

      {resetInfo && (
        <div className="p-4 bg-yellow-950/60 border border-yellow-500 text-yellow-100 space-y-2">
          <div className="text-xs font-bold uppercase tracking-wider text-yellow-300">
            Single-Use Reset Link Generated (Valid for 1 Hour):
          </div>
          <div className="flex items-center gap-2">
            <input
              type="text"
              readOnly
              value={`${typeof window !== 'undefined' ? window.location.origin : ''}${resetInfo.resetUrl}`}
              className="w-full bg-black/60 border border-yellow-600/50 px-3 py-1.5 font-mono text-xs text-white select-all outline-none"
            />
            <button
              type="button"
              onClick={() => {
                if (typeof window !== 'undefined') {
                  navigator.clipboard.writeText(`${window.location.origin}${resetInfo.resetUrl}`);
                }
              }}
              className="px-3 py-1.5 bg-yellow-500 text-black font-bold text-xs uppercase hover:bg-white"
            >
              Copy
            </button>
          </div>
          <p className="text-[11px] text-yellow-300/80">
            Provide this single-use link directly to the verified account owner. Reset is admin-triggered only.
          </p>
        </div>
      )}

      <div className="border-2 border-white/10 overflow-hidden">
        <table className="w-full text-left text-sm">
          <thead className="bg-black/60 text-white/60 font-body uppercase text-xs tracking-wider border-b-2 border-white/10">
            <tr>
              <th className="p-4">User</th>
              <th className="p-4">Role</th>
              <th className="p-4">2FA TOTP</th>
              <th className="p-4">Created</th>
              <th className="p-4 text-right">Security Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/10">
            {users.length === 0 ? (
              <tr>
                <td colSpan={5} className="p-6 text-center text-white/50">
                  No users registered in database.
                </td>
              </tr>
            ) : (
              users.map((u) => (
                <tr key={u.id} className="hover:bg-white/5">
                  <td className="p-4">
                    <div className="font-bold text-white">{u.name}</div>
                    <div className="text-xs text-white/60 font-mono">{u.email}</div>
                  </td>
                  <td className="p-4">
                    <span
                      className={`px-2 py-0.5 text-[10px] font-bold uppercase rounded ${
                        u.role === 'ADMIN'
                          ? 'bg-red-950 text-red-300 border border-red-700/50'
                          : u.role === 'EDITOR'
                          ? 'bg-blue-950 text-blue-300 border border-blue-700/50'
                          : 'bg-white/10 text-white/70'
                      }`}
                    >
                      {u.role}
                    </span>
                  </td>
                  <td className="p-4">
                    {u.twoFactorEnabled ? (
                      <span className="text-xs text-green-400 font-bold uppercase">Enrolled</span>
                    ) : (
                      <span className="text-xs text-white/40">Not Enrolled</span>
                    )}
                  </td>
                  <td className="p-4 text-xs text-white/60">
                    {new Date(u.createdAt).toLocaleDateString()}
                  </td>
                  <td className="p-4 text-right">
                    <button
                      type="button"
                      disabled={loadingId === u.id}
                      onClick={() => handleTriggerReset(u.id)}
                      className="px-3 py-1.5 bg-brand-red text-white hover:bg-white hover:text-ink text-xs font-bold uppercase transition-colors disabled:opacity-50"
                    >
                      {loadingId === u.id ? 'Generating...' : 'Trigger Password Reset'}
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
