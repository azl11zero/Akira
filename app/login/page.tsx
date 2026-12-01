'use client';

import React, { useState, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { loginAction } from '@/app/actions/auth';
import { PageShell } from '@/components/pages/PageShell';

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get('callbackUrl') || '/account';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [totpCode, setTotpCode] = useState('');
  const [requiresTotp, setRequiresTotp] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await loginAction({
        email,
        password,
        totpCode: totpCode.trim() || undefined,
      });

      if (!res.success) {
        if (res.requiresTotp) {
          setRequiresTotp(true);
          setError(res.message || 'Two-factor TOTP authentication is required for this account. Please enter your 6-digit authenticator code.');
        } else {
          setError(res.error || 'Authentication failed. Please verify credentials.');
        }
        setLoading(false);
        return;
      }

      // Successful login
      if (res.user?.role === 'ADMIN' && callbackUrl === '/account') {
        router.push('/admin');
      } else {
        router.push(callbackUrl);
      }
    } catch (err: any) {
      setError(err?.message || 'Login failed. Please try again.');
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-[480px]">
      <h2 className="text-xl font-medium text-[#0b0b0b] mb-2">
        Sign In to Akira Cozer
      </h2>
      <p className="text-[15px] text-[#5b5b5b] mb-6 leading-relaxed">
        Access your pattern cutting library, fabrication guides, and order receipts.
      </p>

      {error && (
        <div className="p-3 mb-6 border border-[#8f0a0a] text-[#8f0a0a] text-sm" role="alert">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label htmlFor="login-email" className="block text-sm font-medium mb-1.5 text-[#0b0b0b]">
            Email Address
          </label>
          <input
            id="login-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="name@domain.com"
            className="w-full h-12 px-4 border border-[#e4dedc] text-[#0b0b0b] bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#8f0a0a] focus:border-transparent transition-all"
          />
        </div>

        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label htmlFor="login-password" className="text-sm font-medium text-[#0b0b0b]">
              Password
            </label>
            <Link
              href="/reset-password"
              className="text-xs text-[#5b5b5b] hover:text-[#0b0b0b] underline transition-colors"
            >
              Forgot password?
            </Link>
          </div>
          <input
            id="login-password"
            name="password"
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full h-12 px-4 border border-[#e4dedc] text-[#0b0b0b] bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#8f0a0a] focus:border-transparent transition-all"
          />
        </div>

        <div>
          <label htmlFor="login-totp" className="block text-sm font-medium mb-1.5 text-[#0b0b0b]">
            TOTP Authenticator Code {requiresTotp ? <span className="text-[#8f0a0a]">*</span> : <span className="text-xs text-[#5b5b5b] font-normal">(Admins / 2FA)</span>}
          </label>
          <input
            id="login-totp"
            name="totp"
            type="text"
            maxLength={6}
            value={totpCode}
            onChange={(e) => setTotpCode(e.target.value)}
            placeholder="000000"
            className={`w-full h-12 px-4 border ${requiresTotp ? 'border-[#8f0a0a]' : 'border-[#e4dedc]'} text-[#0b0b0b] bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#8f0a0a] focus:border-transparent transition-all font-mono`}
          />
          {requiresTotp && (
            <p className="mt-1 text-xs text-[#8f0a0a]">
              Admin accounts require mandatory 6-digit TOTP verification code.
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full h-12 bg-[#8f0a0a] text-white text-xs uppercase tracking-wider font-bold hover:opacity-90 disabled:opacity-50 transition-opacity"
        >
          {loading ? 'Authenticating...' : requiresTotp ? 'Verify TOTP & Sign In' : 'Sign In'}
        </button>
      </form>

      <div className="mt-8 pt-6 border-t border-[#e4dedc] text-sm text-[#5b5b5b]">
        Don&apos;t have an account?{' '}
        <Link href="/signup" className="text-[#0b0b0b] font-medium underline hover:opacity-80 transition-opacity">
          Create an account
        </Link>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <PageShell title="Login">
      <Suspense fallback={<div className="py-8 text-[#5b5b5b] font-medium">Loading authentication portal...</div>}>
        <LoginForm />
      </Suspense>
    </PageShell>
  );
}
