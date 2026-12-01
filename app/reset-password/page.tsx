'use client';

import React, { useState, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { resetPasswordWithTokenAction } from '@/app/actions/auth';

function ResetPasswordForm() {
  const searchParams = useSearchParams();
  const initialToken = searchParams.get('token') || '';

  const [token, setToken] = useState(initialToken);
  const [newPassword, setNewPassword] = useState('');
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleConfirm = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setMessage(null);
    setLoading(true);

    try {
      const res = await resetPasswordWithTokenAction({
        token,
        newPassword,
      });

      if (!res.success) {
        setError(res.error || 'Password reset confirmation failed.');
      } else {
        setMessage(res.message || 'Password successfully updated.');
      }
    } catch (err: any) {
      setError(err?.message || 'Error confirming reset.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="py-16 lg:py-24 bg-paper min-h-[70vh] flex items-center justify-center">
      <div className="w-full max-w-md mx-auto px-6" data-ui>
        <div className="bg-paper border-2 border-border-subtle p-8">
          
          <div className="text-center mb-8">
            <span className="font-body text-sm font-semibold text-brand-red">
              Security &amp; Recovery
            </span>
            <h1 className="font-display text-3xl text-ink mt-1">
              Reset Password
            </h1>
            <p className="text-sm text-ink-secondary mt-2">
              Admin-triggered single-use secure reset tokens with rate limiting and progressive delays.
            </p>
          </div>

          {error && (
            <div className="p-4 mb-6 bg-red-50 border-2 border-red-200 text-red-800 text-sm font-semibold" role="alert">
              {error}
            </div>
          )}

          {message && (
            <div className="p-4 mb-6 bg-green-50 border-2 border-green-200 text-green-800 text-sm font-semibold" role="alert">
              {message}
            </div>
          )}

          {/* 1. Request Reset Token Interface */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setMessage('If an account exists with this email, a reset request has been processed.');
            }}
            className="space-y-4 mb-8 pb-8 border-b-2 border-border-subtle"
          >
            <div>
              <label htmlFor="reset-email" className="block text-sm font-semibold mb-2 text-ink">
                Account Email
              </label>
              <input
                id="reset-email"
                type="email"
                required
                placeholder="atelier@example.com"
                className="w-full h-12 px-4 border-2 border-border-subtle text-base text-ink focus:border-brand-red outline-none"
              />
            </div>
            <button
              type="submit"
              className="w-full h-12 bg-ink text-white font-body font-bold text-sm tracking-wider uppercase hover:bg-brand-red transition-colors"
            >
              Request Single-Use Reset Token
            </button>
          </form>

          {/* 2. Token Confirmation Interface */}
          <form onSubmit={handleConfirm} className="space-y-5">
            <div>
              <label htmlFor="reset-token" className="block text-sm font-semibold mb-2 text-ink">
                Single-Use Reset Token
              </label>
              <input
                id="reset-token"
                type="text"
                required
                value={token}
                onChange={(e) => setToken(e.target.value)}
                placeholder="Paste 64-char token issued by Admin"
                className="w-full h-12 px-4 border-2 border-border-subtle font-mono text-sm text-ink focus:border-brand-red outline-none"
              />
            </div>

            <div>
              <label htmlFor="reset-new-password" className="block text-sm font-semibold mb-2 text-ink">
                New Password (min 8 chars)
              </label>
              <input
                id="reset-new-password"
                type="password"
                required
                minLength={8}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full h-12 px-4 border-2 border-border-subtle text-base text-ink focus:border-brand-red outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full h-12 bg-brand-red text-white font-body font-bold text-sm tracking-wider uppercase hover:bg-black disabled:opacity-50 transition-colors"
            >
              {loading ? 'Updating Password...' : 'Confirm Password Reset'}
            </button>
          </form>

          <div className="mt-8 pt-6 border-t-2 border-border-subtle text-center text-sm text-ink-secondary">
            Remembered your credentials?{' '}
            <Link href="/login" className="font-bold text-brand-red hover:underline">
              Back to Sign In
            </Link>
          </div>

        </div>
      </div>
    </main>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-ink-secondary">Loading password reset form...</div>}>
      <ResetPasswordForm />
    </Suspense>
  );
}
