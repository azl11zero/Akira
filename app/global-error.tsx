'use client';

import React from 'react';

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body style={{ margin: 0, fontFamily: 'system-ui, sans-serif', background: '#0b0b0b', color: '#fff', display: 'grid', placeItems: 'center', minHeight: '100vh', padding: '1rem' }}>
        <div style={{ textAlign: 'center', maxWidth: '480px' }}>
          <h1 style={{ fontSize: '2rem', marginBottom: '1rem', color: '#8f0a0a' }}>Atelier System Error</h1>
          <p style={{ color: 'rgba(255,255,255,0.7)', fontSize: '1rem', lineHeight: '1.5', marginBottom: '2rem' }}>
            A critical application error occurred. No internal stack trace is exposed for security.
          </p>
          <button
            type="button"
            onClick={() => reset()}
            style={{ padding: '0.75rem 1.5rem', background: '#8f0a0a', color: '#fff', border: 'none', cursor: 'pointer', textTransform: 'uppercase', letterSpacing: '0.05em', fontWeight: 'bold' }}
          >
            Reload Application
          </button>
        </div>
      </body>
    </html>
  );
}
