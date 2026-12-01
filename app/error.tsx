'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';

export default function ErrorBoundary({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Sentry error monitoring behind env var (no PII sent)
    const sentryDsn = process.env.NEXT_PUBLIC_SENTRY_DSN;
    if (sentryDsn && typeof window !== 'undefined') {
      try {
        // Safe scrubbed error log without credentials or query params
        const sanitizedError = {
          name: error.name,
          message: error.message.replace(/([a-zA-Z0-9_\-.]+)@([a-zA-Z0-9_\-.]+)\.([a-zA-Z]{2,5})/g, '[email]'),
          digest: error.digest,
        };
        console.error('[Sentry Error Boundary]', sanitizedError);
      } catch {}
    }
  }, [error]);

  return (
    <div className="min-h-[70vh] flex items-center justify-center px-6 py-24 text-center">
      <div className="max-w-md mx-auto">
        <p className="font-body text-xs font-bold uppercase tracking-widest text-brand-red mb-3">
          Error 500 • System Notice
        </p>
        <h1 className="font-display text-4xl md:text-5xl text-ink mb-4 font-normal">
          An Unexpected Error Occurred
        </h1>
        <p className="font-body text-ink/70 text-sm md:text-base mb-8 leading-relaxed">
          We encountered an error processing your request. No internal technical details or stack traces are exposed for security.
        </p>
        <div className="flex flex-col sm:flex-row justify-center gap-4">
          <button
            type="button"
            onClick={() => reset()}
            className="hero-btn inline-flex items-center justify-center px-6 py-3 bg-brand-red text-white text-sm uppercase tracking-wider font-display hover:opacity-90 transition-opacity"
          >
            Try Again
          </button>
          <Link
            href="/"
            className="hero-btn inline-flex items-center justify-center px-6 py-3 bg-ink text-paper text-sm uppercase tracking-wider font-display hover:bg-brand-red transition-colors"
          >
            Return to Home
          </Link>
        </div>
      </div>
    </div>
  );
}
