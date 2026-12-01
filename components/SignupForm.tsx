'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { signupAction } from '@/app/actions/auth';

export default function SignupForm() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await signupAction({
        name,
        email,
        password,
      });

      if (!res.success) {
        setError(res.error || 'Failed to create account.');
        setLoading(false);
        return;
      }

      router.push('/login?registered=1');
    } catch (err: any) {
      setError(err?.message || 'Signup failed. Please try again.');
      setLoading(false);
    }
  };

  return (
    <main className="py-16 lg:py-24 bg-paper min-h-[70vh] flex items-center justify-center">
      <div className="w-full max-w-md mx-auto px-6" data-ui>
        <div className="bg-paper border-2 border-border-subtle p-8">
          <div className="text-center mb-8">
            <span className="font-body text-sm font-semibold text-brand-red">
              New Customer Account
            </span>
            <h1 className="font-display text-3xl text-ink mt-1">
              Create an Account
            </h1>
            <p className="text-sm text-ink-secondary mt-2">
              Instant registration with immediate access to blueprints and downloads.
            </p>
          </div>

          {error && (
            <div className="p-4 mb-6 bg-red-50 border-2 border-red-200 text-red-800 text-sm font-semibold" role="alert">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label htmlFor="signup-name" className="block text-sm font-semibold mb-2 text-ink">
                Full Name
              </label>
              <input
                id="signup-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Master Armorer"
                className="w-full h-12 px-4 border-2 border-border-subtle text-base text-ink focus:border-brand-red outline-none"
              />
            </div>

            <div>
              <label htmlFor="signup-email" className="block text-sm font-semibold mb-2 text-ink">
                Email Address
              </label>
              <input
                id="signup-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="cosplayer@domain.com"
                className="w-full h-12 px-4 border-2 border-border-subtle text-base text-ink focus:border-brand-red outline-none"
              />
            </div>

            <div>
              <label htmlFor="signup-password" className="block text-sm font-semibold mb-2 text-ink">
                Password (min 8 chars)
              </label>
              <input
                id="signup-password"
                type="password"
                required
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full h-12 px-4 border-2 border-border-subtle text-base text-ink focus:border-brand-red outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full h-12 bg-ink text-white font-body font-bold text-sm tracking-wider uppercase hover:bg-brand-red disabled:opacity-50 transition-colors"
            >
              {loading ? 'Creating Account...' : 'Complete Registration'}
            </button>
          </form>

          <div className="mt-8 pt-6 border-t-2 border-border-subtle text-center text-sm text-ink-secondary">
            Already have an account?{' '}
            <Link href="/login" className="font-bold text-ink hover:text-brand-red underline">
              Sign In
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
